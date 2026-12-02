"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ApiError,
  bulkDeleteLeads,
  createLead,
  deleteLead,
  fetchLeads,
  fetchLeadStats,
  patchLead,
  updateLead,
} from "../api/leads";
import { ConfirmDeleteModal } from "../components/ConfirmDeleteModal";
import {
  AlertIcon,
  BoardIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
  TableIcon,
  TrashIcon,
  XIcon,
} from "../components/Icons";
import { LeadBoard } from "../components/LeadBoard";
import { LeadDetailDrawer } from "../components/LeadDetailDrawer";
import { LeadFormModal } from "../components/LeadFormModal";
import { LeadList } from "../components/LeadList";
import { StatsBar, type StatFilterTarget } from "../components/StatsBar";
import { ToastContainer, type ToastItem } from "../components/Toast";
import {
  LEAD_STATUSES,
  type Lead,
  type LeadPayload,
  type LeadStats,
  type LeadStatus,
} from "../types/lead";
import { getLocalTodayYYYYMMDD, isLeadOverdue, msUntilLocalMidnight } from "../utils/date";

const EMPTY_STATS: LeadStats = {
  total: 0,
  new: 0,
  contacted: 0,
  won: 0,
  lost: 0,
  overdue: 0,
};

type ViewMode = "table" | "board";
type SortOption = "newest" | "overdue_first" | "follow_up_asc" | "name_asc";

type DeleteTarget =
  | { kind: "single"; lead: Lead }
  | { kind: "bulk"; ids: number[] }
  | null;

