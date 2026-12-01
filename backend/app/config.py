import os
from dataclasses import dataclass, field
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR.parent / ".env")


def _split(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


@dataclass(frozen=True)
class Settings:
    github_username: str = os.getenv("GITHUB_USERNAME", "victorgeroto")
    github_token: str | None = os.getenv("GITHUB_TOKEN") or None
    github_cache_ttl: int = int(os.getenv("GITHUB_CACHE_TTL", "900"))
    cors_origins: list[str] = field(
        default_factory=lambda: _split(
            os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
        )
    )
    data_file: Path = BASE_DIR / "data" / "portfolio.json"
    # Build do React (npm run build) servido pelo FastAPI em produção
    frontend_dist: Path = BASE_DIR.parent.parent / "frontend" / "dist"


settings = Settings()
