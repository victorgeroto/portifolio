from fastapi import APIRouter, HTTPException, Query

from app.services import github

router = APIRouter(prefix="/api/github", tags=["github"])


@router.get("/profile")
async def profile():
    try:
        return await github.get_profile()
    except github.GitHubError as exc:
        raise HTTPException(status_code=502, detail="GitHub indisponível") from exc


@router.get("/repos")
async def repos(limit: int = Query(6, ge=1, le=30)):
    try:
        return await github.get_repos(limit)
    except github.GitHubError as exc:
        raise HTTPException(status_code=502, detail="GitHub indisponível") from exc
