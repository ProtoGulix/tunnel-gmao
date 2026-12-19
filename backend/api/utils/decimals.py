"""Conversion des Decimal de psycopg2 (colonnes numeric) avant la réponse JSON."""

from decimal import Decimal
from typing import Any, Dict


def decimals_to_float(data: Dict[str, Any]) -> Dict[str, Any]:
    """Remplace sur place chaque valeur Decimal par un float ; renvoie le même dict.

    Sans cela, un champ non typé part en chaîne (« 12.50 ») ou en nombre selon le chemin
    de sérialisation : une seule règle pour toute l'API.
    """
    for key, value in data.items():
        if isinstance(value, Decimal):
            data[key] = float(value)
    return data
