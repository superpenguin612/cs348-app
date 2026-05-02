"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import type { TMDBSearchResult } from "@/lib/types";

type Props = {
  onClose: () => void;
  onAdded: () => void;
};

type WatchlistForm = {
  status: "WANT_TO_WATCH" | "WATCHING" | "WATCHED";
  rating: string;
  notes: string;
  startDate: string;
  endDate: string;
  currentSeason: string;
  currentEpisode: string;
};

const inputCls = "w-full bg-white/5 text-white rounded-xl px-3 py-2.5 text-sm border border-white/10 focus:outline-none focus:border-indigo-500/50 transition-colors placeholder-gray-600";
const labelCls = "block text-xs text-gray-500 mb-2 font-medium uppercase tracking-widest";

export default function AddToWatchlistModal({ onClose, onAdded }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TMDBSearchResult[]>([]);
  const [selected, setSelected] = useState<TMDBSearchResult | null>(null);
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [form, setForm] = useState<WatchlistForm>({
    status: "WANT_TO_WATCH",
    rating: "",
    notes: "",
    startDate: "",
    endDate: "",
    currentSeason: "",
    currentEpisode: "",
  });

  useEffect(() => {
    if (!query.trim() || selected) {
      setResults([]);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/shows/search?q=${encodeURIComponent(query)}`);
        if (res.ok) setResults(await res.json());
      } finally {
        setSearching(false);
      }
    }, 400);
  }, [query, selected]);

  const handleSubmit = async () => {
    if (!selected) return;
    setSaving(true);
    setError("");
    try {
      const showRes = await fetch("/api/shows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tmdbId: selected.tmdbId,
          title: selected.title,
          type: selected.type,
          year: selected.year,
          description: selected.overview,
          posterUrl: selected.posterUrl,
        }),
      });
      if (!showRes.ok) throw new Error("Failed to save show");
      const show = await showRes.json();

      const wlRes = await fetch("/api/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          showId: show.id,
          status: form.status,
          rating: form.rating ? parseFloat(form.rating) : null,
          notes: form.notes || null,
          startDate: form.startDate || null,
          endDate: form.endDate || null,
          currentSeason: form.currentSeason ? parseInt(form.currentSeason) : null,
          currentEpisode: form.currentEpisode ? parseInt(form.currentEpisode) : null,
        }),
      });
      if (!wlRes.ok) {
        const err = await wlRes.json();
        throw new Error(err.error ?? "Failed to add to watchlist");
      }
      onAdded();
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-[#0f0f1a] rounded-2xl shadow-2xl w-full max-w-lg border border-white/[0.08] max-h-[90vh] overflow-y-auto animate-fade-up">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <h2 className="text-white font-semibold">Add to Watchlist</h2>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Search / Selected */}
          {!selected ? (
            <div>
              <label className={labelCls}>Search TMDB</label>
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0016.803 15.803z" />
                </svg>
                <input
                  autoFocus
                  type="text"
                  placeholder="Search for a show or movie..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full bg-white/5 text-white rounded-xl pl-9 pr-3 py-2.5 text-sm border border-white/10 focus:outline-none focus:border-indigo-500/50 transition-colors placeholder-gray-600"
                />
                {searching && (
                  <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                )}
              </div>
              {results.length > 0 && (
                <div className="mt-2 rounded-xl border border-white/[0.07] overflow-hidden divide-y divide-white/[0.04] max-h-60 overflow-y-auto">
                  {results.map((r) => (
                    <button
                      key={r.tmdbId}
                      onClick={() => {
                        setSelected(r);
                        setQuery(r.title);
                        setResults([]);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-white/[0.04] transition-colors text-left"
                    >
                      {r.posterUrl ? (
                        <Image src={r.posterUrl} alt={r.title} width={28} height={42} className="rounded-md flex-shrink-0 object-cover" />
                      ) : (
                        <div className="w-7 h-[42px] rounded-md bg-white/5 flex-shrink-0" />
                      )}
                      <div>
                        <div className="text-white text-sm font-medium">{r.title}</div>
                        <div className="text-gray-500 text-xs mt-0.5">
                          <span className="text-indigo-400">{r.type === "MOVIE" ? "Movie" : "TV"}</span> · {r.year ?? "Unknown year"}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3 bg-white/[0.04] rounded-xl p-3 border border-white/[0.07]">
              {selected.posterUrl ? (
                <Image src={selected.posterUrl} alt={selected.title} width={44} height={66} className="rounded-lg object-cover flex-shrink-0 shadow-md" />
              ) : (
                <div className="w-11 h-[66px] rounded-lg bg-white/5 flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="text-white font-semibold truncate">{selected.title}</div>
                <div className="text-gray-500 text-xs mt-0.5">
                  <span className="text-indigo-400">{selected.type === "MOVIE" ? "Movie" : "TV"}</span> · {selected.year}
                </div>
              </div>
              <button
                onClick={() => { setSelected(null); setQuery(""); }}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors flex-shrink-0"
              >
                Change
              </button>
            </div>
          )}

          {/* Status */}
          <div>
            <label className={labelCls}>Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as WatchlistForm["status"] })}
              className={inputCls + " appearance-none cursor-pointer"}
            >
              <option value="WANT_TO_WATCH" className="bg-[#0f0f1a]">Want to Watch</option>
              <option value="WATCHING" className="bg-[#0f0f1a]">Watching</option>
              <option value="WATCHED" className="bg-[#0f0f1a]">Watched</option>
            </select>
          </div>

          {/* Rating */}
          {(form.status === "WATCHING" || form.status === "WATCHED") && (
            <div>
              <label className={labelCls}>Rating (0–10)</label>
              <input
                type="number" min="0" max="10" step="0.5" placeholder="e.g. 8.5"
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: e.target.value })}
                className={inputCls}
              />
            </div>
          )}

          {/* Progress */}
          {form.status === "WATCHING" && selected?.type === "TV" && (
            <div className="flex gap-3">
              <div className="flex-1">
                <label className={labelCls}>Season</label>
                <input type="number" min="1" placeholder="1" value={form.currentSeason}
                  onChange={(e) => setForm({ ...form, currentSeason: e.target.value })}
                  className={inputCls} />
              </div>
              <div className="flex-1">
                <label className={labelCls}>Episode</label>
                <input type="number" min="1" placeholder="1" value={form.currentEpisode}
                  onChange={(e) => setForm({ ...form, currentEpisode: e.target.value })}
                  className={inputCls} />
              </div>
            </div>
          )}

          {/* Dates */}
          {(form.status === "WATCHING" || form.status === "WATCHED") && (
            <div className="flex gap-3">
              <div className="flex-1">
                <label className={labelCls}>Start Date</label>
                <input type="date" value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className={inputCls} />
              </div>
              {form.status === "WATCHED" && (
                <div className="flex-1">
                  <label className={labelCls}>End Date</label>
                  <input type="date" value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className={inputCls} />
                </div>
              )}
            </div>
          )}

          {/* Notes */}
          <div>
            <label className={labelCls}>Notes</label>
            <textarea
              rows={2} placeholder="Optional notes..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className={inputCls + " resize-none"}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M12 3a9 9 0 100 18A9 9 0 0012 3z" />
              </svg>
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-5 py-4 border-t border-white/[0.06]">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-400 hover:text-white rounded-xl hover:bg-white/5 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!selected || saving}
            className="px-5 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-indigo-500/25"
          >
            {saving ? (
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Adding...
              </span>
            ) : "Add to Watchlist"}
          </button>
        </div>
      </div>
    </div>
  );
}
