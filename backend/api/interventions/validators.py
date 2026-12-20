from typing import Any, Dict, List, Optional

from api.audits.schemas import AuditRules
from api.constants import CLOSED_STATUS_CODE, PRIORITY_TYPES
from api.db import get_connection, release_connection
from api.errors.exceptions import AuditReasonRequiredError, ConflictError, ValidationError
from api.interventions.types import check_allowed_for_machine, check_assignable

# Longueur maximale du titre (colonne intervention.title, varchar(200))
TITLE_MAX_LENGTH = 200


def title_from_description(description: Optional[str]) -> Optional[str]:
    """Titre tiré d'une description : 200 caractères au plus, coupé sur une frontière de mot.

    Une description plus longue finit par « … » (comprise dans les 200 caractères). Sans
    espace où couper, la coupe est franche. Vide ou absente : None.
    """
    text = (description or "").strip()
    if not text:
        return None
    if len(text) <= TITLE_MAX_LENGTH:
        return text
    keep = TITLE_MAX_LENGTH - 1
    head = text[:keep]
    # Coupe au milieu d'un mot : on recule jusqu'au dernier espace, s'il y en a un
    if not text[keep].isspace():
        gaps = [i for i, c in enumerate(head) if c.isspace()]
        if gaps:
            head = head[: gaps[-1]]
    return head.rstrip() + "…"


# Décision d'audit (decision_types) d'une réouverture (ADR 0028)
REOPEN_DECISION = "intervention_reopened"

# Passage en attente production : motif de décision `intervention_awaiting_production`
PRODUCTION_WAIT_STATUS = "attente_prod"
PRODUCTION_WAIT_DECISION = "intervention_awaiting_production"


def is_intervention_locked(status_actual: Optional[str]) -> bool:
    """Vrai si l'intervention est fermée : plus aucune écriture sur elle ni ses actions/tâches.

    Règle unique (ADR 0030) : sert aux refus d'écriture et à l'indicateur `is_locked`.
    """
    return str(status_actual or "").strip().lower() == CLOSED_STATUS_CODE


def is_reopening(current_status: Optional[str], new_status: Optional[str]) -> bool:
    """Vrai si la mise à jour fait sortir l'intervention de « ferme »."""
    return (
        new_status is not None
        and current_status == CLOSED_STATUS_CODE
        and str(new_status) != CLOSED_STATUS_CODE
    )


def _ensure_explicit_reason(
    decision: str,
    reason_code: Optional[str],
    reason_text: Optional[str],
    reasons: List[Dict[str, Any]],
    purpose: str,
) -> None:
    """Exige un motif choisi par l'utilisateur pour la décision `decision`.

    Sans motif explicite (ROUTINE injecté par le middleware, motif auto ou system), on répond
    la demande de motif standard avec les seuls motifs de la décision. `reasons` = motifs
    actifs de l'entité intervention.
    """
    from api.utils.audit import build_picker_reasons

    proposed = [r for r in reasons if decision in (r.get("decision_types") or [])]
    reason = {r["code"]: r for r in reasons}.get(reason_code or "")
    if reason is None:
        raise ValidationError(f"Motif '{reason_code}' non applicable à une intervention")
    if reason.get("category") not in ("manual", "user"):
        raise AuditReasonRequiredError(
            AuditRules(
                required=True,
                silent=False,
                default_reason_code=None,
                reasons=build_picker_reasons(proposed),
            ).model_dump()
        )
    if reason not in proposed:
        raise ValidationError(f"Motif '{reason_code}' non applicable à {purpose}")
    if reason_code == "OTHER" and not (reason_text or "").strip():
        raise ValidationError("reason_text obligatoire quand reason_code = OTHER")


def ensure_reopen_reason(
    reason_code: Optional[str],
    reason_text: Optional[str],
    reasons: List[Dict[str, Any]],
) -> None:
    """Motif explicite d'une réouverture (ADR 0028, même mécanisme que ADR 0016)."""
    _ensure_explicit_reason(REOPEN_DECISION, reason_code, reason_text, reasons, "une réouverture")


def is_entering_production_wait(current_status: Optional[str], new_status: Optional[str]) -> bool:
    """Vrai si le statut passe à « attente production » depuis un autre statut."""
    return new_status == PRODUCTION_WAIT_STATUS and current_status != PRODUCTION_WAIT_STATUS


