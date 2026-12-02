import type { Lead, LeadPayload, LeadStats, LeadStatus } from "../types/lead";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api"
).replace(/\/$/, "");

export type FieldErrors = Partial<Record<keyof LeadPayload | "non_field_errors", string>>;

export class ApiError extends Error {
  status: number;
  fieldErrors: FieldErrors;

  constructor(message: string, status: number, fieldErrors: FieldErrors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  let message = `Request failed with status ${response.status}`;
  const fieldErrors: FieldErrors = {};

  try {
    const data = (await response.json()) as Record<string, unknown>;
    if (typeof data.detail === "string") {
      message = data.detail;
    }
    for (const [key, value] of Object.entries(data)) {
      if (Array.isArray(value) && value.length > 0) {
        const firstMsg = String(value[0]);
        if (key === "non_field_errors") {
          fieldErrors.non_field_errors = firstMsg;
          message = firstMsg;
        } else if (
          key === "name" ||
          key === "email" ||
          key === "phone" ||
          key === "status" ||
          key === "follow_up_date"
        ) {
          fieldErrors[key] = firstMsg;
        }
      } else if (typeof value === "string" && key !== "detail") {
        if (key === "non_field_errors") {
          fieldErrors.non_field_errors = value;
          message = value;
        }
      }
    }
    if (Object.keys(fieldErrors).length > 0 && !fieldErrors.non_field_errors) {
      message = "Please fix the highlighted validation errors.";
    }
  } catch {
    // Response body was not JSON
  }

  return new ApiError(message, response.status, fieldErrors);
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
      ...init,
    });
  } catch {
    throw new ApiError(
      "Unable to reach the server. Please check that the backend is running.",
      0
    );
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}

export function fetchLeads(search: string, statusFilter: string): Promise<Lead[]> {
  const params = new URLSearchParams();
  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    params.set("search", trimmedSearch);
  }
  if (statusFilter && statusFilter !== "All") {
    params.set("status", statusFilter);
  }
  const query = params.toString();
  return requestJson<Lead[]>(`/leads/${query ? `?${query}` : ""}`);
}

export function fetchLeadStats(): Promise<LeadStats> {
  return requestJson<LeadStats>("/leads/stats/");
}

export function createLead(payload: LeadPayload): Promise<Lead> {
  return requestJson<Lead>("/leads/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateLead(id: number, payload: LeadPayload): Promise<Lead> {
  return requestJson<Lead>(`/leads/${id}/`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function patchLead(
  id: number,
  payload: Partial<LeadPayload> & { status?: LeadStatus }
): Promise<Lead> {
  return requestJson<Lead>(`/leads/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteLead(id: number): Promise<void> {
  return requestJson<void>(`/leads/${id}/`, {
    method: "DELETE",
  });
}

export function bulkDeleteLeads(ids: number[]): Promise<{ deleted: number }> {
  return requestJson<{ deleted: number }>("/leads/bulk-delete/", {
    method: "POST",
    body: JSON.stringify({ ids }),
  });
}