export default function HomePage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<LeadStats>(EMPTY_STATS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [localToday, setLocalToday] = useState(() => getLocalTodayYYYYMMDD());

  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [inspectedLeadId, setInspectedLeadId] = useState<number | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastIdRef = useRef(0);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const pushToast = useCallback(
    (message: string, tone: ToastItem["tone"] = "neutral") => {
      const id = ++toastIdRef.current;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLeads(search, statusFilter);
      setLeads(data);
      setSelectedIds((prev) =>
        prev.filter((id) => data.some((lead) => lead.id === id))
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Failed to load leads.");
      }
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const data = await fetchLeadStats();
      setStats(data);
    } catch {
      // Main list error banner handles API connectivity errors
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Recompute localToday on tab return and when local midnight passes
  useEffect(() => {
    let timerId: number;

    const scheduleMidnightRefresh = () => {
      timerId = window.setTimeout(() => {
        setLocalToday(getLocalTodayYYYYMMDD());
        loadStats();
        scheduleMidnightRefresh();
      }, msUntilLocalMidnight());
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        const current = getLocalTodayYYYYMMDD();
        setLocalToday((prev) => {
          if (prev !== current) {
            loadStats();
          }
          return current;
        });
      }
    };

    scheduleMidnightRefresh();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.clearTimeout(timerId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [loadStats]);

  // Global keyboard shortcuts: '/' focuses search, 'n' opens Add Lead
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (isTyping || isFormOpen || deleteTarget !== null) return;

      if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        setEditingLead(null);
        setIsFormOpen(true);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFormOpen, deleteTarget]);

  const inspectedLead = useMemo(
    () =>
      inspectedLeadId === null
        ? null
        : leads.find((l) => l.id === inspectedLeadId) ?? null,
    [leads, inspectedLeadId]
  );

  const displayedLeads = useMemo(() => {
    const filtered = overdueOnly
      ? leads.filter((l) => isLeadOverdue(l, localToday))
      : leads;

    if (sortBy === "newest") return filtered;

    const copy = [...filtered];
    if (sortBy === "name_asc") {
      copy.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "follow_up_asc") {
      copy.sort((a, b) => {
        if (!a.follow_up_date && !b.follow_up_date) return 0;
        if (!a.follow_up_date) return 1;
        if (!b.follow_up_date) return -1;
        return a.follow_up_date.localeCompare(b.follow_up_date);
      });
    } else if (sortBy === "overdue_first") {
      copy.sort((a, b) => {
        const aOver = isLeadOverdue(a, localToday) ? 0 : 1;
        const bOver = isLeadOverdue(b, localToday) ? 0 : 1;
        if (aOver !== bOver) return aOver - bOver;
        if (!a.follow_up_date && !b.follow_up_date) return 0;
        if (!a.follow_up_date) return 1;
        if (!b.follow_up_date) return -1;
        return a.follow_up_date.localeCompare(b.follow_up_date);
      });
    }
    return copy;
  }, [leads, overdueOnly, sortBy, localToday]);

  function openAddModal() {
    setEditingLead(null);
    setIsFormOpen(true);
  }

  function openEditModal(lead: Lead) {
    setEditingLead(lead);
    setIsFormOpen(true);
  }

  function requestSingleDelete(lead: Lead) {
    setDeleteError(null);
    setDeleteTarget({ kind: "single", lead });
  }

  function requestBulkDelete() {
    if (selectedIds.length === 0) return;
    setDeleteError(null);
    setDeleteTarget({ kind: "bulk", ids: [...selectedIds] });
  }

  async function handleSaveLead(payload: LeadPayload, editingId: number | null) {
    if (editingId === null) {
      await createLead(payload);
      pushToast(`Added lead "${payload.name}"`);
    } else {
      await updateLead(editingId, payload);
      pushToast(`Updated "${payload.name}"`);
    }
    await Promise.all([loadLeads(), loadStats()]);
  }

  async function handleQuickUpdate(
    leadId: number,
    patch: { status?: LeadStatus; follow_up_date?: string | null },
    feedbackMessage: string
  ) {
    try {
      await patchLead(leadId, patch);
      pushToast(feedbackMessage);
      await Promise.all([loadLeads(), loadStats()]);
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : "Unable to update lead.";
      pushToast(msg, "danger");
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || isDeleting) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      if (deleteTarget.kind === "single") {
        const targetLead = deleteTarget.lead;
        await deleteLead(targetLead.id);
        if (inspectedLeadId === targetLead.id) setInspectedLeadId(null);
        if (editingLead?.id === targetLead.id) setIsFormOpen(false);
        setSelectedIds((prev) => prev.filter((id) => id !== targetLead.id));
        pushToast(`Permanently deleted "${targetLead.name}"`);
      } else {
        const ids = deleteTarget.ids;
        const result = await bulkDeleteLeads(ids);
        if (inspectedLeadId !== null && ids.includes(inspectedLeadId)) {
          setInspectedLeadId(null);
        }
        setSelectedIds([]);
        pushToast(`Permanently deleted ${result.deleted} lead(s)`);
      }

      setDeleteTarget(null);
      await Promise.all([loadLeads(), loadStats()]);
    } catch (err) {
      setDeleteError(
        err instanceof ApiError ? err.message : "Failed to delete lead(s)."
      );
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleBulkStatusChange(nextStatus: LeadStatus) {
    if (selectedIds.length === 0 || bulkBusy) return;
    setBulkBusy(true);
    try {
      await Promise.all(
        selectedIds.map((id) => patchLead(id, { status: nextStatus }))
      );
      pushToast(`Moved ${selectedIds.length} lead(s) to ${nextStatus}`);
      setSelectedIds([]);
      await Promise.all([loadLeads(), loadStats()]);
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : "Failed to update selected leads.";
      pushToast(msg, "danger");
    } finally {
      setBulkBusy(false);
    }
  }

  function handleStatSelect(target: StatFilterTarget) {
    if (target === "Overdue") {
      setOverdueOnly((prev) => !prev);
      setStatusFilter("All");
    } else {
      setOverdueOnly(false);
      setStatusFilter(target);
    }
  }

  function handleCopyContact(label: string, value: string) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    pushToast(`${label} copied to clipboard`);
  }

  function clearFilters() {
    setSearch("");
    setStatusFilter("All");
    setOverdueOnly(false);
  }

  const activeStatTarget: StatFilterTarget = overdueOnly
    ? "Overdue"
    : (statusFilter as StatFilterTarget);

  const hasActiveFilters =
    search.trim() !== "" || statusFilter !== "All" || overdueOnly;

  const deleteModalTitle =
    deleteTarget?.kind === "bulk"
      ? `Delete ${deleteTarget.ids.length} selected leads?`
      : deleteTarget?.kind === "single"
      ? `Delete "${deleteTarget.lead.name}"?`
      : "";

  const deleteModalDescription =
    deleteTarget?.kind === "bulk"
      ? `You are about to permanently delete ${deleteTarget.ids.length} customer records.`
      : deleteTarget?.kind === "single"
      ? `Are you sure you want to permanently remove ${deleteTarget.lead.name} from your tracker?`
      : "";

  return (
    <div className="min-h-screen bg-stone-100 text-zinc-900">
      {/* Minimal Top Navigation Bar */}
      <div className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl">
                Lead Follow-Up Tracker
              </h1>
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium tabular-nums text-zinc-600">
                {statsLoading ? "…" : `${stats.total} total`}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-zinc-500 sm:text-sm">
              Click any lead to inspect, update stages inline, or drag cards across the board.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-2 text-[11px] text-zinc-400 md:flex">
              <kbd className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-zinc-600">
                /
              </kbd>
              <span>Search</span>
              <span className="text-zinc-300">·</span>
              <kbd className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-zinc-600">
                N
              </kbd>
              <span>New lead</span>
            </div>

            <button
              type="button"
              onClick={() => {
                loadLeads();
                loadStats();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50"
              title="Refresh leads"
              aria-label="Refresh leads"
            >
              <RefreshIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white shadow-2xs transition hover:bg-blue-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
            >
              <PlusIcon className="h-4 w-4" />
              Add Lead
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
        <StatsBar
          stats={stats}
          loading={statsLoading}
          activeFilter={activeStatTarget}
          onSelectFilter={handleStatSelect}
        />

        {/* Interactive Toolbar */}
        <section
          aria-label="Search, filter, sort, and view options"
          className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-2xs"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <label htmlFor="search-leads" className="sr-only">
                Search by customer name
              </label>
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                ref={searchInputRef}
                id="search-leads"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer name..."
                className="block w-full rounded-lg border border-zinc-300 bg-zinc-50/50 py-2 pr-8 pl-9 text-sm text-zinc-900 transition placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:ring-1 focus:ring-zinc-900 focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-700"
                  aria-label="Clear search"
                >
                  <XIcon className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Sort + Overdue chip + View toggle */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setOverdueOnly((prev) => !prev)}
                aria-pressed={overdueOnly}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                  overdueOnly
                    ? "border-red-300 bg-red-50 text-red-800"
                    : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                }`}
              >
                <AlertIcon className="h-3.5 w-3.5" />
                Overdue only
                {stats.overdue > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] font-semibold tabular-nums ${
                      overdueOnly
                        ? "bg-red-700 text-white"
                        : "bg-zinc-100 text-zinc-700"
                    }`}
                  >
                    {stats.overdue}
                  </span>
                )}
              </button>

              <div className="flex items-center gap-1.5">
                <label htmlFor="sort-leads" className="text-xs font-medium text-zinc-500">
                  Sort
                </label>
                <select
                  id="sort-leads"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs font-medium text-zinc-800 focus:border-zinc-900 focus:outline-none"
                >
                  <option value="newest">Newest added</option>
                  <option value="overdue_first">Overdue first</option>
                  <option value="follow_up_asc">Soonest follow-up</option>
                  <option value="name_asc">Name (A–Z)</option>
                </select>
              </div>

              <div
                className="inline-flex rounded-lg border border-zinc-300 bg-zinc-50 p-0.5"
                role="group"
                aria-label="View mode"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  aria-pressed={viewMode === "table"}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                    viewMode === "table"
                      ? "bg-white text-zinc-900 shadow-2xs"
                      : "text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  <TableIcon className="h-3.5 w-3.5" />
                  Table
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("board")}
                  aria-pressed={viewMode === "board"}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                    viewMode === "board"
                      ? "bg-white text-zinc-900 shadow-2xs"
                      : "text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  <BoardIcon className="h-3.5 w-3.5" />
                  Board
                </button>
              </div>
            </div>
          </div>

          {/* Segmented Status Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-2.5">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter by status"
            >
              {(["All", ...LEAD_STATUSES] as const).map((statusOption) => {
                const active = statusFilter === statusOption;
                return (
                  <button
                    key={statusOption}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(statusOption)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? "bg-blue-500 text-white shadow-2xs"
                        : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200/80"
                    }`}
                  >
                    {statusOption}
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-medium text-zinc-500 underline-offset-2 hover:text-zinc-900 hover:underline"
              >
                Reset all filters
              </button>
            )}
          </div>
        </section>

        {/* Bulk Selection Bar */}
        {viewMode === "table" && selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 shadow-xs">
            <div className="flex items-center gap-2.5">
              <span className="rounded-md bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-zinc-800">
                {selectedIds.length} selected
              </span>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-xs font-medium text-zinc-500 underline-offset-2 hover:text-zinc-900 hover:underline"
              >
                Clear selection
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-zinc-500">Move to:</span>
              {LEAD_STATUSES.map((s) => {
                const brightBtnClass =
                  s === "New"
                    ? "bg-sky-500 text-white hover:bg-sky-400"
                    : s === "Contacted"
                    ? "bg-yellow-400 text-zinc-950 hover:bg-yellow-300"
                    : s === "Won"
                    ? "bg-emerald-500 text-white hover:bg-emerald-400"
                    : "bg-rose-500 text-white hover:bg-rose-400";
                return (
                  <button
                    key={s}
                    type="button"
                    disabled={bulkBusy}
                    onClick={() => handleBulkStatusChange(s)}
                    className={`rounded-md px-3 py-1 text-xs font-semibold shadow-2xs transition disabled:opacity-50 ${brightBtnClass}`}
                  >
                    {s}
                  </button>
                );
              })}
              <span className="mx-1 h-4 w-px bg-zinc-200" aria-hidden="true" />
              <button
                type="button"
                disabled={bulkBusy}
                onClick={requestBulkDelete}
                className="inline-flex items-center gap-1.5 rounded-md bg-red-500 px-3 py-1 text-xs font-semibold text-white shadow-2xs transition hover:bg-red-400 disabled:opacity-50"
              >
                <TrashIcon className="h-3.5 w-3.5" />
                Hard Delete Selected
              </button>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => {
                loadLeads();
                loadStats();
              }}
              className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-zinc-200 bg-white p-10 text-center text-sm text-zinc-500">
            Loading leads...
          </div>
        ) : displayedLeads.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center">
            <p className="text-sm font-medium text-zinc-800">
              {hasActiveFilters
                ? "No leads match your active search or filters."
                : "No leads yet. Add your first customer enquiry to get started."}
            </p>
            <div className="mt-4 flex items-center justify-center gap-2.5">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Reset filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-4 py-2 text-xs font-medium text-white hover:bg-blue-400"
                >
                  <PlusIcon className="h-4 w-4" />
                  Add First Lead
                </button>
              )}
            </div>
          </div>
        ) : viewMode === "table" ? (
          <LeadList
            leads={displayedLeads}
            localToday={localToday}
            selectedIds={selectedIds}
            onToggleSelect={(id) =>
              setSelectedIds((prev) =>
                prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
              )
            }
            onToggleSelectAll={(visibleIds, allSelected) => {
              if (allSelected) {
                setSelectedIds((prev) =>
                  prev.filter((id) => !visibleIds.includes(id))
                );
              } else {
                setSelectedIds((prev) =>
                  Array.from(new Set([...prev, ...visibleIds]))
                );
              }
            }}
            onInspect={(lead) => setInspectedLeadId(lead.id)}
            onEdit={openEditModal}
            onDelete={requestSingleDelete}
            onQuickUpdate={handleQuickUpdate}
            onCopy={handleCopyContact}
          />
        ) : (
          <LeadBoard
            leads={displayedLeads}
            localToday={localToday}
            onInspect={(lead) => setInspectedLeadId(lead.id)}
            onEdit={openEditModal}
            onDelete={requestSingleDelete}
            onQuickUpdate={handleQuickUpdate}
          />
        )}
      </main>

      <LeadDetailDrawer
        lead={inspectedLead}
        localToday={localToday}
        onClose={() => setInspectedLeadId(null)}
        onEdit={(lead) => {
          setInspectedLeadId(null);
          openEditModal(lead);
        }}
        onDelete={requestSingleDelete}
        onQuickUpdate={handleQuickUpdate}
        onCopy={handleCopyContact}
      />

      <LeadFormModal
        isOpen={isFormOpen}
        editingLead={editingLead}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSaveLead}
        onRequestDelete={requestSingleDelete}
      />

      <ConfirmDeleteModal
        isOpen={deleteTarget !== null}
        title={deleteModalTitle}
        description={deleteModalDescription}
        confirmLabel={
          deleteTarget?.kind === "bulk"
            ? `Delete ${deleteTarget.ids.length} Leads`
            : "Permanently Delete"
        }
        isDeleting={isDeleting}
        error={deleteError}
        onCancel={() => {
          if (!isDeleting) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
        onConfirm={handleConfirmDelete}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