def ensure_production_wait_reason(
    reason_code: Optional[str],
    reason_text: Optional[str],
    reasons: List[Dict[str, Any]],
) -> str:
    """Motif explicite du passage en attente production ; renvoie la note du journal.

    Même mécanisme que la réouverture. La note (libellé du motif, suivi du texte pour OTHER)
    est celle que lit la carte « À voir avec la production » (ADR 0047).
    """
    _ensure_explicit_reason(
        PRODUCTION_WAIT_DECISION, reason_code, reason_text, reasons, "une attente production"
    )
    label = {r["code"]: r for r in reasons}[reason_code]["label"]
    text = (reason_text or "").strip()
    return f"{label} : {text}" if text else label


PRIORITY_DECISION = "intervention_priority_changed"


def is_priority_change(current: Optional[str], new: Optional[str]) -> bool:
    """Vrai si une priorité est fournie et diffère de l'actuelle."""
    return new is not None and (new or "").lower() != (current or "").lower()


def ensure_priority_reason(
    reason_code: Optional[str],
    reason_text: Optional[str],
    reasons: List[Dict[str, Any]],
) -> None:
    """Motif explicite d'un changement de priorité, même mécanisme que la réouverture."""
    _ensure_explicit_reason(
        PRIORITY_DECISION, reason_code, reason_text, reasons, "un changement de priorité"
    )


