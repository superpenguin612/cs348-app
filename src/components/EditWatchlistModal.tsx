"use client";

import { useState } from "react";
import Image from "next/image";
import type { WatchlistEntry } from "@/lib/types";

type Props = {
  entry: WatchlistEntry;
  onClose: () => void;
  onUpdated: () => void;
};

const inputCls = "w-full bg-white/5 text-white rounded-xl px-3 py-2.5 text-sm border border-white/10 focus:outline-none focus:border-indigo-500/50 transition-colors placeholder-gray-600";
const labelCls = "block text-xs text-gray-500 mb-2 font-medium uppercase tracking-widest";

export default function EditWatchlistModal({ entry, onClose, onUpdated }: Props) {
  const [status, setStatus] = useState(entry.status);
  const [rating, setRating] = useState(entry.rating !== null ? String(entry.rating) : "");
  const [notes, setNotes] = useState(entry.notes ?? "");
  const [startDate, setStartDate] = useState(entry.startDate ? entry.startDate.split("T")[0] : "");
  const [endDate, setEndDate] = useState(entry.endDate ? entry.endDate.split("T")[0] : "");
  const [currentSeason, setCurrentSeason] = useState(entry.currentSeason !== null ? String(entry.currentSeason) : "");
  const [currentEpisode, setCurrentEpisode] = useState(entry.currentEpisode !== null ? String(entry.currentEpisode) : "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/watchlist/${entry.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          rating: rating ? parseFloat(rating) : null,
          notes: notes || null,
          startDate: startDate || null,
          endDate: endDate || null,
          currentSeason: currentSeason ? parseInt(currentSeason) : null,
          currentEpisode: currentEpisode ? parseInt(currentEpisode) : null,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed to update");
      }
      onUpdated();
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
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
              </svg>
            </div>
            <h2 className="text-white font-semibold">Edit Entry</h2>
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
          {/* Show info */}
          <div className="flex items-center gap-3 bg-white/[0.04] rounded-xl p-3 border border-white/[0.07]">
            {entry.show.posterUrl ? (
              <Image
                src={entry.show.posterUrl}
                alt={entry.show.title}
                width={44}
                height={66}
                className="rounded-lg object-cover flex-shrink-0 shadow-md"
              />
            ) : (
              <div className="w-11 h-[66px] rounded-lg bg-white/5 flex-shrink-0" />
            )}
            <div>
              <div className="text-white font-semibold">{entry.show.title}</div>
              <div className="text-gray-500 text-xs mt-0.5">
                <span className="text-indigo-400">{entry.show.type === "MOVIE" ? "Movie" : "TV"}</span> · {entry.show.year}
              </div>
            </div>
          </div>

          {/* Status */}
          <div>
            <label className={labelCls}>Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as typeof status)}
              className={inputCls + " appearance-none cursor-pointer"}
            >
              <option value="WANT_TO_WATCH" className="bg-[#0f0f1a]">Want to Watch</option>
              <option value="WATCHING" className="bg-[#0f0f1a]">Watching</option>
              <option value="WATCHED" className="bg-[#0f0f1a]">Watched</option>
            </select>
          </div>

          {/* Rating */}
          {(status === "WATCHING" || status === "WATCHED") && (
            <div>
              <label className={labelCls}>Rating (0–10)</label>
              <input
                type="number" min="0" max="10" step="0.5" placeholder="e.g. 8.5"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className={inputCls}
              />
            </div>
          )}

          {/* Progress */}
          {status === "WATCHING" && entry.show.type === "TV" && (
            <div className="flex gap-3">
              <div className="flex-1">
                <label className={labelCls}>Season</label>
                <input type="number" min="1" value={currentSeason}
                  onChange={(e) => setCurrentSeason(e.target.value)}
                  className={inputCls} />
              </div>
              <div className="flex-1">
                <label className={labelCls}>Episode</label>
                <input type="number" min="1" value={currentEpisode}
                  onChange={(e) => setCurrentEpisode(e.target.value)}
                  className={inputCls} />
              </div>
            </div>
          )}

          {/* Dates */}
          {(status === "WATCHING" || status === "WATCHED") && (
            <div className="flex gap-3">
              <div className="flex-1">
                <label className={labelCls}>Start Date</label>
                <input type="date" value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className={inputCls} />
              </div>
              {status === "WATCHED" && (
                <div className="flex-1">
                  <label className={labelCls}>End Date</label>
                  <input type="date" value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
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
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
            disabled={saving}
            className="px-5 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-indigo-500/25"
          >
            {saving ? (
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Saving...
              </span>
            ) : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
