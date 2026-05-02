"use client";

import Image from "next/image";
import type { WatchlistEntry } from "@/lib/types";

type Props = {
  entries: WatchlistEntry[];
  onEdit: (entry: WatchlistEntry) => void;
  onDelete: (id: number) => void;
};

const STATUS_LABELS: Record<string, string> = {
  WANT_TO_WATCH: "Want to Watch",
  WATCHING: "Watching",
  WATCHED: "Watched",
};

const STATUS_CONFIG: Record<string, { pill: string; dot: string }> = {
  WANT_TO_WATCH: { pill: "bg-amber-500/15 text-amber-300 border border-amber-500/20", dot: "bg-amber-400" },
  WATCHING:      { pill: "bg-blue-500/15 text-blue-300 border border-blue-500/20",    dot: "bg-blue-400"  },
  WATCHED:       { pill: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/20", dot: "bg-emerald-400" },
};

export default function WatchlistTable({ entries, onEdit, onDelete }: Props) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-16 h-16 rounded-2xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
          </svg>
        </div>
        <p className="text-white font-medium mb-1">Nothing here yet</p>
        <p className="text-gray-500 text-sm">Add a show or movie to get started</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/[0.07] overflow-hidden">
      <table className="w-full text-sm text-left">
        <thead>
          <tr className="border-b border-white/[0.06] bg-white/[0.02]">
            {["Show", "Type", "Genres", "Status", "Rating", "Progress", "Notes", ""].map((h) => (
              <th key={h} className="px-4 py-3 text-xs text-gray-500 font-medium uppercase tracking-widest whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, i) => (
            <tr
              key={entry.id}
              className={`group transition-colors hover:bg-white/[0.025] ${
                i !== entries.length - 1 ? "border-b border-white/[0.04]" : ""
              }`}
            >
              {/* Show */}
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  {entry.show.posterUrl ? (
                    <Image
                      src={entry.show.posterUrl}
                      alt={entry.show.title}
                      width={32}
                      height={48}
                      className="rounded-md object-cover flex-shrink-0 shadow-md"
                    />
                  ) : (
                    <div className="w-8 h-12 rounded-md bg-white/5 border border-white/10 flex-shrink-0" />
                  )}
                  <div>
                    <div className="text-white font-medium leading-tight">{entry.show.title}</div>
                    <div className="text-gray-600 text-xs mt-0.5">{entry.show.year}</div>
                  </div>
                </div>
              </td>

              {/* Type */}
              <td className="px-4 py-3">
                <span className="text-xs text-gray-500 font-medium">{entry.show.type === "MOVIE" ? "Movie" : "TV"}</span>
              </td>

              {/* Genres */}
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-1">
                  {entry.show.genres.slice(0, 3).map(({ genre }) => (
                    <span
                      key={genre.id}
                      className="px-2 py-0.5 bg-white/5 text-gray-400 rounded-full text-xs border border-white/5"
                    >
                      {genre.name}
                    </span>
                  ))}
                  {entry.show.genres.length > 3 && (
                    <span className="px-2 py-0.5 text-gray-600 text-xs">+{entry.show.genres.length - 3}</span>
                  )}
                </div>
              </td>

              {/* Status */}
              <td className="px-4 py-3">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${STATUS_CONFIG[entry.status].pill}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${STATUS_CONFIG[entry.status].dot}`} />
                  {STATUS_LABELS[entry.status]}
                </span>
              </td>

              {/* Rating */}
              <td className="px-4 py-3">
                {entry.rating !== null ? (
                  <div className="flex items-center gap-1">
                    <svg className="w-3 h-3 text-yellow-400 fill-yellow-400 flex-shrink-0" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                    <span className="text-yellow-400 font-medium tabular-nums">{entry.rating}</span>
                  </div>
                ) : (
                  <span className="text-gray-700">—</span>
                )}
              </td>

              {/* Progress */}
              <td className="px-4 py-3">
                {entry.show.type === "TV" && entry.currentSeason ? (
                  <span className="text-gray-400 text-xs font-mono bg-white/5 px-2 py-0.5 rounded">
                    S{entry.currentSeason}E{entry.currentEpisode ?? "?"}
                  </span>
                ) : (
                  <span className="text-gray-700">—</span>
                )}
              </td>

              {/* Notes */}
              <td className="px-4 py-3 max-w-[160px]">
                <span className="text-gray-500 text-xs truncate block">{entry.notes ?? "—"}</span>
              </td>

              {/* Actions */}
              <td className="px-4 py-3">
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => onEdit(entry)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all"
                    title="Edit"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
                    </svg>
                  </button>
                  <button
                    onClick={() => onDelete(entry.id)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                    title="Delete"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
