"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import FilterPanel from "@/components/FilterPanel";
import WatchlistTable from "@/components/WatchlistTable";
import StatsCard from "@/components/StatsCard";
import AddToWatchlistModal from "@/components/AddToWatchlistModal";
import EditWatchlistModal from "@/components/EditWatchlistModal";
import type { WatchlistFilters, WatchlistEntry, GenreItem, ReportStats } from "@/lib/types";

export default function WatchlistPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [entries, setEntries] = useState<WatchlistEntry[]>([]);
  const [stats, setStats] = useState<ReportStats | null>(null);
  const [genres, setGenres] = useState<GenreItem[]>([]);
  const [filters, setFilters] = useState<WatchlistFilters>({});
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editEntry, setEditEntry] = useState<WatchlistEntry | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const fetchGenres = useCallback(() => {
    fetch("/api/genres")
      .then((r) => r.json())
      .then(setGenres)
      .catch(console.error);
  }, []);

  useEffect(() => {
    fetchGenres();
  }, [fetchGenres]);

  const fetchWatchlist = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.status) params.set("status", filters.status);
    if (filters.genreIds?.length) params.set("genreIds", filters.genreIds.join(","));
    if (filters.ratingMin !== undefined) params.set("ratingMin", String(filters.ratingMin));
    if (filters.ratingMax !== undefined) params.set("ratingMax", String(filters.ratingMax));
    if (filters.yearMin !== undefined) params.set("yearMin", String(filters.yearMin));
    if (filters.yearMax !== undefined) params.set("yearMax", String(filters.yearMax));
    if (filters.type) params.set("type", filters.type);

    try {
      const [wlRes, reportRes] = await Promise.all([
        fetch(`/api/watchlist?${params}`),
        fetch(`/api/report?${params}`),
      ]);
      if (wlRes.ok) setEntries(await wlRes.json());
      if (reportRes.ok) {
        const data = await reportRes.json();
        setStats(data.stats);
      }
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    if (status === "authenticated") fetchWatchlist();
  }, [status, fetchWatchlist]);

  const handleDelete = async (id: number) => {
    if (!confirm("Remove this entry from your watchlist?")) return;
    await fetch(`/api/watchlist/${id}`, { method: "DELETE" });
    await Promise.all([fetchWatchlist(), fetchGenres()]);
  };

  if (status === "loading" || (status === "authenticated" && loading && entries.length === 0 && !stats)) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex items-center gap-3 text-gray-500">
          <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          <span className="text-sm">Loading your watchlist...</span>
        </div>
      </div>
    );
  }
  if (!session) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">My Watchlist</h1>
          <p className="text-gray-500 text-sm mt-1">
            {loading ? "Loading..." : `${entries.length} ${entries.length === 1 ? "entry" : "entries"}`}
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-500/25"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add to Watchlist
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar filters */}
        <div className="w-full lg:w-60 flex-shrink-0">
          <FilterPanel filters={filters} genres={genres} onChange={setFilters} />
        </div>

        {/* Main content */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Stats */}
          {stats && <StatsCard stats={stats} />}

          {loading ? (
            <div className="flex items-center justify-center py-16 text-gray-600 text-sm">
              <svg className="w-4 h-4 animate-spin mr-2" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Loading...
            </div>
          ) : (
            <WatchlistTable entries={entries} onEdit={setEditEntry} onDelete={handleDelete} />
          )}
        </div>
      </div>

      {showAddModal && (
        <AddToWatchlistModal onClose={() => setShowAddModal(false)} onAdded={() => { fetchWatchlist(); fetchGenres(); }} />
      )}
      {editEntry && (
        <EditWatchlistModal entry={editEntry} onClose={() => setEditEntry(null)} onUpdated={fetchWatchlist} />
      )}
    </div>
  );
}
