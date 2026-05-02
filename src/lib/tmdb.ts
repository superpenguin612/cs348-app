import type { TMDBSearchResult } from "./types";

const TMDB_BASE = "https://api.themoviedb.org/3";
const POSTER_BASE = "https://image.tmdb.org/t/p/w300";

function authHeaders(): HeadersInit {
  const key = process.env.TMDB_API_KEY;
  if (!key) throw new Error("TMDB_API_KEY is not set");
  return { Authorization: `Bearer ${key}` };
}

type TMDBMultiResult = {
  id: number;
  media_type: string;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  overview?: string;
  genre_ids?: number[];
};

type TMDBGenre = { id: number; name: string };

type TMDBDetailResult = {
  id: number;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  overview?: string;
  genres?: TMDBGenre[];
  number_of_seasons?: number;
  number_of_episodes?: number;
  seasons?: { season_number: number; episode_count: number; air_date?: string }[];
};

// Genre map is cached per process (server-side only)
let genreCache: Record<number, string> | null = null;

async function getGenreMap(): Promise<Record<number, string>> {
  if (genreCache) return genreCache;
  const headers = authHeaders();
  const [moviesRes, tvRes] = await Promise.all([
    fetch(`${TMDB_BASE}/genre/movie/list?language=en-US`, { headers }),
    fetch(`${TMDB_BASE}/genre/tv/list?language=en-US`, { headers }),
  ]);
  const [moviesData, tvData] = await Promise.all([moviesRes.json(), tvRes.json()]);
  const map: Record<number, string> = {};
  for (const g of [...(moviesData.genres ?? []), ...(tvData.genres ?? [])]) {
    map[g.id] = g.name;
  }
  genreCache = map;
  return map;
}

export async function searchTMDB(query: string): Promise<TMDBSearchResult[]> {
  const url = `${TMDB_BASE}/search/multi?query=${encodeURIComponent(query)}&include_adult=false&language=en-US&page=1`;
  const res = await fetch(url, { headers: authHeaders(), next: { revalidate: 60 } });
  if (!res.ok) throw new Error("TMDB search failed");
  const data = await res.json();
  const genreMap = await getGenreMap();

  return (data.results as TMDBMultiResult[])
    .filter((r) => r.media_type === "movie" || r.media_type === "tv")
    .slice(0, 10)
    .map((r) => ({
      tmdbId: r.id,
      title: r.title ?? r.name ?? "Unknown",
      type: (r.media_type === "movie" ? "MOVIE" : "TV") as "TV" | "MOVIE",
      year: parseYear(r.release_date ?? r.first_air_date),
      posterUrl: r.poster_path ? `${POSTER_BASE}${r.poster_path}` : null,
      overview: r.overview ?? null,
      genres: (r.genre_ids ?? []).map((id) => genreMap[id]).filter(Boolean),
    }));
}

export async function getTMDBDetails(
  tmdbId: number,
  type: "TV" | "MOVIE"
): Promise<TMDBDetailResult & { parsedGenres: string[]; parsedSeasons?: { seasonNumber: number; episodeCount: number; releaseYear?: number }[] }> {
  const endpoint = type === "MOVIE" ? "movie" : "tv";
  const url = `${TMDB_BASE}/${endpoint}/${tmdbId}?language=en-US`;
  const res = await fetch(url, { headers: authHeaders(), next: { revalidate: 3600 } });
  if (!res.ok) throw new Error("TMDB details fetch failed");
  const data: TMDBDetailResult = await res.json();

  const parsedGenres = (data.genres ?? []).map((g) => g.name);
  const parsedSeasons =
    type === "TV"
      ? (data.seasons ?? [])
          .filter((s) => s.season_number > 0)
          .map((s) => ({
            seasonNumber: s.season_number,
            episodeCount: s.episode_count,
            releaseYear: parseYear(s.air_date) ?? undefined,
          }))
      : undefined;

  return { ...data, parsedGenres, parsedSeasons };
}

function parseYear(dateStr?: string): number | null {
  if (!dateStr) return null;
  const y = parseInt(dateStr.split("-")[0], 10);
  return isNaN(y) ? null : y;
}
