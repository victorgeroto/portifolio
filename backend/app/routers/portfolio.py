from typing import Literal

from fastapi import APIRouter

from app.services.content import load_portfolio, localize

router = APIRouter(prefix="/api", tags=["portfolio"])


@router.get("/portfolio")
def portfolio(lang: Literal["pt", "en"] | None = None):
    """Conteúdo do portfólio. Sem `lang` retorna os dois idiomas."""
    data = load_portfolio()
    return localize(data, lang) if lang else data
