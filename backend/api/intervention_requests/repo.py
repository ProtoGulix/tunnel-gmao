import json
import logging
from contextlib import contextmanager
from typing import Any, Dict, List, Optional

from fastapi import HTTPException

from api.audits.cascade import record_cascade
from api.audits.events import record_audit_event, system_reason_code
from api.constants import CLOSED_STATUS_CODE, IN_PROGRESS_STATUS_CODE
from api.db import get_connection, release_connection
from api.errors.exceptions import (
    ConflictError,
    DatabaseError,
    NotFoundError,
    ValidationError,
    raise_db_error,
)
from api.intervention_requests.validators import InterventionRequestValidator
from api.interventions.types import allowed_type_codes, is_preventive_origin
from api.preventive_occurrences.cascade import attach_occurrence, complete_occurrences
from api.utils.search import build_search_clause
from api.utils.status_log import skip_request_status_log

# Sous-requête réutilisable pour l'ID du statut fermé
_CLOSED_SQ = "(SELECT id FROM intervention_status_ref WHERE code = %s LIMIT 1)"

# Colonnes équipement + health calculés en SQL (aucune query N+1)
_EQUIPEMENT_COLS = f"""
    m.id        AS eq_id,
    m.code      AS eq_code,
    m.name      AS eq_name,
    pm.id       AS eq_parent_id,
    pm.code     AS eq_parent_code,
    pm.name     AS eq_parent_name,
    ec.id       AS ec_id,
    ec.code     AS ec_code,
    ec.label    AS ec_label,
    COUNT(CASE WHEN i_h.status_actual != {_CLOSED_SQ} THEN i_h.id END) AS eq_open_count,
    COUNT(CASE WHEN i_h.status_actual != {_CLOSED_SQ} AND i_h.priority = 'urgent' THEN i_h.id END) AS eq_urgent_count
"""

# Tris de la liste (liste blanche). « urgence » : urgent d'abord, sans urgence en dernier,
# puis la plus ancienne (celle qui attend depuis le plus longtemps).
_ORDER_BY = {
    "recent": "ir.created_at DESC",
    "urgence": (
        "CASE ir.priorite WHEN 'urgent' THEN 0 WHEN 'important' THEN 1 "
        "WHEN 'normal' THEN 2 WHEN 'faible' THEN 3 ELSE 4 END, ir.created_at ASC"
    ),
}

# Colonnes service
_SERVICE_COLS = """
    s.id        AS service_id,
    s.code      AS service_code,
    s.label     AS service_label,
    s.is_active AS service_is_active
"""

# Colonnes intervention liée (premier niveau, sans tâches — celles-ci sont portées par di_tasks)
_INTERVENTION_COLS = """
    iv.id              AS iv_id,
    iv.code            AS iv_code,
    iv.title           AS iv_title,
    iv.type_inter      AS iv_type_inter,
    iv.priority        AS iv_priority,
    iv.status_actual   AS iv_status_actual,
    ivs.label          AS iv_status_label,
    ivs.color          AS iv_status_color,
    iv.tech_initials   AS iv_tech_initials,
    iv.tech_id         AS iv_tech_id,
    iv.reported_by     AS iv_reported_by,
    iv.reported_date   AS iv_reported_date,
    iv.plan_id         AS iv_plan_id,
    iv.printed_fiche   AS iv_printed_fiche,
    COALESCE(iv_stats.action_count, 0)   AS iv_action_count,
    COALESCE(iv_stats.total_time, 0)     AS iv_total_time,
    iv_stats.avg_complexity              AS iv_avg_complexity,
    COALESCE(iv_stats.purchase_count, 0) AS iv_purchase_count
"""

# Agrégat JSON des tâches liées à la DI — via intervention OU via occurrence préventive
_DI_TASKS_COLS = """
    di_tasks.tasks_json::text AS di_tasks
"""

_EQUIPEMENT_JOINS = """
    LEFT JOIN machine m ON ir.machine_id = m.id
    LEFT JOIN machine pm ON pm.id = m.equipement_mere
    LEFT JOIN equipement_class ec ON ec.id = m.equipement_class_id
    LEFT JOIN intervention i_h ON i_h.machine_id = m.id
    LEFT JOIN service s ON ir.service_id = s.id
    LEFT JOIN intervention iv ON iv.id = ir.intervention_id
    LEFT JOIN intervention_status_ref ivs ON ivs.code = iv.status_actual
    LEFT JOIN LATERAL (
        SELECT
            COUNT(*)                                                          AS action_count,
            COALESCE(SUM(a.time_spent), 0)                                   AS total_time,
            AVG(NULLIF(a.complexity_score, 0))                               AS avg_complexity,
            COUNT(DISTINCT iapr.purchase_request_id)
                FILTER (WHERE iapr.purchase_request_id IS NOT NULL)          AS purchase_count
        FROM intervention_action a
        LEFT JOIN intervention_action_purchase_request iapr
               ON iapr.intervention_action_id = a.id
        WHERE a.intervention_id = iv.id
    ) iv_stats ON TRUE
    LEFT JOIN LATERAL (
        SELECT COALESCE(
            json_agg(
                json_build_object(
                    'id',            it.id,
                    'intervention_id', it.intervention_id,
                    'label',         it.label,
                    'origin',        it.origin,
                    'status',        it.status,
                    'optional',      it.optional,
                    'due_date',      it.due_date,
                    'sort_order',    it.sort_order,
                    'skip_reason',   it.skip_reason,
                    'gamme_step_id', it.gamme_step_id,
                    'occurrence_id', it.occurrence_id,
                    'closed_by',     it.closed_by,
                    'created_by',    it.created_by,
                    'created_at',    it.created_at,
                    'updated_at',    it.updated_at,
                    'action_count',  COALESCE(tagg.action_count, 0),
                    'time_spent',    COALESCE(tagg.time_spent, 0.0),
                    'assigned_to',   CASE WHEN u.id IS NOT NULL THEN json_build_object(
                        'id',         u.id,
                        'first_name', u.first_name,
                        'last_name',  u.last_name,
                        'email',      u.email,
                        'initial',    u.initial
                    ) END
                )
                ORDER BY it.sort_order, it.created_at
            ),
            '[]'::json
        ) AS tasks_json
        FROM intervention_task it
        LEFT JOIN tunnel_user u ON u.id = it.assigned_to
        LEFT JOIN LATERAL (
            SELECT
                COUNT(DISTINCT iat.action_id) AS action_count,
                COALESCE(SUM(ia.time_spent), 0) AS time_spent
            FROM intervention_action_task iat
            INNER JOIN intervention_action ia ON ia.id = iat.action_id
            WHERE iat.task_id = it.id
        ) tagg ON TRUE
        -- Deux chemins indexables : un OR avec sous-requête forçait un balayage complet des tâches
        WHERE it.id IN (
            SELECT t1.id FROM intervention_task t1 WHERE t1.intervention_id = iv.id
            UNION
            SELECT t2.id FROM intervention_task t2
            JOIN preventive_occurrence po ON po.id = t2.occurrence_id
            WHERE po.di_id = ir.id
        )
    ) di_tasks ON TRUE
"""

