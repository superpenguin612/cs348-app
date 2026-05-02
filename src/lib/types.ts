import type { Session } from "next-auth";

// Extend the NextAuth Session type to include user.id
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
    };
  }
}

export type WatchlistFilters = {
  status?: "WANT_TO_WATCH" | "WATCHING" | "WATCHED";
  genreIds?: number[];
  ratingMin?: number;
  ratingMax?: number;
  yearMin?: number;
  yearMax?: number;
  type?: "TV" | "MOVIE";
};

export type GenreItem = {
  id: number;
  name: string;
};

export type ShowItem = {
  id: number;
  title: string;
  type: "TV" | "MOVIE";
  year: number;
  posterUrl: string | null;
  tmdbId: number | null;
  genres: { genre: GenreItem }[];
};

export type WatchlistEntry = {
  id: number;
  showId: number;
  status: "WANT_TO_WATCH" | "WATCHING" | "WATCHED";
  rating: number | null;
  notes: string | null;
  startDate: string | null;
  endDate: string | null;
  currentSeason: number | null;
  currentEpisode: number | null;
  show: ShowItem;
};

export type ReportStats = {
  totalEntries: number;
  countByStatus: Record<string, number>;
  averageRating: number | null;
};

export type TMDBSearchResult = {
  tmdbId: number;
  title: string;
  type: "TV" | "MOVIE";
  year: number | null;
  posterUrl: string | null;
  overview: string | null;
  genres: string[];
};

export type AuthSession = Session;
