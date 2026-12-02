import { useEffect, useRef, useState } from "react";
import { LEAD_STATUSES, type Lead, type LeadStatus } from "../types/lead";
import {
  addDaysToYYYYMMDD,
  formatFollowUpLabel,
  getDaysOverdue,
  isLeadOverdue,
} from "../utils/date";
import { getInitials, STATUS_DOT_STYLES, STATUS_PILL_STYLES } from "../utils/leadStyles";
import {
  AlertIcon,
  CalendarIcon,
  CheckIcon,
  CopyIcon,
  EditIcon,
  TrashIcon,
} from "./Icons";

interface LeadListProps {
  leads: Lead[];
  localToday: string;
  selectedIds: number[];
  onToggleSelect: (id: number) => void;
  onToggleSelectAll: (ids: number[], allSelected: boolean) => void;
  onInspect: (lead: Lead) => void;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
  onQuickUpdate: (
    leadId: number,
    patch: { status?: LeadStatus; follow_up_date?: string | null },
    feedbackMessage: string
  ) => Promise<void>;
  onCopy: (label: string, value: string) => void;
}

export function LeadList({
  leads,
  localToday,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onInspect,
  onEdit,
  onDelete,
  onQuickUpdate,
  onCopy,
}: LeadListProps) {
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [busyLeadId, setBusyLeadId] = useState<number | null>(null);
  const [datePopoverLeadId, setDatePopoverLeadId] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const totalLeads = leads.length;
  const effectivePageSize = pageSize === 0 ? Math.max(totalLeads, 1) : pageSize;
  const totalPages = Math.max(1, Math.ceil(totalLeads / effectivePageSize));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    setCurrentPage(1);
  }, [totalLeads, pageSize]);

  useEffect(() => {
    if (datePopoverLeadId === null) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setDatePopoverLeadId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [datePopoverLeadId]);

  const startIdx = (safePage - 1) * effectivePageSize;
  const visibleLeads =
    pageSize === 0 ? leads : leads.slice(startIdx, startIdx + effectivePageSize);

  const visibleIds = visibleLeads.map((l) => l.id);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));

  async function handleStatusChange(lead: Lead, nextStatus: LeadStatus) {
    if (lead.status === nextStatus || busyLeadId === lead.id) return;
    setBusyLeadId(lead.id);
    try {
      await onQuickUpdate(
        lead.id,
        { status: nextStatus },
        `${lead.name} marked as ${nextStatus}`
      );
    } finally {
      setBusyLeadId(null);
    }
  }

  async function handleDateChange(lead: Lead, nextDate: string | null, label: string) {
    if (busyLeadId === lead.id) return;
    setBusyLeadId(lead.id);
    setDatePopoverLeadId(null);
    try {
      await onQuickUpdate(lead.id, { follow_up_date: nextDate }, label);
    } finally {
      setBusyLeadId(null);
    }
  }

  function handleCopyValue(key: string, label: string, value: string) {
    onCopy(label, value);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1400);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-zinc-200 text-left text-sm">
          <thead className="bg-zinc-50/90 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
            <tr>
              <th scope="col" className="w-10 py-3.5 pl-4 pr-2">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={() => onToggleSelectAll(visibleIds, allVisibleSelected)}
                  aria-label="Select all visible leads"
                  className="h-4 w-4 rounded border-zinc-300 accent-zinc-900"
                />
              </th>
              <th scope="col" className="px-4 py-3.5">
                Customer
              </th>
              <th scope="col" className="px-4 py-3.5">
                Contact
              </th>
              <th scope="col" className="px-4 py-3.5">
                Status
              </th>
              <th scope="col" className="px-4 py-3.5">
                Follow-Up Date
              </th>
              <th scope="col" className="py-3.5 pl-4 pr-5 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {visibleLeads.map((lead) => {
              const overdue = isLeadOverdue(lead, localToday);
              const daysOverdue =
                overdue && lead.follow_up_date
                  ? getDaysOverdue(lead.follow_up_date, localToday)
                  : 0;
              const isSelected = selectedIds.includes(lead.id);
              const dateInfo = formatFollowUpLabel(lead.follow_up_date, localToday);
              const isPopoverOpen = datePopoverLeadId === lead.id;

              return (
                <tr
                  key={lead.id}
                  className={`group transition-colors ${
                    isSelected
                      ? "bg-zinc-100/80"
                      : overdue
                      ? "bg-red-50/30 hover:bg-red-50/50"
                      : "hover:bg-zinc-50/80"
                  }`}
                >
                  <td className="py-3.5 pl-4 pr-2 align-middle">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelect(lead.id)}
                      aria-label={`Select ${lead.name}`}
                      className="h-4 w-4 rounded border-zinc-300 accent-zinc-900"
                    />
                  </td>

                  <td className="px-4 py-3.5 align-middle">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onInspect(lead)}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-xs font-semibold text-zinc-700 transition group-hover:border-zinc-300 group-hover:bg-white"
                        title={`Inspect ${lead.name}`}
                      >
                        {getInitials(lead.name)}
                      </button>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onInspect(lead)}
                            className="truncate text-left font-medium text-zinc-900 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-zinc-900"
                          >
                            {lead.name}
                          </button>
                          {overdue && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                              <AlertIcon className="h-3 w-3" />
                              Overdue{daysOverdue > 0 ? ` (${daysOverdue}d)` : ""}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3.5 align-middle text-zinc-600">
                    <div className="space-y-1">
                      {lead.email && (
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-xs text-zinc-700">
                            {lead.email}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyValue(`email-${lead.id}`, "Email", lead.email!)
                            }
                            className="rounded p-0.5 text-zinc-400 opacity-0 transition group-hover:opacity-100 hover:bg-zinc-200/70 hover:text-zinc-800 focus:opacity-100"
                            title="Copy email"
                            aria-label={`Copy email for ${lead.name}`}
                          >
                            {copiedKey === `email-${lead.id}` ? (
                              <CheckIcon className="h-3 w-3 text-zinc-900" />
                            ) : (
                              <CopyIcon className="h-3 w-3" />
                            )}
                          </button>
                        </div>
                      )}
                      {lead.phone && (
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs text-zinc-500">
                            {lead.phone}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyValue(`phone-${lead.id}`, "Phone", lead.phone!)
                            }
                            className="rounded p-0.5 text-zinc-400 opacity-0 transition group-hover:opacity-100 hover:bg-zinc-200/70 hover:text-zinc-800 focus:opacity-100"
                            title="Copy phone"
                            aria-label={`Copy phone for ${lead.name}`}
                          >
                            {copiedKey === `phone-${lead.id}` ? (
                              <CheckIcon className="h-3 w-3 text-zinc-900" />
                            ) : (
                              <CopyIcon className="h-3 w-3" />
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 align-middle">
                    <div className="relative inline-flex items-center">
                      <span
                        className={`pointer-events-none absolute left-2.5 h-1.5 w-1.5 rounded-full ${STATUS_DOT_STYLES[lead.status]}`}
                        aria-hidden="true"
                      />
                      <select
                        aria-label={`Change status for ${lead.name}`}
                        value={lead.status}
                        disabled={busyLeadId === lead.id}
                        onChange={(e) =>
                          handleStatusChange(lead, e.target.value as LeadStatus)
                        }
                        className={`cursor-pointer appearance-none rounded-full border py-1 pr-6 pl-5.5 text-xs font-medium transition focus:ring-2 focus:ring-zinc-900/20 focus:outline-none disabled:opacity-60 ${STATUS_PILL_STYLES[lead.status]}`}
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s} value={s} className="bg-white text-zinc-900">
                            {s}
                          </option>
                        ))}
                      </select>
                      <span
                        className="pointer-events-none absolute right-2 text-[10px] text-zinc-500"
                        aria-hidden="true"
                      >
                        ▾
                      </span>
                    </div>
                  </td>

                  <td className="relative px-4 py-3.5 align-middle">
                    <button
                      type="button"
                      disabled={busyLeadId === lead.id}
                      onClick={() =>
                        setDatePopoverLeadId(isPopoverOpen ? null : lead.id)
                      }
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition ${
                        overdue
                          ? "border-red-200 bg-white text-red-700 hover:border-red-300"
                          : lead.follow_up_date
                          ? "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50"
                          : "border-dashed border-zinc-300 bg-transparent text-zinc-400 hover:border-zinc-400 hover:text-zinc-700"
                      }`}
                      title="Click to reschedule follow-up"
                    >
                      <CalendarIcon className="h-3.5 w-3.5 shrink-0" />
                      <span className="tabular-nums">{dateInfo.primary}</span>
                    </button>

                    {isPopoverOpen && (
                      <div
                        ref={popoverRef}
                        className="absolute left-4 top-full z-30 mt-1 w-56 rounded-xl border border-zinc-200 bg-white p-3 shadow-xl"
                      >
                        <p className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase">
                          Quick Reschedule
                        </p>
                        <div className="mt-2 grid grid-cols-2 gap-1.5">
                          {[
                            { label: "Today", value: localToday },
                            { label: "Tomorrow", value: addDaysToYYYYMMDD(localToday, 1) },
                            { label: "+3 days", value: addDaysToYYYYMMDD(localToday, 3) },
                            { label: "+1 week", value: addDaysToYYYYMMDD(localToday, 7) },
                          ].map((preset) => (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() =>
                                handleDateChange(
                                  lead,
                                  preset.value,
                                  `Follow-up set to ${preset.label} for ${lead.name}`
                                )
                              }
                              className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-xs font-medium text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100"
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                        <input
                          type="date"
                          value={lead.follow_up_date ?? ""}
                          onChange={(e) => {
                            const val = e.target.value.trim() || null;
                            handleDateChange(
                              lead,
                              val,
                              val
                                ? `Follow-up updated to ${val} for ${lead.name}`
                                : `Follow-up cleared for ${lead.name}`
                            );
                          }}
                          className="mt-2 block w-full rounded-md border border-zinc-300 px-2 py-1 text-xs text-zinc-800 focus:border-zinc-900 focus:outline-none"
                        />
                        {lead.follow_up_date && (
                          <button
                            type="button"
                            onClick={() =>
                              handleDateChange(
                                lead,
                                null,
                                `Cleared follow-up date for ${lead.name}`
                              )
                            }
                            className="mt-2 w-full rounded-md border border-zinc-200 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
                          >
                            Clear date
                          </button>
                        )}
                      </div>
                    )}
                  </td>

                  <td className="py-3.5 pl-4 pr-5 text-right align-middle">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit(lead)}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-zinc-900"
                        title={`Edit ${lead.name}`}
                      >
                        <EditIcon className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(lead)}
                        className="inline-flex items-center justify-center rounded-lg border border-zinc-200 bg-white p-1.5 text-zinc-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-red-600"
                        title={`Hard delete ${lead.name}`}
                        aria-label={`Delete ${lead.name}`}
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50/70 px-4 py-3 text-xs text-zinc-600">
        <div className="flex items-center gap-2">
          <span>
            Showing{" "}
            <strong className="font-semibold text-zinc-900">
              {totalLeads === 0 ? 0 : startIdx + 1}
            </strong>
            –
            <strong className="font-semibold text-zinc-900">
              {Math.min(startIdx + visibleLeads.length, totalLeads)}
            </strong>{" "}
            of <strong className="font-semibold text-zinc-900">{totalLeads}</strong> leads
          </span>
          <span className="text-zinc-300">|</span>
          <label htmlFor="rows-per-page" className="text-zinc-500">
            Per page:
          </label>
          <select
            id="rows-per-page"
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs font-medium text-zinc-800 focus:border-zinc-900 focus:outline-none"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={0}>All</option>
          </select>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="rounded-md border border-zinc-300 bg-white px-2.5 py-1 font-medium text-zinc-700 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Prev
            </button>
            <span className="px-2 tabular-nums text-zinc-600">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-md border border-zinc-300 bg-white px-2.5 py-1 font-medium text-zinc-700 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
