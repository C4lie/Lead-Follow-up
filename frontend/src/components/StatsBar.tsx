import type { LeadStats } from "../types/lead";

export type StatFilterTarget = "All" | "New" | "Contacted" | "Won" | "Lost" | "Overdue";

interface StatsBarProps {
  stats: LeadStats;
  loading: boolean;
  activeFilter: StatFilterTarget;
  onSelectFilter: (target: StatFilterTarget) => void;
}

const STAT_CARDS: Array<{
  key: keyof LeadStats;
  filterTarget: StatFilterTarget;
  label: string;
  hint: string;
  dotClass: string;
}> = [
  {
    key: "total",
    filterTarget: "All",
    label: "Total Leads",
    hint: "All records",
    dotClass: "bg-zinc-900",
  },
  {
    key: "new",
    filterTarget: "New",
    label: "New",
    hint: "Awaiting outreach",
    dotClass: "bg-sky-400",
  },
  {
    key: "contacted",
    filterTarget: "Contacted",
    label: "Contacted",
    hint: "In conversation",
    dotClass: "bg-yellow-400",
  },
  {
    key: "won",
    filterTarget: "Won",
    label: "Won",
    hint: "Closed deals",
    dotClass: "bg-emerald-400",
  },
  {
    key: "lost",
    filterTarget: "Lost",
    label: "Lost",
    hint: "Archived / closed",
    dotClass: "bg-rose-400",
  },
  {
    key: "overdue",
    filterTarget: "Overdue",
    label: "Overdue",
    hint: "Needs follow-up",
    dotClass: "bg-red-600",
  },
];

export function StatsBar({
  stats,
  loading,
  activeFilter,
  onSelectFilter,
}: StatsBarProps) {
  const total = Math.max(stats.total, 0);
  const wonRate = total > 0 ? Math.round((stats.won / total) * 100) : 0;

  return (
    <section aria-label="Lead summary statistics" className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {STAT_CARDS.map(({ key, filterTarget, label, hint, dotClass }) => {
          const isActive = activeFilter === filterTarget;
          const isOverdueAlert = key === "overdue" && stats.overdue > 0;

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectFilter(filterTarget)}
              aria-pressed={isActive}
              className={`group flex flex-col justify-between rounded-xl border px-3.5 py-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                isActive
                  ? "border-blue-500 bg-white text-zinc-900 ring-2 ring-blue-500/20 shadow-xs"
                  : isOverdueAlert
                  ? "border-red-200 bg-white text-zinc-900 hover:border-red-300 hover:bg-red-50/40"
                  : "border-zinc-200 bg-white text-zinc-900 hover:border-zinc-300 hover:bg-zinc-50/80"
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-xs font-medium tracking-wide text-zinc-500">
                  {label}
                </span>
                <span
                  className={`h-2.5 w-2.5 rounded-full ${dotClass}`}
                  aria-hidden="true"
                />
              </div>

              <div className="mt-2 flex items-baseline justify-between gap-2">
                <span
                  className={`text-2xl font-semibold tracking-tight tabular-nums ${
                    isOverdueAlert ? "text-red-600" : ""
                  }`}
                >
                  {loading ? "–" : stats[key]}
                </span>
                <span className="truncate text-[11px] text-zinc-400 group-hover:text-zinc-500">
                  {hint}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Light vibrant pipeline distribution bar */}
      {total > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs text-zinc-600">
          <span className="font-medium text-zinc-700">Pipeline mix</span>
          <div
            className="flex h-2.5 min-w-[140px] flex-1 overflow-hidden rounded-full bg-zinc-100"
            role="img"
            aria-label={`Pipeline distribution: ${stats.new} New, ${stats.contacted} Contacted, ${stats.won} Won, ${stats.lost} Lost`}
          >
            {stats.new > 0 && (
              <div
                style={{ width: `${(stats.new / total) * 100}%` }}
                className="bg-sky-400 transition-all duration-300"
                title={`New: ${stats.new}`}
              />
            )}
            {stats.contacted > 0 && (
              <div
                style={{ width: `${(stats.contacted / total) * 100}%` }}
                className="bg-yellow-400 transition-all duration-300"
                title={`Contacted: ${stats.contacted}`}
              />
            )}
            {stats.won > 0 && (
              <div
                style={{ width: `${(stats.won / total) * 100}%` }}
                className="bg-emerald-400 transition-all duration-300"
                title={`Won: ${stats.won}`}
              />
            )}
            {stats.lost > 0 && (
              <div
                style={{ width: `${(stats.lost / total) * 100}%` }}
                className="bg-rose-400 transition-all duration-300"
                title={`Lost: ${stats.lost}`}
              />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
              New {Math.round((stats.new / total) * 100)}%
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
              Contacted {Math.round((stats.contacted / total) * 100)}%
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-zinc-800">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              Win rate {wonRate}%
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              Lost {Math.round((stats.lost / total) * 100)}%
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
