"""Utilitaires de nettoyage et sécurité"""

import re
from html import unescape


def strip_html(text: str) -> str:
    """
    Supprime les balises HTML et décode les entités HTML.

    Exemples:
    - "<p>Hello</p>" → "Hello"
    - "<strong>Bold</strong> text" → "Bold text"
    - "Test &amp; Demo" → "Test & Demo"

    Args:
        text: Texte contenant du HTML

    Returns:
        Texte nettoyé sans balises HTML
    """
    if not text or not isinstance(text, str):
        return text

    # Supprime les balises HTML
    text = re.sub(r'<[^>]+>', '', text)

    # Décode les entités HTML (&amp; → &, &lt; → <, etc)
    text = unescape(text)

    # Supprime les espaces multiples
    text = re.sub(r'\s+', ' ', text).strip()

    return text


def safe_filename(name: str, default: str = "export") -> str:
    """Nom de fichier sûr pour Content-Disposition : ASCII [A-Za-z0-9._-], 150 caractères au plus.

    Empêche l'injection d'en-tête (guillemet, retour à la ligne) et les caractères hors latin-1.
    """
    cleaned = re.sub(r"[^A-Za-z0-9._-]", "_", str(name or ""), flags=re.ASCII)
    cleaned = cleaned.strip("._")[:150]
    return cleaned or default
