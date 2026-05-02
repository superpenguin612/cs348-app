import type { ReportStats } from "@/lib/types";

type Props = { stats: ReportStats };

const statusConfig = [
  { key: "WANT_TO_WATCH", label: "Want to Watch", color: "from-amber-500 to-orange-500", glow: "shadow-amber-500/20", dot: "bg-amber-400", textColor: "text-amber-400" },
  { key: "WATCHING",      label: "Watching",       color: "from-blue-500 to-cyan-500",   glow: "shadow-blue-500/20",  dot: "bg-blue-400",  textColor: "text-blue-400"  },
  { key: "WATCHED",       label: "Watched",        color: "from-emerald-500 to-teal-500", glow: "shadow-emerald-500/20", dot: "bg-emerald-400", textColor: "text-emerald-400" },
];

export default function StatsCard({ stats }: Props) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {/* Total */}
      <div className="relative bg-white/[0.04] rounded-2xl p-5 border border-white/[0.07] overflow-hidden group hover:border-white/15 transition-colors">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 to-purple-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="text-4xl font-bold text-white tabular-nums">{stats.totalEntries}</div>
        <div className="text-gray-500 text-xs mt-1.5 font-medium uppercase tracking-widest">Total</div>
      </div>

      {/* Status counts */}
      {statusConfig.map(({ key, label, color, glow, dot, textColor }) => (
        <div key={key} className={`relative bg-white/[0.04] rounded-2xl p-5 border border-white/[0.07] overflow-hidden group hover:border-white/15 transition-colors shadow-lg ${glow}`}>
          <div className={`absolute top-0 right-0 w-20 h-20 rounded-full bg-gradient-to-br ${color} opacity-10 blur-2xl translate-x-4 -translate-y-4`} />
          <div className={`text-4xl font-bold tabular-nums ${textColor}`}>
            {stats.countByStatus[key] ?? 0}
          </div>
          <div className="flex items-center gap-1.5 mt-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
            <span className="text-gray-500 text-xs font-medium uppercase tracking-widest">{label}</span>
          </div>
        </div>
      ))}

      {/* Average rating */}
      <div className="relative bg-white/[0.04] rounded-2xl p-5 border border-white/[0.07] overflow-hidden group hover:border-white/15 transition-colors shadow-lg shadow-yellow-500/10">
        <div className="absolute top-0 right-0 w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 opacity-10 blur-2xl translate-x-4 -translate-y-4" />
        <div className="flex items-end gap-1">
          <span className="text-4xl font-bold text-yellow-400 tabular-nums">
            {stats.averageRating ?? "—"}
          </span>
          {stats.averageRating && <span className="text-gray-600 text-sm mb-1">/10</span>}
        </div>
        <div className="flex items-center gap-1.5 mt-1.5">
          <svg className="w-3 h-3 text-yellow-400 fill-yellow-400" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
          <span className="text-gray-500 text-xs font-medium uppercase tracking-widest">Avg Rating</span>
        </div>
      </div>
    </div>
  );
}
