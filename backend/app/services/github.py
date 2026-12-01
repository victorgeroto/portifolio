import time
from typing import Any

import httpx

from app.config import settings

API = "https://api.github.com"
_cache: dict[str, tuple[float, Any]] = {}


class GitHubError(Exception):
    pass


def _headers() -> dict[str, str]:
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "victor-portfolio"}
    if settings.github_token:
        headers["Authorization"] = f"Bearer {settings.github_token}"
    return headers


async def _get(path: str) -> Any:
    hit = _cache.get(path)
    if hit and time.monotonic() - hit[0] < settings.github_cache_ttl:
        return hit[1]
    try:
        async with httpx.AsyncClient(base_url=API, headers=_headers(), timeout=8) as client:
            response = await client.get(path)
            response.raise_for_status()
    except httpx.HTTPError as exc:
        # Em caso de falha, devolve o último valor em cache (mesmo expirado)
        if hit:
            return hit[1]
        raise GitHubError(str(exc)) from exc
    data = response.json()
    _cache[path] = (time.monotonic(), data)
    return data


async def get_profile() -> dict[str, Any]:
    user = await _get(f"/users/{settings.github_username}")
    return {
        "login": user["login"],
        "name": user.get("name"),
        "bio": user.get("bio"),
        "avatar": user.get("avatar_url"),
        "url": user.get("html_url"),
        "publicRepos": user.get("public_repos", 0),
        "followers": user.get("followers", 0),
    }


async def get_repos(limit: int = 6) -> list[dict[str, Any]]:
    repos = await _get(f"/users/{settings.github_username}/repos?per_page=100&sort=pushed")
    visible = [
        repo
        for repo in repos
        if not repo.get("fork")
        and not repo.get("archived")
        and repo["name"].lower() != settings.github_username.lower()
    ]
    return [
        {
            "name": repo["name"],
            "description": repo.get("description"),
            "language": repo.get("language"),
            "stars": repo.get("stargazers_count", 0),
            "url": repo["html_url"],
            "homepage": repo.get("homepage") or None,
            "pushedAt": repo.get("pushed_at"),
        }
        for repo in visible[:limit]
    ]
