"use client";

import type { WatchlistFilters, GenreItem } from "@/lib/types";

type Props = {
  filters: WatchlistFilters;
  genres: GenreItem[];
  onChange: (filters: WatchlistFilters) => void;
};

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "WANT_TO_WATCH", label: "Want to Watch" },
  { value: "WATCHING", label: "Watching" },
  { value: "WATCHED", label: "Watched" },
];

export default function FilterPanel({ filters, genres, onChange }: Props) {
  const toggleGenre = (id: number) => {
    const current = filters.genreIds ?? [];
    const next = current.includes(id) ? current.filter((g) => g !== id) : [...current, id];
    onChange({ ...filters, genreIds: next.length > 0 ? next : undefined });
  };

  const activeCount = [
    filters.status,
    filters.type,
    filters.ratingMin,
    filters.ratingMax,
    filters.yearMin,
    filters.yearMax,
    ...(filters.genreIds ?? []),
  ].filter(Boolean).length;

  return (
    <div className="bg-white/[0.03] rounded-2xl border border-white/[0.07] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
          </svg>
          <span className="text-white text-sm font-semibold">Filters</span>
          {activeCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-indigo-500 text-white text-xs flex items-center justify-center font-bold">
              {activeCount}
            </span>
          )}
        </div>
        {activeCount > 0 && (
          <button
            onClick={() => onChange({})}
            className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="p-4 space-y-5">
        {/* Status */}
        <div>
          <label className="block text-xs text-gray-500 mb-2 font-medium uppercase tracking-widest">Status</label>
          <select
            value={filters.status ?? ""}
            onChange={(e) => onChange({ ...filters, status: (e.target.value || undefined) as WatchlistFilters["status"] })}
            className="w-full bg-white/5 text-white rounded-xl px-3 py-2.5 text-sm border border-white/10 focus:outline-none focus:border-indigo-500/50 transition-colors appearance-none cursor-pointer"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value} className="bg-[#1a1a2e]">{o.label}</option>
            ))}
          </select>
        </div>

        {/* Type */}
        <div>
          <label className="block text-xs text-gray-500 mb-2 font-medium uppercase tracking-widest">Type</label>
          <div className="grid grid-cols-3 gap-1.5">
            {[{ value: "", label: "All" }, { value: "TV", label: "TV" }, { value: "MOVIE", label: "Movie" }].map(({ value, label }) => (
              <button
                key={value}
                onClick={() => onChange({ ...filters, type: (value || undefined) as WatchlistFilters["type"] })}
                className={`py-2 text-xs rounded-lg font-medium transition-all duration-200 ${
                  (filters.type ?? "") === value
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/25"
                    : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Rating */}
        <div>
          <label className="block text-xs text-gray-500 mb-2 font-medium uppercase tracking-widest">Rating</label>
          <div className="flex items-center gap-2">
            <input
              type="number" min="0" max="10" step="0.5" placeholder="Min"
              value={filters.ratingMin ?? ""}
              onChange={(e) => onChange({ ...filters, ratingMin: e.target.value ? parseFloat(e.target.value) : undefined })}
              className="w-full bg-white/5 text-white rounded-xl px-3 py-2.5 text-sm border border-white/10 focus:outline-none focus:border-indigo-500/50 transition-colors font-sans placeholder-gray-600"
            />
            <span className="text-gray-600 text-xs flex-shrink-0">to</span>
            <input
              type="number" min="0" max="10" step="0.5" placeholder="Max"
              value={filters.ratingMax ?? ""}
              onChange={(e) => onChange({ ...filters, ratingMax: e.target.value ? parseFloat(e.target.value) : undefined })}
              className="w-full bg-white/5 text-white rounded-xl px-3 py-2.5 text-sm border border-white/10 focus:outline-none focus:border-indigo-500/50 transition-colors font-sans placeholder-gray-600"
            />
          </div>
        </div>

        {/* Year */}
        <div>
          <label className="block text-xs text-gray-500 mb-2 font-medium uppercase tracking-widest">Year</label>
          <div className="flex items-center gap-2">
            <input
              type="number" placeholder="From"
              value={filters.yearMin ?? ""}
              onChange={(e) => onChange({ ...filters, yearMin: e.target.value ? parseInt(e.target.value) : undefined })}
              className="w-full bg-white/5 text-white rounded-xl px-3 py-2.5 text-sm border border-white/10 focus:outline-none focus:border-indigo-500/50 transition-colors font-sans placeholder-gray-600"
            />
            <span className="text-gray-600 text-xs flex-shrink-0">to</span>
            <input
              type="number" placeholder="To"
              value={filters.yearMax ?? ""}
              onChange={(e) => onChange({ ...filters, yearMax: e.target.value ? parseInt(e.target.value) : undefined })}
              className="w-full bg-white/5 text-white rounded-xl px-3 py-2.5 text-sm border border-white/10 focus:outline-none focus:border-indigo-500/50 transition-colors font-sans placeholder-gray-600"
            />
          </div>
        </div>

        {/* Genres */}
        {genres.length > 0 && (
          <div>
            <label className="block text-xs text-gray-500 mb-2 font-medium uppercase tracking-widest">Genres</label>
            <div className="flex flex-wrap gap-1.5">
              {genres.map((g) => {
                const active = (filters.genreIds ?? []).includes(g.id);
                return (
                  <button
                    key={g.id}
                    onClick={() => toggleGenre(g.id)}
                    className={`px-2.5 py-1 text-xs rounded-full font-medium transition-all duration-200 ${
                      active
                        ? "bg-indigo-600 text-white shadow-sm shadow-indigo-500/30"
                        : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5"
                    }`}
                  >
                    {g.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