class InterventionValidator:
    """Validation des règles métier pour les interventions"""

    @staticmethod
    def validate_unique_code(
        machine_id: str,
        type_inter: str,
        tech_initials: str,
        exclude_id: Optional[str] = None,
    ) -> None:
        """
        RÈGLE MÉTIER : Le code intervention ({machine.code}-{type_inter}-{YYYYMMDD}-{tech_initials})
        doit être unique. Lève ConflictError 409 si une intervention avec le même code existe déjà.
        """
        from api.db import get_connection, release_connection

        conn = get_connection()
        try:
            cur = conn.cursor()
            # Reconstitue le code tel que le trigger le génère
            cur.execute(
                """
                SELECT i.id, i.code
                FROM intervention i
                JOIN machine m ON m.id = i.machine_id
                WHERE m.id = %s
                  AND i.type_inter = %s
                  AND i.tech_initials = %s
                  AND DATE(i.reported_date) = CURRENT_DATE
                  AND (%s IS NULL OR i.id != %s)
                LIMIT 1
                """,
                (machine_id, type_inter, tech_initials, exclude_id, exclude_id),
            )
            row = cur.fetchone()
            if row:
                raise ConflictError(
                    f"Une intervention avec le code '{row[1]}' existe déjà "
                    f"pour cette machine, ce type et ces initiales aujourd'hui. "
                    f"Choisissez des initiales différentes ou modifiez le type."
                )
        finally:
            release_connection(conn)

    @staticmethod
    def validate_type_inter(type_inter: str, current: str | None = None) -> None:
        """Valide que le type est connu en base et actif (sauf s'il est inchangé : `current`)."""
        check_assignable(type_inter, current)

    @staticmethod
    def validate_priority(priority: Optional[str]) -> None:
        """RÈGLE MÉTIER (ADR 0039) : la priorité est l'une de PRIORITY_TYPES ; absente = défaut.

        Refuse notamment l'ancienne valeur `normale`, remplacée par `normal`."""
        if priority is None:
            return
        allowed = [p["id"] for p in PRIORITY_TYPES]
        if priority not in allowed:
            raise ValidationError(
                f"Priorité '{priority}' invalide : valeurs permises {', '.join(allowed)}"
            )

    @staticmethod
    def validate_request_required(data: Dict[str, Any], has_new_request: bool = False) -> None:
        """RÈGLE MÉTIER : Toute intervention est issue d'une demande : existante (request_id)
        ou créée dans le même geste (ADR 0025, has_new_request)."""
        if not data.get('request_id') and not has_new_request:
            raise ValidationError(
                "Une intervention doit obligatoirement être liée à une demande d'intervention (request_id manquant)."
            )

    @staticmethod
    def validate_reported_date_not_null(fields_set: set, data: Dict[str, Any]) -> None:
        """Refuse reported_date explicitement null en mise à jour (champ absent = inchangé).

        fields_set vient de model_fields_set : exclude_none ne distingue pas absent et null."""
        if "reported_date" in fields_set and data.get("reported_date") is None:
            raise ValidationError("La date de signalement ne peut pas être vide")

    @staticmethod
    def reject_printed_fiche(fields_set: set) -> None:
        """Refuse printed_fiche en création et mise à jour : l'archivage passe par
        POST /interventions/{id}/mark-printed (réservé ADMIN et RESP, intervention fermée)."""
        if "printed_fiche" in fields_set:
            raise ValidationError(
                "printed_fiche n'est plus modifiable ici : utiliser /interventions/{id}/mark-printed"
            )

    @staticmethod
    def validate_closed_for_archive(status_actual: Optional[str]) -> None:
        """Règle unique d'archivage (unitaire et masse) : seule une intervention fermée."""
        if not is_intervention_locked(status_actual):
            raise ValidationError("Seule une intervention fermée peut être archivée")

    @staticmethod
    def validate_deletable(intervention_id: str) -> None:
        """
        RÈGLE MÉTIER : Une intervention ne peut être supprimée que si elle
        n'est pas fermée et n'a ni action ni demande d'achat liée.
        """
        conn = get_connection()
        try:
            cur = conn.cursor()
            cur.execute(
                """
                SELECT
                    i.status_actual,
                    COUNT(DISTINCT ia.id) AS action_count,
                    COUNT(DISTINCT iapr.purchase_request_id) AS purchase_count
                FROM intervention i
                LEFT JOIN intervention_action ia ON ia.intervention_id = i.id
                LEFT JOIN intervention_action_purchase_request iapr ON iapr.intervention_action_id = ia.id
                WHERE i.id = %s
                GROUP BY i.status_actual
                """,
                (intervention_id,),
            )
            row = cur.fetchone()
            if row is None:
                return
            status_actual, action_count, purchase_count = row[0], row[1] or 0, row[2] or 0

            if status_actual == CLOSED_STATUS_CODE:
                raise ValidationError(
                    "Impossible de supprimer cette intervention : elle est fermée."
                )

            if action_count > 0:
                raise ValidationError(
                    f"Impossible de supprimer cette intervention : "
                    f"elle possède {action_count} action(s) liée(s). "
                    f"Supprimez d'abord les actions."
                )
            if purchase_count > 0:
                raise ValidationError(
                    f"Impossible de supprimer cette intervention : "
                    f"elle possède {purchase_count} demande(s) d'achat liée(s). "
                    f"Supprimez d'abord les demandes d'achat."
                )
        finally:
            release_connection(conn)

    @staticmethod
    def validate_title(title: Optional[str]) -> None:
        """Un titre fourni ne dépasse pas la colonne (400 plutôt qu'une erreur base)."""
        if title is not None and len(title) > TITLE_MAX_LENGTH:
            raise ValidationError(f"Titre trop long : {TITLE_MAX_LENGTH} caractères au plus")

    @classmethod
    def validate_create(
        cls, data: Dict[str, Any], suggested_type: str | None = None, from_plan: bool = False
    ) -> None:
        """Valide les règles métier avant création d'une intervention.

        `suggested_type` : type suggéré par la demande liée, accepté même désactivé.
        `from_plan` : intervention issue d'un plan préventif (type PRE toujours permis)."""
        cls.validate_priority(data.get("priority"))
        cls.validate_title(data.get("title"))
        if data.get("type_inter"):
            cls.validate_type_inter(data["type_inter"], suggested_type)
            # Le type de la classe de l'équipement l'emporte, même sur le type suggéré (ADR 0031).
            check_allowed_for_machine(
                data["type_inter"], data.get("machine_id"), from_plan=from_plan
            )
        if data.get("machine_id"):
            from api.equipement_statuts.repo import check_equipement_statut_allows_interventions

            check_equipement_statut_allows_interventions(str(data["machine_id"]))
        if data.get("machine_id") and data.get("type_inter") and data.get("tech_initials"):
            cls.validate_unique_code(
                machine_id=str(data["machine_id"]),
                type_inter=data["type_inter"],
                tech_initials=data["tech_initials"],
            )
