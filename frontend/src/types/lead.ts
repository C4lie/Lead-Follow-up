export const LEAD_STATUSES = ["New", "Contacted", "Won", "Lost"] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export interface Lead {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  status: LeadStatus;
  follow_up_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeadPayload {
  name: string;
  email: string | null;
  phone: string | null;
  status: LeadStatus;
  follow_up_date: string | null;
}

export interface LeadStats {
  total: number;
  new: number;
  contacted: number;
  won: number;
  lost: number;
  overdue: number;
}
