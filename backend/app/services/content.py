import json
from typing import Any

from app.config import settings

LANGS = ("pt", "en")

_cache: dict[str, Any] = {"mtime": None, "data": None}


def load_portfolio() -> dict[str, Any]:
    """Lê o JSON de conteúdo, relendo o arquivo sempre que ele for alterado."""
    mtime = settings.data_file.stat().st_mtime
    if _cache["mtime"] != mtime:
        with settings.data_file.open(encoding="utf-8") as fp:
            _cache["data"] = json.load(fp)
        _cache["mtime"] = mtime
    return _cache["data"]


def _is_localized(value: Any) -> bool:
    return isinstance(value, dict) and value.keys() == set(LANGS)


def localize(value: Any, lang: str) -> Any:
    """Colapsa campos {"pt": ..., "en": ...} para o idioma pedido."""
    if _is_localized(value):
        return value[lang]
    if isinstance(value, dict):
        return {key: localize(item, lang) for key, item in value.items()}
    if isinstance(value, list):
        return [localize(item, lang) for item in value]
    return value
