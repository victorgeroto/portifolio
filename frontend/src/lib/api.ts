import fallback from "@content/portfolio.json";
import type { Portfolio, Repo } from "./types";

export const localPortfolio = fallback as Portfolio;

async function getJSON<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (!res.ok || !res.headers.get("content-type")?.includes("json")) {
    throw new Error(`${res.status} ${url}`);
  }
  return res.json() as Promise<T>;
}

/** Conteúdo vindo do backend Python; se ele não estiver no ar, usa o JSON embutido. */
export async function fetchPortfolio(signal?: AbortSignal): Promise<Portfolio> {
  try {
    const remote = await getJSON<Partial<Portfolio>>("/api/portfolio", signal);
    // Campos ausentes na API (ex.: backend desatualizado) caem no conteúdo local
    return { ...localPortfolio, ...remote };
  } catch {
    return localPortfolio;
  }
}

/** Repositórios via backend (com cache); sem backend, consulta o GitHub direto. */
export async function fetchRepos(user: string, limit = 6, signal?: AbortSignal): Promise<Repo[]> {
  try {
    return await getJSON<Repo[]>(`/api/github/repos?limit=${limit}`, signal);
  } catch (err) {
    if (signal?.aborted) throw err;
    type Raw = {
      name: string;
      description: string | null;
      language: string | null;
      stargazers_count: number;
      html_url: string;
      homepage: string | null;
      pushed_at: string | null;
      fork: boolean;
      archived: boolean;
    };
    const raw = await getJSON<Raw[]>(
      `https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`,
      signal,
    );
    return raw
      .filter((r) => !r.fork && !r.archived && r.name.toLowerCase() !== user.toLowerCase())
      .slice(0, limit)
      .map((r) => ({
        name: r.name,
        description: r.description,
        language: r.language,
        stars: r.stargazers_count,
        url: r.html_url,
        homepage: r.homepage || null,
        pushedAt: r.pushed_at,
      }));
  }
}

export interface GithubProfile {
  login: string;
  publicRepos: number;
  followers: number;
}

export async function fetchGithubProfile(user: string, signal?: AbortSignal): Promise<GithubProfile> {
  try {
    return await getJSON<GithubProfile>("/api/github/profile", signal);
  } catch (err) {
    if (signal?.aborted) throw err;
    const raw = await getJSON<{ login: string; public_repos: number; followers: number }>(
      `https://api.github.com/users/${user}`,
      signal,
    );
    return { login: raw.login, publicRepos: raw.public_repos, followers: raw.followers };
  }
}
