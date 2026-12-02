import type { LeadStatus } from "../types/lead";

export const STATUS_PILL_STYLES: Record<LeadStatus, string> = {
  New: "border-sky-200 bg-sky-50 text-sky-900",
  Contacted: "border-yellow-200 bg-yellow-50 text-yellow-900",
  Won: "border-emerald-200 bg-emerald-50 text-emerald-900",
  Lost: "border-rose-200 bg-rose-50 text-rose-900",
};

export const STATUS_DOT_STYLES: Record<LeadStatus, string> = {
  New: "bg-sky-400",
  Contacted: "bg-yellow-400",
  Won: "bg-emerald-400",
  Lost: "bg-rose-400",
};

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