logger = logging.getLogger(__name__)


# Motif des événements d'audit déposés par le système (migration 0007, catégorie system).
SYSTEM_CASCADE_REASON = "SYSTEM_CASCADE"
REJECTED_SKIP_REASON = "Demande rejetée"


class InterventionRequestRepository:
    def _get_connection(self):
        return get_connection()

    @staticmethod
    def _build_equipement(row: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Construit l'objet equipement (EquipementListItem) depuis les colonnes préfixées eq_/ec_."""
        if not row.get("eq_id"):
            return None
        open_count = row.pop("eq_open_count", 0) or 0
        urgent_count = row.pop("eq_urgent_count", 0) or 0
        if urgent_count > 0:
            health = {
                "level": "critical",
                "reason": f"{urgent_count} intervention(s) urgente(s)",
                "rules_triggered": None,
            }
        elif open_count > 5:
            health = {
                "level": "warning",
                "reason": f"{open_count} interventions ouvertes",
                "rules_triggered": None,
            }
        elif open_count > 0:
            health = {
                "level": "maintenance",
                "reason": f"{open_count} intervention(s) ouverte(s)",
                "rules_triggered": None,
            }
        else:
            health = {
                "level": "ok",
                "reason": "Aucune intervention ouverte",
                "rules_triggered": None,
            }

        ec_id = row.pop("ec_id", None)
        ec_code = row.pop("ec_code", None)
        ec_label = row.pop("ec_label", None)

        p_id = row.pop("eq_parent_id", None)
        p_code = row.pop("eq_parent_code", None)
        p_name = row.pop("eq_parent_name", None)

        return {
            "id": row.pop("eq_id"),
            "code": row.pop("eq_code", None),
            "name": row.pop("eq_name"),
            "health": health,
            "parent": {"id": p_id, "code": p_code, "name": p_name} if p_id else None,
            "equipement_class": {"id": ec_id, "code": ec_code, "label": ec_label}
            if ec_id
            else None,
        }

    @staticmethod
    def _build_intervention(row: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Construit l'objet intervention (InterventionRef) depuis les colonnes préfixées iv_."""
        if not row.get("iv_id"):
            for key in list(row.keys()):
                if key.startswith("iv_"):
                    row.pop(key, None)
            return None
        stats = {
            "action_count": row.pop("iv_action_count", 0) or 0,
            "total_time": float(row.pop("iv_total_time", 0) or 0),
            "avg_complexity": row.pop("iv_avg_complexity", None),
            "purchase_count": row.pop("iv_purchase_count", 0) or 0,
        }
        return {
            "id": row.pop("iv_id"),
            "code": row.pop("iv_code", None),
            "title": row.pop("iv_title", None),
            "type_inter": row.pop("iv_type_inter", None),
            "priority": row.pop("iv_priority", None),
            "status_actual": row.pop("iv_status_actual", None),
            "status_label": row.pop("iv_status_label", None),
            "status_color": row.pop("iv_status_color", None),
            "tech_initials": row.pop("iv_tech_initials", None),
            "tech_id": row.pop("iv_tech_id", None),
            "reported_by": row.pop("iv_reported_by", None),
            "reported_date": row.pop("iv_reported_date", None),
            "next_due_date": None,
            "overdue": False,
            "plan_id": row.pop("iv_plan_id", None),
            "printed_fiche": row.pop("iv_printed_fiche", None),
            "created_at": None,
            "updated_at": None,
            "stats": stats,
        }

    @staticmethod
    def _build_tasks(row: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Désérialise la colonne di_tasks (json agrégé) en liste de tâches."""
        raw = row.pop("di_tasks", None)
        if isinstance(raw, str):
            return json.loads(raw)
        if isinstance(raw, list):
            return raw
        return []

    @staticmethod
    def _build_service(row: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Construit l'objet service (ServiceOut) depuis les colonnes préfixées service_."""
        if not row.get("service_id"):
            return None
        return {
            "id": row.pop("service_id"),
            "code": row.pop("service_code"),
            "label": row.pop("service_label"),
            "is_active": row.pop("service_is_active"),
        }

    # ──────────────────────────────────────────────────────────────
    # Référentiel statuts
    # ──────────────────────────────────────────────────────────────

    def get_statuses(self) -> List[Dict[str, Any]]:
        conn = self._get_connection()
        try:
            cur = conn.cursor()
            cur.execute(
                "SELECT code, label, color, sort_order FROM request_status_ref ORDER BY sort_order"
            )
            rows = cur.fetchall()
            cols = [d[0] for d in cur.description]
            return [dict(zip(cols, r)) for r in rows]
        except Exception as e:
            raise_db_error(e, "Erreur récupération statuts")
        finally:
            release_connection(conn)

    # ──────────────────────────────────────────────────────────────
    # Liste
    # ──────────────────────────────────────────────────────────────

    @staticmethod
    def _machine_scope(
        machine_id: Optional[str], include_descendants: bool
    ) -> tuple[str, List[Any]]:
        """Filtre sur la machine de la demande, avec ses descendants si demandé (ADR 0011, 2.4)."""
        if not machine_id:
            return "", []
        # Import lazy : equipements.repo n'est utile qu'à ce filtre
        from api.equipements.repo import EquipementRepository

        return EquipementRepository().machine_scope(
            "ir.machine_id", machine_id, include_descendants
        )

    def get_list(
        self,
        limit: int = 50,
        offset: int = 0,
        statut: Optional[List[str]] = None,
        exclude_statuses: Optional[List[str]] = None,
        machine_id: Optional[str] = None,
        search: Optional[str] = None,
        is_system: Optional[bool] = None,
        include_descendants: bool = False,
        sort: str = "recent",
    ) -> List[Dict[str, Any]]:
        limit = min(limit, 500)
        # Clé hors liste blanche : KeyError, jamais de SQL libre
        order_sql = _ORDER_BY[sort]
        machine_sql, machine_params = self._machine_scope(machine_id, include_descendants)
        conn = self._get_connection()
        try:
            cur = conn.cursor()
            where = []
            params: List[Any] = []

            if statut:
                placeholders = ",".join(["%s"] * len(statut))
                where.append(f"ir.statut IN ({placeholders})")
                params.extend(statut)
            if exclude_statuses:
                placeholders = ",".join(["%s"] * len(exclude_statuses))
                where.append(f"ir.statut NOT IN ({placeholders})")
                params.extend(exclude_statuses)
            if machine_id:
                where.append(machine_sql)
                params.extend(machine_params)
            if search:
                clause, search_params = build_search_clause(
                    search,
                    [
                        "ir.code ILIKE %s",
                        "ir.demandeur_nom ILIKE %s",
                        "ir.description ILIKE %s",
                        "m.code ILIKE %s",
                        "s.label ILIKE %s",
                    ],
                )
                where.append(clause)
                params += search_params
            if is_system is not None:
                where.append("ir.is_system = %s")
                params.append(is_system)

            where_sql = ("WHERE " + " AND ".join(where)) if where else ""

            # Étape 1, légère : les identifiants de la page (filtres, tri, pagination). Les
            # agrégats lourds de l'étape 2 ne sont calculés que pour ces lignes, pas pour
            # toutes les demandes (1,4 s pour 300 demandes avant ce découpage).
            cur.execute(
                f"""
                SELECT ir.id
                FROM intervention_request ir
                LEFT JOIN machine m ON ir.machine_id = m.id
                LEFT JOIN service s ON ir.service_id = s.id
                {where_sql}
                ORDER BY {order_sql}
                LIMIT %s OFFSET %s
                """,
                (*params, limit, offset),
            )
            page_ids = [row[0] for row in cur.fetchall()]
            if not page_ids:
                return []

            cur.execute(
                f"""
                SELECT
                    ir.id, ir.code,
                    ir.demandeur_nom, ir.demandeur_service_legacy, ir.description,
                    ir.statut,
                    rs.label AS statut_label, rs.color AS statut_color,
                    ir.intervention_id,
                    ir.is_system, ir.suggested_type_inter, ir.source_intervention_id, ir.priorite,
                    src.code AS source_intervention_code,
                    src.title AS source_intervention_title,
                    ct.constat_id,
                    ir.created_at, ir.updated_at,
                    {_EQUIPEMENT_COLS},
                    {_SERVICE_COLS},
                    {_INTERVENTION_COLS},
                    {_DI_TASKS_COLS}
                FROM intervention_request ir
                LEFT JOIN request_status_ref rs ON ir.statut = rs.code
                -- Constat dont la demande est issue : un seul par demande (le plus récent)
                LEFT JOIN LATERAL (
                    SELECT c.id AS constat_id FROM constat c
                    WHERE c.request_id = ir.id
                    ORDER BY c.created_at DESC, c.id LIMIT 1
                ) ct ON TRUE
                LEFT JOIN intervention src ON src.id = ir.source_intervention_id
                {_EQUIPEMENT_JOINS}
                WHERE ir.id = ANY(%s::uuid[])
                GROUP BY ir.id, rs.label, rs.color, src.code, src.title, ct.constat_id, m.id, pm.id, pm.code, pm.name, ec.id, s.id,
                         iv.id, ivs.label, ivs.color,
                         iv_stats.action_count, iv_stats.total_time, iv_stats.avg_complexity, iv_stats.purchase_count,
                         di_tasks.tasks_json::text
                """,
                (CLOSED_STATUS_CODE, CLOSED_STATUS_CODE, page_ids),
            )
            rows = cur.fetchall()
            cols = [d[0] for d in cur.description]
            result = []
            for row in rows:
                r = dict(zip(cols, row))
                r["equipement"] = self._build_equipement(r)
                r["service"] = self._build_service(r)
                r["intervention"] = self._build_intervention(r)
                r["tasks"] = self._build_tasks(r)
                result.append(r)
            # L'ordre de la page est celui de l'étape 1
            position = {str(i): n for n, i in enumerate(page_ids)}
            result.sort(key=lambda item: position[str(item["id"])])
            return result
        except Exception as e:
            raise_db_error(e, "Erreur liste demandes")
        finally:
            release_connection(conn)

    def count_list(
        self,
        statut: Optional[List[str]] = None,
        exclude_statuses: Optional[List[str]] = None,
        machine_id: Optional[str] = None,
        search: Optional[str] = None,
        is_system: Optional[bool] = None,
        include_descendants: bool = False,
    ) -> int:
        machine_sql, machine_params = self._machine_scope(machine_id, include_descendants)
        conn = self._get_connection()
        try:
            cur = conn.cursor()
            where = []
            params: List[Any] = []

            if statut:
                placeholders = ",".join(["%s"] * len(statut))
                where.append(f"ir.statut IN ({placeholders})")
                params.extend(statut)
            if exclude_statuses:
                placeholders = ",".join(["%s"] * len(exclude_statuses))
                where.append(f"ir.statut NOT IN ({placeholders})")
                params.extend(exclude_statuses)
            if machine_id:
                where.append(machine_sql)
                params.extend(machine_params)
            if search:
                clause, search_params = build_search_clause(
                    search,
                    [
                        "ir.code ILIKE %s",
                        "ir.demandeur_nom ILIKE %s",
                        "ir.description ILIKE %s",
                        "m.code ILIKE %s",
                        "s.label ILIKE %s",
                    ],
                )
                where.append(clause)
                params += search_params
            if is_system is not None:
                where.append("ir.is_system = %s")
                params.append(is_system)

            where_sql = ("WHERE " + " AND ".join(where)) if where else ""
            cur.execute(
                f"""
                SELECT COUNT(*)
                FROM intervention_request ir
                LEFT JOIN machine m ON ir.machine_id = m.id
                LEFT JOIN service s ON ir.service_id = s.id
                {where_sql}
                """,
                params,
            )
            return cur.fetchone()[0]
        except Exception as e:
            raise_db_error(e, "Erreur comptage demandes")
        finally:
            release_connection(conn)

    def get_facets(
        self,
        machine_id: Optional[str] = None,
        search: Optional[str] = None,
        include_descendants: bool = False,
    ) -> List[Dict[str, Any]]:
        """Comptage par statut (filtres machine_id/search appliqués, statut exclu)."""
        machine_sql, machine_params = self._machine_scope(machine_id, include_descendants)
        conn = self._get_connection()
        try:
            cur = conn.cursor()
            where = []
            params: List[Any] = []

            if machine_id:
                where.append(machine_sql)
                params.extend(machine_params)
            if search:
                clause, search_params = build_search_clause(
                    search,
                    [
                        "ir.code ILIKE %s",
                        "ir.demandeur_nom ILIKE %s",
                        "ir.description ILIKE %s",
                        "m.code ILIKE %s",
                        "s.label ILIKE %s",
                    ],
                )
                where.append(clause)
                params += search_params

            where_sql = ("WHERE " + " AND ".join(where)) if where else ""

            # Filtres dans une sous-requête : les statuts sans demande restent listés à 0.
            cur.execute(
                f"""
                SELECT rs.code, rs.label, rs.color, rs.sort_order, COUNT(f.id) AS count
                FROM request_status_ref rs
                LEFT JOIN (
                    SELECT ir.id, ir.statut
                    FROM intervention_request ir
                    LEFT JOIN machine m ON ir.machine_id = m.id
                    LEFT JOIN service s ON ir.service_id = s.id
                    {where_sql}
                ) f ON f.statut = rs.code
                GROUP BY rs.code, rs.label, rs.color, rs.sort_order
                ORDER BY rs.sort_order
                """,
                params,
            )
            rows = cur.fetchall()
            cols = [d[0] for d in cur.description]
            return [dict(zip(cols, r)) for r in rows]
        except Exception as e:
            raise_db_error(e, "Erreur facets demandes")
        finally:
            release_connection(conn)

    # ──────────────────────────────────────────────────────────────
    # Détail
    # ──────────────────────────────────────────────────────────────

    def get_by_id(self, request_id: str) -> Dict[str, Any]:
        conn = self._get_connection()
        try:
            cur = conn.cursor()
            cur.execute(
                f"""
                SELECT
                    ir.id, ir.code,
                    ir.demandeur_nom, ir.demandeur_service_legacy, ir.description,
                    ir.statut,
                    rs.label AS statut_label, rs.color AS statut_color,
                    ir.intervention_id,
                    ir.is_system, ir.suggested_type_inter, ir.source_intervention_id, ir.priorite,
                    src.code AS source_intervention_code,
                    src.title AS source_intervention_title,
                    ir.created_at, ir.updated_at,
                    {_EQUIPEMENT_COLS},
                    {_SERVICE_COLS},
                    {_INTERVENTION_COLS},
                    {_DI_TASKS_COLS}
                FROM intervention_request ir
                LEFT JOIN request_status_ref rs ON ir.statut = rs.code
                LEFT JOIN intervention src ON src.id = ir.source_intervention_id
                {_EQUIPEMENT_JOINS}
                WHERE ir.id = %s
                GROUP BY ir.id, rs.label, rs.color, src.code, src.title, m.id, pm.id, pm.code, pm.name, ec.id, s.id,
                         iv.id, ivs.label, ivs.color,
                         iv_stats.action_count, iv_stats.total_time, iv_stats.avg_complexity, iv_stats.purchase_count,
                         di_tasks.tasks_json::text
                """,
                (CLOSED_STATUS_CODE, CLOSED_STATUS_CODE, request_id),
            )
            row = cur.fetchone()
            if not row:
                raise NotFoundError(f"Demande {request_id} non trouvée")
            cols = [d[0] for d in cur.description]
            result = dict(zip(cols, row))
            result["equipement"] = self._build_equipement(result)
            result["service"] = self._build_service(result)
            result["intervention"] = self._build_intervention(result)
            result["tasks"] = self._build_tasks(result)

            # Log des transitions
            cur.execute(
                """
                SELECT
                    l.id, l.status_from, l.status_to,
                    sf.label AS status_from_label,
                    st.label AS status_to_label, st.color AS status_to_color,
                    l.changed_by,
                    NULLIF(concat_ws(' ', u.first_name, u.last_name), '') AS changed_by_name,
                    l.notes, l.date
                FROM request_status_log l
                LEFT JOIN tunnel_user u ON u.id = l.changed_by
                LEFT JOIN request_status_ref sf ON l.status_from = sf.code
                LEFT JOIN request_status_ref st ON l.status_to = st.code
                WHERE l.request_id = %s
                ORDER BY l.date ASC
                """,
                (request_id,),
            )
            log_rows = cur.fetchall()
            log_cols = [d[0] for d in cur.description]
            result["status_log"] = [dict(zip(log_cols, r)) for r in log_rows]

            return result
        except NotFoundError:
            raise
        except Exception as e:
            raise_db_error(e, "Erreur récupération demande")
        finally:
            release_connection(conn)

    # ──────────────────────────────────────────────────────────────
    # Création
    # ──────────────────────────────────────────────────────────────

    @staticmethod
    def insert_request(
        cur: Any,
        data: Dict[str, Any],
        created_by: Optional[str] = None,
        origine: str = "signalee",
    ) -> str:
        """Insère une demande avec le curseur fourni (ni commit ni rollback) et renvoie son id.

        Seule fonction qui écrit une demande : la route de création et la création atomique
        d'une intervention (ADR 0025) la partagent. `origine` « directe » ne notifie personne
        (trigger fn_notify_di_a_traiter) ; « signalee » notifie les techniciens.
        """
        InterventionRequestValidator.validate_create(data)
        service_id = data.get("service_id")
        cur.execute(
            """
            INSERT INTO intervention_request
                (machine_id, demandeur_nom, service_id, description,
                 is_system, suggested_type_inter, code, statut, created_by, origine,
                 source_intervention_id, priorite)
            VALUES (%s, %s, %s, %s, %s, %s, 'PLACEHOLDER', 'nouvelle', %s, %s, %s, %s)
            RETURNING id
            """,
            (
                str(data["machine_id"]),
                (data.get("demandeur_nom") or "").strip(),
                str(service_id) if service_id else None,
                (data.get("description") or "").strip(),
                bool(data.get("is_system", False)),
                data.get("suggested_type_inter") or None,
                created_by,
                origine,
                data.get("source_intervention_id"),
                data.get("priorite") or None,
            ),
        )
        return str(cur.fetchone()[0])

    def set_priorite(self, request_id: str, priorite: str) -> Dict[str, Any]:
        """Change l'urgence d'une demande ouverte (nouvelle ou en_attente)."""
        InterventionRequestValidator.validate_priorite(priorite)
        conn = self._get_connection()
        try:
            cur = conn.cursor()
            cur.execute(
                "SELECT statut FROM intervention_request WHERE id = %s FOR UPDATE", (request_id,)
            )
            row = cur.fetchone()
            if not row:
                raise NotFoundError(f"Demande {request_id} non trouvée")
            InterventionRequestValidator.validate_priorite_change(row[0])
            cur.execute(
                "UPDATE intervention_request SET priorite = %s, updated_at = now() WHERE id = %s",
                (priorite, request_id),
            )
            conn.commit()
        except (NotFoundError, ValidationError):
            conn.rollback()
            raise
        except Exception as e:
            conn.rollback()
            raise_db_error(e, "Erreur changement d'urgence")
        finally:
            release_connection(conn)
        return self.get_by_id(request_id)

    def create(self, data: Dict[str, Any], created_by: Optional[str] = None) -> Dict[str, Any]:
        conn = self._get_connection()
        try:
            cur = conn.cursor()
            new_id = self.insert_request(cur, data, created_by)
            conn.commit()
            logger.info("Demande d'intervention créée: %s", new_id)
        except HTTPException:
            # Erreur métier (validation, équipement indisponible) : message destiné au client.
            conn.rollback()
            raise
        except Exception as e:
            conn.rollback()
            raise_db_error(e, "Erreur création demande")
        finally:
            release_connection(conn)

        return self.get_by_id(new_id)

    # ──────────────────────────────────────────────────────────────
    # Suppression (erreur de saisie, doublon)
    # ──────────────────────────────────────────────────────────────

    @staticmethod
    def ensure_not_cited_by_constat(cur: Any, request_id: str) -> None:
        """Refuse si un constat cite la demande (issue du constat ou idée rattachée)."""
        cur.execute(
            "SELECT 1 FROM constat WHERE request_id = %s OR linked_request_id = %s LIMIT 1",
            (request_id, request_id),
        )
        if cur.fetchone():
            raise ValidationError("Demande issue d'un constat : à rejeter, pas à supprimer.")

    def delete(self, request_id: str) -> None:
        """
        Supprime définitivement une demande d'intervention.

        Réservé aux erreurs de saisie / doublons : refuse la suppression si une
        intervention est déjà liée (intervention_id non NULL), pour ne jamais
        casser un historique déjà exploité par une intervention réelle.
        """
        existing = self.get_by_id(request_id)
        if existing.get("intervention_id"):
            raise ValidationError(
                "Impossible de supprimer une demande liée à une intervention. "
                "Utilisez le rejet ou la clôture."
            )

        conn = self._get_connection()
        try:
            cur = conn.cursor()
            self.ensure_not_cited_by_constat(cur, request_id)
            cur.execute("DELETE FROM request_status_log WHERE request_id = %s", (request_id,))
            cur.execute("DELETE FROM intervention_request WHERE id = %s", (request_id,))
            if cur.rowcount == 0:
                raise NotFoundError(f"Demande {request_id} non trouvée")
            conn.commit()
            logger.info("Demande d'intervention supprimée: %s", request_id)
        except (NotFoundError, ValidationError):
            conn.rollback()
            raise
        except Exception as e:
            conn.rollback()
            raise_db_error(e, "suppression demande")
        finally:
            release_connection(conn)

    # ──────────────────────────────────────────────────────────────
    # Transition de statut
    # ──────────────────────────────────────────────────────────────

    def transition_status(
        self,
        request_id: str,
        status_to: str,
        notes: Optional[str],
        changed_by: Optional[str],
        intervention_data: Optional[Dict[str, Any]] = None,
        reason_code: Optional[str] = None,
    ) -> Dict[str, Any]:
        existing = self.get_by_id(request_id)
        current_statut = existing["statut"]

        intervention_id = existing.get("intervention_id")

        InterventionRequestValidator.validate_transition(
            current_statut=current_statut,
            status_to=status_to,
            notes=notes,
            intervention_data=intervention_data,
            current_intervention_id=intervention_id,
            reason_code=reason_code,
            intervention_status=(existing.get("intervention") or {}).get("status_actual"),
        )

        # Valider que status_to existe dans le référentiel
        conn = self._get_connection()
        try:
            cur = conn.cursor()
            preventive_occurrence_id = None  # Résolu plus bas uniquement si status_to == "acceptee"
            cur.execute("SELECT code FROM request_status_ref WHERE code = %s", (status_to,))
            if not cur.fetchone():
                raise ValidationError(f"Statut '{status_to}' inconnu")

            # ── Acceptation : résolution du type_inter et création intervention ───
            if status_to == "acceptee":
                # Résolution du type_inter effectif par priorité
                payload_type = (intervention_data or {}).get("type_inter")
                di_is_system = existing.get("is_system", False)
                di_suggested = existing.get("suggested_type_inter")
                # Le type de la classe de l'équipement l'emporte sur le type suggéré (ADR 0031) :
                # un type suggéré non permis n'est ni imposé ni utilisé par défaut.
                if di_suggested:
                    allowed = allowed_type_codes(
                        existing["equipement"]["id"],
                        cur,
                        from_plan=is_preventive_origin(cur, request_id),
                    )
                    if allowed is not None and di_suggested not in allowed:
                        di_suggested = None

                if di_is_system and di_suggested:
                    # DI système : suggested_type_inter est autoritaire
                    if payload_type and payload_type != di_suggested:
                        raise ValidationError(
                            f"Cette demande système impose le type '{di_suggested}'. "
                            f"Le type '{payload_type}' ne peut pas être substitué."
                        )
                    effective_type_inter = di_suggested
                elif di_suggested and not payload_type:
                    # DI humaine avec suggestion : utilisée par défaut si rien dans le payload
                    effective_type_inter = di_suggested
                elif payload_type:
                    # Cas standard : le payload fournit le type
                    effective_type_inter = payload_type
                else:
                    raise ValidationError(
                        "Le type d'intervention est requis pour accepter cette demande."
                    )

                # Injecter le type résolu dans intervention_data
                if intervention_data is None:
                    intervention_data = {}
                intervention_data["type_inter"] = effective_type_inter

                # Récupérer l'occurrence_id ICI, avant d'appeler _create_intervention_for_request.
                # Après cet appel le curseur partagé a été utilisé plusieurs fois (SELECT plan_id,
                # INSERT intervention…) et un nouveau fetchone() retournerait None ou un résidu.
                cur.execute(
                    "SELECT id FROM preventive_occurrence WHERE di_id = %s LIMIT 1",
                    (request_id,),
                )
                occ_row = cur.fetchone()
                preventive_occurrence_id = str(occ_row[0]) if occ_row else None

                intervention_id = self._create_intervention_for_request(
                    cur=cur,
                    request=existing,
                    intervention_data=intervention_data,
                )
                self._record_intervention_created(cur, intervention_id)
                logger.info(
                    "Demande %s acceptée : intervention %s créée (type: %s)",
                    request_id,
                    intervention_id,
                    effective_type_inter,
                )

            # ── Clôture : compléter l'occurrence (l'intervention est déjà fermée, ou absente) ──
            elif status_to == "cloturee":
                # Passer l'occurrence préventive liée à 'completed'.
                # Double critère : di_id (cas standard) OU intervention_id (cas où
                # l'occurrence a son di_id NULL suite à un repair ou un bug de liaison).
                completed = complete_occurrences(
                    cur, request_id, str(intervention_id) if intervention_id else None
                )
                if completed:
                    logger.info(
                        "Occurrence préventive liée à la demande %s passée à 'completed'",
                        request_id,
                    )

            # ── Rejet : l'occurrence préventive liée est ignorée (PREV-08) ──
            # di_id est conservé : il identifie une occurrence ignorée parce que sa demande a
            # été rejetée, que l'échéance glissante ne prend pas pour référence (le préventif
            # reste dû et sera régénéré). Même transaction que le rejet (ADR 0018).
            elif status_to == "rejetee":
                self._skip_occurrences_of_rejected_request(cur, request_id)

            # Appliquer la transition (flag pour éviter double-trigger)
            with skip_request_status_log(cur):
                cur.execute(
                    """
                    INSERT INTO request_status_log (request_id, status_from, status_to, changed_by, notes)
                    VALUES (%s, %s, %s, %s, %s)
                    """,
                    (request_id, current_statut, status_to, changed_by, notes),
                )

            # Mettre à jour intervention_id si besoin
            if status_to == "acceptee" and intervention_id:
                cur.execute(
                    "UPDATE intervention_request SET intervention_id = %s WHERE id = %s",
                    (str(intervention_id), request_id),
                )
                # Rattacher l'occurrence et les intervention_task à l'intervention créée.
                # preventive_occurrence_id a été résolu AVANT _create_intervention_for_request
                # pour éviter toute pollution du curseur partagé.
                if preventive_occurrence_id:
                    attach_occurrence(cur, preventive_occurrence_id, str(intervention_id))
                    logger.info(
                        "Rattachement tâches : %s tâche(s) liées à l'intervention %s",
                        cur.rowcount,
                        intervention_id,
                    )

            conn.commit()
            logger.info("Demande %s : transition %s → %s", request_id, current_statut, status_to)
        except (ValidationError, ConflictError, DatabaseError):
            conn.rollback()
            raise
        except Exception as e:
            conn.rollback()
            raise_db_error(e, "Erreur transition statut")
        finally:
            release_connection(conn)

        return self.get_by_id(request_id)

    # ──────────────────────────────────────────────────────────────
    # Helpers internes
    # ──────────────────────────────────────────────────────────────

    def _create_intervention_for_request(
        self,
        cur: Any,
        request: Dict[str, Any],
        intervention_data: Dict[str, Any],
    ) -> str:
        """Crée une intervention liée à une demande et retourne son ID."""
        from api.interventions.repo import InterventionRepository

        # get_by_id n'expose pas machine_id : l'équipement de la demande porte le même id.
        machine_id = str(request["equipement"]["id"])

        # Résoudre l'ID du statut "pris en charge"
        cur.execute(
            "SELECT id FROM intervention_status_ref WHERE code = %s LIMIT 1",
            (IN_PROGRESS_STATUS_CODE,),
        )
        row = cur.fetchone()
        if not row:
            # Fallback : prendre le premier statut non fermé
            cur.execute(
                """
                SELECT id FROM intervention_status_ref
                WHERE code <> %s
                ORDER BY id ASC
                LIMIT 1
                """,
                (CLOSED_STATUS_CODE,),
            )
            row = cur.fetchone()
        if not row:
            raise DatabaseError(
                "Impossible de résoudre le statut 'pris en charge' dans intervention_status_ref"
            )

        # Une seule fonction insère une intervention (ADR 0025). Le titre reçu l'emporte sur
        # la description de la demande ; reported_by = demandeur ; le technicien reçu (tech_id
        # ou tech_initials) est conservé.
        return InterventionRepository().insert_intervention(
            cur,
            {
                "request_id": str(request["id"]),
                "title": intervention_data.get("title"),
                "machine_id": machine_id,
                "type_inter": intervention_data["type_inter"],
                "priority": intervention_data.get("priority") or "normal",
                "reported_by": request.get("demandeur_nom"),
                "tech_id": intervention_data.get("tech_id"),
                "tech_initials": intervention_data.get("tech_initials"),
                "status_actual": row[0],
                "printed_fiche": False,
                "reported_date": intervention_data.get("reported_date"),
            },
        )

    @staticmethod
    def _record_intervention_created(cur: Any, intervention_id: str) -> None:
        """Dépose la ligne `created` de l'intervention créée à l'acceptation d'une demande.

        La route déclare la demande, pas l'intervention : sans cet événement, l'intervention
        n'aurait aucune trace de sa création. Le motif vient de la règle d'audit de l'entité
        intervention (règle par défaut), jamais d'une valeur codée en dur.
        """
        from api.interventions.repo import InterventionRepository

        InterventionRepository.record_created_event(cur, "intervention", intervention_id)

    # ──────────────────────────────────────────────────────────────
    # Événements d'audit du système et issues d'une suppression d'intervention
    # ──────────────────────────────────────────────────────────────

    @staticmethod
    def _record_system_closure(request_id: str, old_statut: str, note: str) -> None:
        """Dépose l'événement d'une clôture faite par le système (auteur : le jeton)."""
        record_audit_event(
            "request",
            request_id,
            "status_transitioned",
            old_value={"statut": old_statut},
            new_value={"statut": "cloturee", "notes": note},
            is_system=True,
            reason_code=SYSTEM_CASCADE_REASON,
        )

    @staticmethod
    def _record_relink(request_id: str, intervention_id: str) -> None:
        """Dépose l'événement du lien d'une demande à son intervention, rétabli par le système."""
        record_cascade(
            "request",
            request_id,
            "intervention_id_changed",
            old_value={"intervention_id": None},
            new_value={"intervention_id": intervention_id},
        )

    def _relink_request(self, cur: Any, request_id: str, intervention_id: str) -> None:
        """Rétablit intervention_id sur une demande qui l'avait perdu, avec son événement."""
        cur.execute(
            "UPDATE intervention_request SET intervention_id = %s WHERE id = %s",
            (intervention_id, request_id),
        )
        self._record_relink(request_id, str(intervention_id))

    def reopen_linked_request(self, cur: Any, intervention_id: str) -> None:
        """Repasse « acceptee » la demande clôturée liée à une intervention qu'on rouvre.

        S'exécute sur le curseur de la réouverture (même transaction, ADR 0028) ; l'événement
        du système est déposé dans la requête, au nom du jeton.
        """
        cur.execute(
            "UPDATE intervention_request SET statut = 'acceptee' "
            "WHERE intervention_id = %s AND statut = 'cloturee' RETURNING id",
            (intervention_id,),
        )
        row = cur.fetchone()
        if row:
            record_audit_event(
                "request",
                row[0],
                "status_transitioned",
                old_value={"statut": "cloturee"},
                new_value={
                    "statut": "acceptee",
                    "notes": "Réouverture automatique (réouverture de l'intervention)",
                },
                is_system=True,
                reason_code=SYSTEM_CASCADE_REASON,
            )

    @contextmanager
    def watch_trigger_closure(self, intervention_id: str):
        """Trace ce que le trigger de la base ferme avec l'intervention (journal de statut).

        À utiliser autour de l'écriture qui ferme l'intervention : si la demande liée passe de
        « acceptee » à « cloturee », ou si l'occurrence préventive liée change de statut
        (« completed »), pendant le bloc, l'événement du système est déposé.
        """
        conn = self._get_connection()
        try:
            cur = conn.cursor()
            before = self.get_linked_to_intervention(cur, intervention_id)
            occurrences_before = self._occurrence_statuses(cur, intervention_id)
            yield
            after = self.get_linked_to_intervention(cur, intervention_id)
            occurrences_after = self._occurrence_statuses(cur, intervention_id)
        finally:
            release_connection(conn)
        if before and after and before["statut"] == "acceptee" and after["statut"] == "cloturee":
            self._record_system_closure(
                before["id"], "acceptee", "Clôture automatique (fermeture de l'intervention)"
            )
        for occurrence_id, old_status in occurrences_before.items():
            new_status = occurrences_after.get(occurrence_id)
            if new_status and new_status != old_status:
                record_cascade(
                    "preventive_occurrence",
                    occurrence_id,
                    "status_changed",
                    old_value={"status": old_status},
                    new_value={"status": new_status},
                )

    @staticmethod
    def _occurrence_statuses(cur: Any, intervention_id: str) -> Dict[str, str]:
        """Statut des occurrences préventives liées à une intervention, par identifiant."""
        cur.execute(
            "SELECT id, status FROM preventive_occurrence WHERE intervention_id = %s",
            (intervention_id,),
        )
        return {str(row[0]): row[1] for row in cur.fetchall()}

    def get_linked_to_intervention(
        self, cur: Any, intervention_id: str
    ) -> Optional[Dict[str, Any]]:
        """Demande liée à une intervention (id, code, statut, description...), ou None."""
        cur.execute(
            """
            SELECT id, code, statut, machine_id, demandeur_nom, description
            FROM intervention_request WHERE intervention_id = %s LIMIT 1
            """,
            (intervention_id,),
        )
        row = cur.fetchone()
        if not row:
            return None
        keys = ("id", "code", "statut", "machine_id", "demandeur_nom", "description")
        return {k: str(v) if k in ("id", "machine_id") else v for k, v in zip(keys, row)}

    @staticmethod
    def has_preventive_occurrence(cur: Any, request_id: str) -> bool:
        """Vrai si la demande est liée à une occurrence préventive (di_id, sans clé étrangère)."""
        cur.execute("SELECT 1 FROM preventive_occurrence WHERE di_id = %s LIMIT 1", (request_id,))
        return cur.fetchone() is not None

    @staticmethod
    def _reopen_preventive_occurrence(cur: Any, request_id: str) -> None:
        """Remet l'occurrence liée à « generated », sans intervention, et en dépose l'événement."""
        cur.execute(
            """
            UPDATE preventive_occurrence o
            SET status = 'generated', intervention_id = NULL
            FROM (SELECT id, status, intervention_id FROM preventive_occurrence
                  WHERE di_id = %s) old
            WHERE o.id = old.id
            RETURNING o.id, old.status, old.intervention_id
            """,
            (request_id,),
        )
        for occurrence_id, old_status, old_intervention_id in cur.fetchall():
            record_audit_event(
                "preventive_occurrence",
                occurrence_id,
                "status_changed",
                old_value={
                    "status": old_status,
                    "intervention_id": str(old_intervention_id) if old_intervention_id else None,
                },
                new_value={"status": "generated", "intervention_id": None},
                is_system=True,
                reason_code=SYSTEM_CASCADE_REASON,
            )

    def _skip_occurrences_of_rejected_request(self, cur: Any, request_id: str) -> None:
        """Passe à `skipped` l'occurrence active d'une demande rejetée, avec son audit système.

        Deux événements `status_changed` et `skip_reason_changed`, comme le skip manuel : le
        rejet garde son propre motif, l'occurrence porte celui du système.
        """
        cur.execute(
            """
            UPDATE preventive_occurrence o
            SET status = 'skipped', skip_reason = %s
            FROM (SELECT id, status FROM preventive_occurrence
                  WHERE di_id = %s AND status IN ('pending', 'generated')) old
            WHERE o.id = old.id
            RETURNING o.id, old.status
            """,
            (REJECTED_SKIP_REASON, request_id),
        )
        for occurrence_id, old_status in cur.fetchall():
            for field, old, new in (
                ("status", old_status, "skipped"),
                ("skip_reason", None, REJECTED_SKIP_REASON),
            ):
                record_audit_event(
                    "preventive_occurrence",
                    occurrence_id,
                    f"{field}_changed",
                    old_value={field: old},
                    new_value={field: new},
                    is_system=True,
                    reason_code=system_reason_code(),
                )
            logger.info("Demande %s rejetée : occurrence préventive ignorée", request_id)

    def reopen_after_intervention_deleted(
        self, cur: Any, linked: Dict[str, Any], changed_by: Optional[str]
    ) -> None:
        """Remet la demande à « nouvelle » et retire son lien (ADR 0019, issue « reopen »).

        `changed_by` : l'utilisateur du jeton, auteur de la décision dans l'historique.
        """
        with skip_request_status_log(cur):
            cur.execute(
                "UPDATE intervention_request SET statut = 'nouvelle', intervention_id = NULL "
                "WHERE id = %s",
                (linked["id"],),
            )
            cur.execute(
                """
                INSERT INTO request_status_log (request_id, status_from, status_to, changed_by, notes)
                VALUES (%s, %s, 'nouvelle', %s, %s)
                """,
                (
                    linked["id"],
                    linked["statut"],
                    changed_by,
                    "Réouverture : l'intervention a été supprimée",
                ),
            )
        record_audit_event(
            "request",
            linked["id"],
            "status_transitioned",
            old_value={"statut": linked["statut"], "intervention_linked": True},
            new_value={"statut": "nouvelle", "intervention_linked": False},
        )
        self._reopen_preventive_occurrence(cur, linked["id"])

    def delete_after_intervention_deleted(self, cur: Any, linked: Dict[str, Any]) -> None:
        """Supprime la demande avec l'intervention (ADR 0019, issue « delete »)."""
        cur.execute("DELETE FROM request_status_log WHERE request_id = %s", (linked["id"],))
        cur.execute("DELETE FROM intervention_request WHERE id = %s", (linked["id"],))
        record_audit_event(
            "request",
            linked["id"],
            "deleted",
            old_value={k: linked[k] for k in ("code", "statut", "demandeur_nom", "description")},
        )

    # ──────────────────────────────────────────────────────────────
    # Appelé par InterventionRepository quand une intervention est fermée
    # ──────────────────────────────────────────────────────────────

    def on_intervention_closed(self, intervention_id: str) -> None:
        """
        Cascade de fermeture déclenchée quand une intervention est fermée (via PATCH direct).
        - Passe la demande liée à 'cloturee' (si encore 'acceptee')
        - Passe l'occurrence préventive liée à 'completed' (si elle existe)
        Appelé depuis InterventionRepository._notify_if_closed().
        """
        conn = self._get_connection()
        try:
            cur = conn.cursor()

            # 1. Clôturer la demande liée.
            # Tentative 1 : chercher via intervention_request.intervention_id (lien direct).
            cur.execute(
                """
                SELECT id, statut FROM intervention_request
                WHERE intervention_id = %s AND statut = 'acceptee'
                LIMIT 1
                """,
                (intervention_id,),
            )
            row = cur.fetchone()

            # Tentative 2 (fallback) : DI dont intervention_id est NULL (ex. auto-accept)
            # mais liée via preventive_occurrence.di_id → occurrence.intervention_id.
            if not row:
                cur.execute(
                    """
                    SELECT ir.id, ir.statut
                    FROM intervention_request ir
                    JOIN preventive_occurrence po ON po.di_id = ir.id
                    WHERE po.intervention_id = %s AND ir.statut = 'acceptee'
                    LIMIT 1
                    """,
                    (intervention_id,),
                )
                row = cur.fetchone()
                if row:
                    # Corriger le lien manquant pour les prochaines fermetures
                    self._relink_request(cur, str(row[0]), intervention_id)

            if row:
                request_id, current_statut = row[0], row[1]

                with skip_request_status_log(cur):
                    cur.execute(
                        "UPDATE intervention_request SET statut = 'cloturee' WHERE id = %s",
                        (str(request_id),),
                    )
                    cur.execute(
                        """
                        INSERT INTO request_status_log (request_id, status_from, status_to, changed_by, notes)
                        VALUES (%s, %s, %s, NULLIF(current_setting('app.user_id', true), '')::uuid, %s)
                        """,
                        (
                            str(request_id),
                            current_statut,
                            "cloturee",
                            "Clôture automatique suite à la fermeture de l'intervention",
                        ),
                    )
                self._record_system_closure(
                    str(request_id),
                    current_statut,
                    "Clôture automatique (fermeture de l'intervention)",
                )
                logger.info(
                    "Demande %s automatiquement clôturée (intervention %s fermée)",
                    request_id,
                    intervention_id,
                )

            # 2. Passer l'occurrence préventive liée à 'completed'.
            # Double critère : intervention_id (cas standard) OU di_id (cas où
            # occurrence.intervention_id est NULL suite à un bug de rattachement).
            # On récupère le di_id sans filtrer sur le statut de la DI, car le trigger
            # trg_sync_status_log_to_intervention peut avoir déjà clôturé la DI avant
            # que cette fonction ne soit appelée — row serait None dans ce cas.
            closed_request_id = str(row[0]) if row else None
            if not closed_request_id:
                cur.execute(
                    "SELECT id FROM intervention_request WHERE intervention_id = %s LIMIT 1",
                    (intervention_id,),
                )
                di_row = cur.fetchone()
                closed_request_id = str(di_row[0]) if di_row else None

            completed = complete_occurrences(cur, closed_request_id, intervention_id)
            if completed:
                logger.info(
                    "Occurrence préventive liée à l'intervention %s passée à 'completed'",
                    intervention_id,
                )

            conn.commit()
        finally:
            # Aucune erreur avalée (ADR 0018) : une panne remonte, la requête est annulée
            # en entier avec l'intervention qu'on venait de fermer.
            release_connection(conn)

    # ──────────────────────────────────────────────────────────────
    # Réparation manuelle des DIs orphelines
    # ──────────────────────────────────────────────────────────────

    def repair_orphaned_requests(self) -> Dict[str, Any]:
        """
        Passe à 'cloturee' toutes les DIs en statut 'acceptee' dont l'intervention
        liée est déjà fermée (status_actual = CLOSED_STATUS_CODE).

        Réplique la cascade de on_intervention_closed pour les DIs orphelines :
        cas où la fermeture automatique n'a pas été déclenchée (données historiques,
        fermeture directe en DB, etc.).

        Idempotente : peut être appelée plusieurs fois sans effet secondaire.
        """
        conn = self._get_connection()
        try:
            cur = conn.cursor()

            # Trouve toutes les DIs acceptées dont l'intervention est fermée.
            # UNION : chemin direct (intervention_id sur la DI) ET chemin via occurrence
            # (DIs auto-acceptées dont intervention_id est NULL mais liées via occurrence).
            cur.execute(
                """
                SELECT ir.id, ir.code, m.code AS machine_code
                FROM intervention_request ir
                JOIN intervention i ON i.id = ir.intervention_id
                LEFT JOIN machine m ON m.id = ir.machine_id
                WHERE ir.statut = 'acceptee'
                  AND i.status_actual = %s

                UNION

                SELECT ir.id, ir.code, m.code AS machine_code
                FROM intervention_request ir
                JOIN preventive_occurrence po ON po.di_id = ir.id
                JOIN intervention i ON i.id = po.intervention_id
                LEFT JOIN machine m ON m.id = ir.machine_id
                WHERE ir.statut = 'acceptee'
                  AND ir.intervention_id IS NULL
                  AND i.status_actual = %s

                ORDER BY id
                """,
                (CLOSED_STATUS_CODE, CLOSED_STATUS_CODE),
            )
            rows = cur.fetchall()

            repaired = []

            for request_id, di_code, machine_code in rows:
                # Corriger intervention_id manquant (DIs auto-acceptées via occurrence)
                cur.execute(
                    """
                    UPDATE intervention_request ir
                    SET intervention_id = po.intervention_id
                    FROM preventive_occurrence po
                    WHERE po.di_id = ir.id
                      AND ir.id = %s
                      AND ir.intervention_id IS NULL
                    RETURNING po.intervention_id
                    """,
                    (str(request_id),),
                )
                relinked = cur.fetchone()
                if relinked:
                    self._record_relink(str(request_id), str(relinked[0]))
                # Le trigger de journal se tait le temps de l'UPDATE et de l'INSERT
                # (sinon doublon dans request_status_log), puis est rétabli.
                with skip_request_status_log(cur):
                    cur.execute(
                        "UPDATE intervention_request SET statut = 'cloturee' WHERE id = %s",
                        (str(request_id),),
                    )
                    cur.execute(
                        """
                        INSERT INTO request_status_log
                            (request_id, status_from, status_to, changed_by, notes)
                        VALUES (%s, %s, %s, NULLIF(current_setting('app.user_id', true), '')::uuid, %s)
                        """,
                        (
                            str(request_id),
                            "acceptee",
                            "cloturee",
                            "Clôture manuelle via endpoint /repair",
                        ),
                    )
                self._record_system_closure(
                    str(request_id), "acceptee", "Clôture manuelle via endpoint /repair"
                )
                repaired.append(
                    {
                        "id": str(request_id),
                        "code": di_code,
                        "machine_code": machine_code,
                    }
                )

            conn.commit()
            logger.info(
                "repair_orphaned_requests : %d DI(s) pass\u00e9es \u00e0 cloturee", len(repaired)
            )
            return {
                "repaired_count": len(repaired),
                "details": repaired,
            }
        except Exception as e:
            conn.rollback()
            raise_db_error(e, "r\u00e9paration DIs orphelines")
        finally:
            release_connection(conn)
