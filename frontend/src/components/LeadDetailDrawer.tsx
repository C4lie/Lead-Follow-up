import { useEffect, useState } from "react";
import { LEAD_STATUSES, type Lead, type LeadStatus } from "../types/lead";
import {
  addDaysToYYYYMMDD,
  formatDateTime,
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
  MailIcon,
  PhoneIcon,
  TrashIcon,
  XIcon,
} from "./Icons";

interface LeadDetailDrawerProps {
  lead: Lead | null;
  localToday: string;
  onClose: () => void;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
  onQuickUpdate: (
    leadId: number,
    patch: { status?: LeadStatus; follow_up_date?: string | null },
    feedbackMessage: string
  ) => Promise<void>;
  onCopy: (label: string, value: string) => void;
}

export function LeadDetailDrawer({
  lead,
  localToday,
  onClose,
  onEdit,
  onDelete,
  onQuickUpdate,
  onCopy,
}: LeadDetailDrawerProps) {
  const [updating, setUpdating] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (!lead) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lead, onClose]);

  if (!lead) return null;

  const overdue = isLeadOverdue(lead, localToday);
  const daysOverdue =
    overdue && lead.follow_up_date ? getDaysOverdue(lead.follow_up_date, localToday) : 0;
  const dateDisplay = formatFollowUpLabel(lead.follow_up_date, localToday);

  async function applyPatch(
    patch: { status?: LeadStatus; follow_up_date?: string | null },
    msg: string
  ) {
    if (!lead || updating) return;
    setUpdating(true);
    try {
      await onQuickUpdate(lead.id, patch, msg);
    } finally {
      setUpdating(false);
    }
  }

  function handleCopy(field: string, value: string) {
    onCopy(field, value);
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 1500);
  }

  const quickPresets = [
    { label: "Today", value: localToday },
    { label: "Tomorrow", value: addDaysToYYYYMMDD(localToday, 1) },
    { label: "+3 days", value: addDaysToYYYYMMDD(localToday, 3) },
    { label: "+1 week", value: addDaysToYYYYMMDD(localToday, 7) },
  ];

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-zinc-950/30 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-lead-name"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-zinc-200 px-6 py-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-sm font-semibold text-zinc-800">
              {getInitials(lead.name)}
            </div>
            <div>
              <h2
                id="drawer-lead-name"
                className="text-lg font-semibold tracking-tight text-zinc-900"
              >
                {lead.name}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_PILL_STYLES[lead.status]}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT_STYLES[lead.status]}`}
                  />
                  {lead.status}
                </span>
                {overdue && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                    <AlertIcon className="h-3.5 w-3.5" />
                    Overdue{daysOverdue > 0 ? ` · ${daysOverdue}d` : ""}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
            aria-label="Close lead details"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Quick Status Switcher */}
          <section>
            <h3 className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">
              Pipeline Stage
            </h3>
            <div className="mt-2.5 grid grid-cols-4 gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 p-1">
              {LEAD_STATUSES.map((statusOption) => {
                const isSelected = lead.status === statusOption;
                return (
                  <button
                    key={statusOption}
                    type="button"
                    disabled={updating}
                    onClick={() => {
                      if (!isSelected) {
                        applyPatch(
                          { status: statusOption },
                          `${lead.name} moved to ${statusOption}`
                        );
                      }
                    }}
                    className={`rounded-lg px-2 py-2 text-xs font-medium transition ${
                      isSelected
                        ? "bg-blue-500 text-white shadow-xs"
                        : "text-zinc-600 hover:bg-white hover:text-zinc-900"
                    } disabled:opacity-60`}
                  >
                    {statusOption}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Contact Information */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">
              Contact Details
            </h3>
            <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white">
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <MailIcon className="h-4 w-4 shrink-0 text-zinc-400" />
                  {lead.email ? (
                    <a
                      href={`mailto:${lead.email}`}
                      className="truncate text-sm text-zinc-800 underline-offset-2 hover:underline"
                    >
                      {lead.email}
                    </a>
                  ) : (
                    <span className="text-sm text-zinc-400">No email provided</span>
                  )}
                </div>
                {lead.email && (
                  <button
                    type="button"
                    onClick={() => handleCopy("Email", lead.email!)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
                  >
                    {copiedField === "Email" ? (
                      <>
                        <CheckIcon className="h-3.5 w-3.5 text-zinc-900" />
                        Copied
                      </>
                    ) : (
                      <>
                        <CopyIcon className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <PhoneIcon className="h-4 w-4 shrink-0 text-zinc-400" />
                  {lead.phone ? (
                    <a
                      href={`tel:${lead.phone}`}
                      className="truncate font-mono text-sm text-zinc-800 underline-offset-2 hover:underline"
                    >
                      {lead.phone}
                    </a>
                  ) : (
                    <span className="text-sm text-zinc-400">No phone provided</span>
                  )}
                </div>
                {lead.phone && (
                  <button
                    type="button"
                    onClick={() => handleCopy("Phone", lead.phone!)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
                  >
                    {copiedField === "Phone" ? (
                      <>
                        <CheckIcon className="h-3.5 w-3.5 text-zinc-900" />
                        Copied
                      </>
                    ) : (
                      <>
                        <CopyIcon className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Follow-Up Scheduler */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">
                Follow-Up Schedule
              </h3>
              {lead.follow_up_date && (
                <button
                  type="button"
                  disabled={updating}
                  onClick={() =>
                    applyPatch(
                      { follow_up_date: null },
                      `Cleared follow-up date for ${lead.name}`
                    )
                  }
                  className="text-xs font-medium text-zinc-500 underline-offset-2 hover:text-zinc-900 hover:underline disabled:opacity-50"
                >
                  Clear date
                </button>
              )}
            </div>

            <div
              className={`rounded-xl border p-4 ${
                overdue
                  ? "border-red-200 bg-red-50/40"
                  : "border-zinc-200 bg-zinc-50/70"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CalendarIcon
                    className={`h-4 w-4 ${overdue ? "text-red-600" : "text-zinc-500"}`}
                  />
                  <span
                    className={`text-sm font-medium ${
                      overdue ? "text-red-800" : "text-zinc-900"
                    }`}
                  >
                    {dateDisplay.primary}
                  </span>
                </div>
                {dateDisplay.secondary && (
                  <span className="font-mono text-xs text-zinc-500">
                    {dateDisplay.secondary}
                  </span>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {quickPresets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    disabled={updating}
                    onClick={() =>
                      applyPatch(
                        { follow_up_date: preset.value },
                        `Follow-up set to ${preset.label} for ${lead.name}`
                      )
                    }
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      lead.follow_up_date === preset.value
                        ? "border-blue-500 bg-blue-500 text-white"
                        : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50"
                    } disabled:opacity-50`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="mt-3">
                <label htmlFor="drawer-date-input" className="sr-only">
                  Pick custom follow-up date
                </label>
                <input
                  id="drawer-date-input"
                  type="date"
                  disabled={updating}
                  value={lead.follow_up_date ?? ""}
                  onChange={(e) => {
                    const nextVal = e.target.value.trim() || null;
                    applyPatch(
                      { follow_up_date: nextVal },
                      nextVal
                        ? `Follow-up updated to ${nextVal}`
                        : `Follow-up cleared for ${lead.name}`
                    );
                  }}
                  className="block w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-800 focus:border-zinc-900 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Record Metadata */}
          <section className="rounded-xl border border-zinc-200 bg-zinc-50/50 px-4 py-3 text-xs text-zinc-500">
            <div className="flex justify-between py-1">
              <span>Record ID</span>
              <span className="font-mono text-zinc-700">#{lead.id}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Created</span>
              <span className="text-zinc-700">{formatDateTime(lead.created_at)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Last updated</span>
              <span className="text-zinc-700">{formatDateTime(lead.updated_at)}</span>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50/60 px-6 py-4">
          <button
            type="button"
            onClick={() => onDelete(lead)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 transition hover:border-red-300 hover:bg-red-50"
          >
            <TrashIcon className="h-4 w-4" />
            Hard Delete
          </button>
          <button
            type="button"
            onClick={() => onEdit(lead)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-400"
          >
            <EditIcon className="h-4 w-4" />
            Edit Lead
          </button>
        </div>
      </aside>
    </div>
  );
}
