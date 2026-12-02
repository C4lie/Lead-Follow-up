import type { Lead } from "../types/lead";

/**
 * Returns the user's current local calendar date as YYYY-MM-DD.
 * Uses local year/month/day rather than UTC conversion.
 */
export function getLocalTodayYYYYMMDD(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Adds a signed number of calendar days to a YYYY-MM-DD string safely in local time.
 */
export function addDaysToYYYYMMDD(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d + days);
  return getLocalTodayYYYYMMDD(dt);
}

/**
 * Returns the positive number of calendar days a date is strictly before localToday.
 */
export function getDaysOverdue(followUpDate: string, localToday: string): number {
  if (followUpDate >= localToday) return 0;
  const [fy, fm, fd] = followUpDate.split("-").map(Number);
  const [ty, tm, td] = localToday.split("-").map(Number);
  const fUtc = Date.UTC(fy, fm - 1, fd);
  const tUtc = Date.UTC(ty, tm - 1, td);
  return Math.max(0, Math.round((tUtc - fUtc) / (1000 * 60 * 60 * 24)));
}

/**
 * Formats a YYYY-MM-DD date into a friendly relative + readable label.
 */
export function formatFollowUpLabel(dateStr: string | null, localToday: string): {
  primary: string;
  secondary: string | null;
} {
  if (!dateStr) {
    return { primary: "Not scheduled", secondary: null };
  }

  const tomorrow = addDaysToYYYYMMDD(localToday, 1);
  const yesterday = addDaysToYYYYMMDD(localToday, -1);

  const [y, m, d] = dateStr.split("-").map(Number);
  const formatted = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(y, m - 1, d));

  if (dateStr === localToday) {
    return { primary: "Today", secondary: formatted };
  }
  if (dateStr === tomorrow) {
    return { primary: "Tomorrow", secondary: formatted };
  }
  if (dateStr === yesterday) {
    return { primary: "Yesterday", secondary: formatted };
  }

  return { primary: formatted, secondary: dateStr };
}

export function formatDateTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(dt);
}

/**
 * A lead is overdue iff status is New or Contacted, follow_up_date is non-null,
 * and follow_up_date is strictly earlier than the user's local calendar date.
 */
export function isLeadOverdue(
  lead: Pick<Lead, "status" | "follow_up_date">,
  localToday: string
): boolean {
  if (lead.status !== "New" && lead.status !== "Contacted") {
    return false;
  }
  if (!lead.follow_up_date) {
    return false;
  }
  return lead.follow_up_date < localToday;
}

/**
 * Milliseconds until the next local midnight (+1s buffer).
 */
export function msUntilLocalMidnight(now: Date = new Date()): number {
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    1,
    0
  );
  return Math.max(1000, nextMidnight.getTime() - now.getTime());
}
