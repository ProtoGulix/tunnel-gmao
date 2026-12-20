"""Groupes de la liste des interventions (règle unique, lue par l'API).

Un groupe se déduit du statut, du type et de la priorité ; la liste web ne le recalcule pas.
"""

from api.constants import CLOSED_STATUS_CODE

# Types « projet » : hors urgence, ils ne sont pas à faire maintenant.
PROJECT_TYPES = ("PRO", "PIL", "MES")
BLOCKED_STATUSES = ("attente_pieces", "attente_prod")

# Ordre d'affichage ; label = libellé court de la facette (couleurs : affaire du front).
GROUPS = (
    {"code": "actionnable", "label": "À faire"},
    {"code": "bloque", "label": "Bloqué"},
    {"code": "projet", "label": "Projets"},
    {"code": "archive", "label": "À archiver"},
)
GROUP_CODES = tuple(g["code"] for g in GROUPS)

# Expression SQL du groupe (alias `i` = intervention). Mêmes règles que GROUPS, dans l'ordre :
# fermée, bloquée, projet non urgent, sinon à faire.
GROUP_SQL = f"""(CASE
    WHEN LOWER(i.status_actual) = '{CLOSED_STATUS_CODE}' THEN 'archive'
    WHEN LOWER(i.status_actual) IN ({", ".join(f"'{s}'" for s in BLOCKED_STATUSES)}) THEN 'bloque'
    WHEN UPPER(i.type_inter) IN ({", ".join(f"'{t}'" for t in PROJECT_TYPES)})
         AND LOWER(COALESCE(i.priority, '')) <> 'urgent' THEN 'projet'
    ELSE 'actionnable'
END)"""

# Rang d'affichage, pour empiler les groupes quand aucun n'est demandé.
GROUP_RANK_SQL = (
    "(CASE "
    + " ".join(f"WHEN {GROUP_SQL} = '{c}' THEN {n}" for n, c in enumerate(GROUP_CODES))
    + " END)"
)
