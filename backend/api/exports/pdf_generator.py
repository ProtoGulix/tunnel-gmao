import base64
from datetime import datetime
from pathlib import Path

from jinja2 import Environment, FileSystemLoader
from weasyprint import HTML

from api.errors.exceptions import RenderError
from api.settings import settings
from api.utils.clock import now_utc


class PDFGenerator:
    """Génération PDF avec WeasyPrint et Jinja2"""

    def __init__(self):
        template_dir = Path(settings.EXPORT_TEMPLATE_DIR)
        self.env = Environment(
            loader=FileSystemLoader(str(template_dir)),
            autoescape=True,
            auto_reload=True,
            cache_size=0,
        )
        self.env.filters['format_date'] = self._format_date
        self.env.filters['format_priority'] = self._format_priority
        self.env.filters['format_datetime'] = self._format_datetime

    def render_html(self, data: dict, template_file: str = None) -> str:
        """Rend le template Jinja2 avec les données"""
        try:
            template = self.env.get_template(template_file or settings.EXPORT_TEMPLATE_FILE)
            data['now'] = now_utc().strftime('%Y-%m-%d')

            # Add version information
            data['api_version'] = settings.API_VERSION
            data['template_version'] = (
                f"{settings.EXPORT_TEMPLATE_VERSION} ({settings.EXPORT_TEMPLATE_DATE})"
            )

            # Logo en base64 (WeasyPrint) : celui de l'entreprise (logo.png, hors dépôt),
            # sinon le logo Tunnel livré avec l'application.
            template_dir = Path(settings.EXPORT_TEMPLATE_DIR)
            data['logo_path'] = ""
            for name in ("logo.png", "logo.default.png"):
                logo_path = template_dir / name
                if logo_path.exists():
                    logo_base64 = base64.b64encode(logo_path.read_bytes()).decode('utf-8')
                    data['logo_path'] = f"data:image/png;base64,{logo_base64}"
                    break
            return template.render(**data)
        except Exception as e:
            raise RenderError(f"Erreur rendu template: {str(e)}") from e

    def generate_pdf(self, html_content: str) -> bytes:
        """Convertit HTML en PDF avec WeasyPrint"""
        try:
            pdf_bytes = HTML(string=html_content).write_pdf()
            return pdf_bytes
        except Exception as e:
            raise RenderError(f"Erreur génération PDF: {str(e)}") from e

    def _format_date(self, date_value) -> str:
        """Filtre Jinja2: formate date ISO en YYYY-MM-DD"""
        if not date_value:
            return "N/A"
        if isinstance(date_value, str):
            try:
                dt = datetime.fromisoformat(date_value.replace('Z', '+00:00'))
                return dt.strftime('%Y-%m-%d')
            except ValueError:
                return date_value
        if hasattr(date_value, 'strftime'):
            return date_value.strftime('%Y-%m-%d')
        return str(date_value)

    def _format_datetime(self, value) -> str:
        """Filtre Jinja2 : date et heure à la française (JJ/MM/AAAA HH:MM)."""
        if isinstance(value, str):
            try:
                value = datetime.fromisoformat(value.replace('Z', '+00:00'))
            except ValueError:
                return value
        if hasattr(value, 'strftime'):
            return value.strftime('%d/%m/%Y %H:%M')
        return ''

    def _format_priority(self, priority: str) -> str:
        """Filtre Jinja2: traduit codes priorité"""
        mapping = {
            'urgent': 'Urgent',
            'important': 'Important',
            'normal': 'Normal',
            'faible': 'Faible',
        }
        return mapping.get(priority, priority) if priority else "N/A"
