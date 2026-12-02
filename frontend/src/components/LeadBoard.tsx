import { useState } from "react";
import { LEAD_STATUSES, type Lead, type LeadStatus } from "../types/lead";
import { formatFollowUpLabel, getDaysOverdue, isLeadOverdue } from "../utils/date";
import { getInitials, STATUS_DOT_STYLES } from "../utils/leadStyles";
import { AlertIcon, CalendarIcon, EditIcon, TrashIcon } from "./Icons";

interface LeadBoardProps {
  leads: Lead[];
  localToday: string;
  onInspect: (lead: Lead) => void;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
  onQuickUpdate: (
    leadId: number,
    patch: { status?: LeadStatus },
    feedbackMessage: string
  ) => Promise<void>;
}

const COLUMN_HINTS: Record<LeadStatus, string> = {
  New: "Fresh enquiries",
  Contacted: "Active follow-ups",
  Won: "Converted customers",
  Lost: "Closed opportunities",
};

export function LeadBoard({
  leads,
  localToday,
  onInspect,
  onEdit,
  onDelete,
  onQuickUpdate,
}: LeadBoardProps) {
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [dragOverCol, setDragOverCol] = useState<LeadStatus | null>(null);

  async function handleDrop(targetStatus: LeadStatus) {
    setDragOverCol(null);
    if (draggingId === null) return;
    const lead = leads.find((l) => l.id === draggingId);
    setDraggingId(null);
    if (!lead || lead.status === targetStatus) return;

    await onQuickUpdate(
      lead.id,
      { status: targetStatus },
      `${lead.name} moved to ${targetStatus}`
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {LEAD_STATUSES.map((statusCol) => {
        const colLeads = leads.filter((l) => l.status === statusCol);
        const isDropTarget = dragOverCol === statusCol;

        return (
          <section
            key={statusCol}
            aria-label={`${statusCol} pipeline column`}
            onDragOver={(e) => {
              e.preventDefault();
              if (dragOverCol !== statusCol) setDragOverCol(statusCol);
            }}
            onDragLeave={() => {
              if (dragOverCol === statusCol) setDragOverCol(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              handleDrop(statusCol);
            }}
            className={`flex min-h-[260px] flex-col rounded-2xl border p-3 transition-colors ${
              isDropTarget
                ? "border-zinc-900 bg-zinc-100"
                : "border-zinc-200 bg-zinc-50/80"
            }`}
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${STATUS_DOT_STYLES[statusCol]}`}
                />
                <h3 className="text-sm font-semibold text-zinc-900">{statusCol}</h3>
                <span className="text-[11px] text-zinc-400">
                  {COLUMN_HINTS[statusCol]}
                </span>
              </div>
              <span className="rounded-full border border-zinc-200 bg-white px-2 py-0.5 text-xs font-semibold tabular-nums text-zinc-700">
                {colLeads.length}
              </span>
            </div>

            <div className="flex-1 space-y-2.5">
              {colLeads.length === 0 ? (
                <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white/50 px-3 text-center text-xs text-zinc-400">
                  Drop a lead here to mark {statusCol}
                </div>
              ) : (
                colLeads.map((lead) => {
                  const overdue = isLeadOverdue(lead, localToday);
                  const daysOverdue =
                    overdue && lead.follow_up_date
                      ? getDaysOverdue(lead.follow_up_date, localToday)
                      : 0;
                  const dateInfo = formatFollowUpLabel(lead.follow_up_date, localToday);

                  return (
                    <article
                      key={lead.id}
                      draggable
                      onDragStart={() => setDraggingId(lead.id)}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setDragOverCol(null);
                      }}
                      className={`group cursor-grab rounded-xl border bg-white p-3.5 shadow-2xs transition active:cursor-grabbing ${
                        draggingId === lead.id
                          ? "opacity-50"
                          : overdue
                          ? "border-red-200 hover:border-red-300"
                          : "border-zinc-200 hover:border-zinc-300"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onInspect(lead)}
                          className="flex min-w-0 items-center gap-2 text-left"
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-[11px] font-semibold text-zinc-700">
                            {getInitials(lead.name)}
                          </span>
                          <span className="truncate text-sm font-medium text-zinc-900 underline-offset-2 group-hover:underline">
                            {lead.name}
                          </span>
                        </button>

                        <div className="flex shrink-0 items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() => onEdit(lead)}
                            className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800"
                            title="Edit lead"
                            aria-label={`Edit ${lead.name}`}
                          >
                            <EditIcon className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(lead)}
                            className="rounded-md p-1 text-zinc-400 hover:bg-red-50 hover:text-red-700"
                            title="Hard delete lead"
                            aria-label={`Delete ${lead.name}`}
                          >
                            <TrashIcon className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-2 space-y-0.5 text-xs text-zinc-500">
                        {lead.email && <p className="truncate">{lead.email}</p>}
                        {lead.phone && <p className="font-mono">{lead.phone}</p>}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-2.5">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] ${
                            overdue ? "font-medium text-red-700" : "text-zinc-500"
                          }`}
                        >
                          <CalendarIcon className="h-3 w-3" />
                          {dateInfo.primary}
                        </span>

                        {overdue && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                            <AlertIcon className="h-2.5 w-2.5" />
                            Overdue{daysOverdue > 0 ? ` ${daysOverdue}d` : ""}
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
