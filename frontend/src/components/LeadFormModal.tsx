import { useEffect, useState, type FormEvent } from "react";
import { ApiError, type FieldErrors } from "../api/leads";
import { LEAD_STATUSES, type Lead, type LeadPayload, type LeadStatus } from "../types/lead";
import { addDaysToYYYYMMDD, getLocalTodayYYYYMMDD } from "../utils/date";
import { TrashIcon, XIcon } from "./Icons";

interface LeadFormModalProps {
  isOpen: boolean;
  editingLead: Lead | null;
  onClose: () => void;
  onSubmit: (payload: LeadPayload, editingId: number | null) => Promise<void>;
  onRequestDelete?: (lead: Lead) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LeadFormModal({
  isOpen,
  editingLead,
  onClose,
  onSubmit,
  onRequestDelete,
}: LeadFormModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<LeadStatus>("New");
  const [followUpDate, setFollowUpDate] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const localToday = getLocalTodayYYYYMMDD();

  useEffect(() => {
    if (!isOpen) return;
    if (editingLead) {
      setName(editingLead.name);
      setEmail(editingLead.email ?? "");
      setPhone(editingLead.phone ?? "");
      setStatus(editingLead.status);
      setFollowUpDate(editingLead.follow_up_date ?? "");
    } else {
      setName("");
      setEmail("");
      setPhone("");
      setStatus("New");
      setFollowUpDate("");
    }
    setErrors({});
    setSubmitError(null);
    setIsSaving(false);
  }, [isOpen, editingLead]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSaving) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen) {
    return null;
  }

  function validateClient(): FieldErrors {
    const nextErrors: FieldErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      nextErrors.name = "Customer name is required.";
    }
    if (trimmedEmail && !EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!trimmedEmail && !trimmedPhone) {
      nextErrors.non_field_errors = "Provide at least an email address or a phone number.";
    }
    return nextErrors;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isSaving) return;

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      setSubmitError(clientErrors.non_field_errors ?? null);
      return;
    }

    const payload: LeadPayload = {
      name: name.trim(),
      email: email.trim() || null,
      phone: phone.trim() || null,
      status,
      follow_up_date: followUpDate.trim() || null,
    };

    setIsSaving(true);
    setErrors({});
    setSubmitError(null);

    try {
      await onSubmit(payload, editingLead ? editingLead.id : null);
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fieldErrors);
        setSubmitError(err.message);
      } else {
        setSubmitError("An unexpected error occurred while saving the lead.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  const dateShortcuts = [
    { label: "Today", value: localToday },
    { label: "Tomorrow", value: addDaysToYYYYMMDD(localToday, 1) },
    { label: "+3d", value: addDaysToYYYYMMDD(localToday, 3) },
    { label: "+1w", value: addDaysToYYYYMMDD(localToday, 7) },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-form-title"
      onClick={() => {
        if (!isSaving) onClose();
      }}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-200 pb-3.5">
          <div>
            <h2 id="lead-form-title" className="text-lg font-semibold text-zinc-900">
              {editingLead ? "Edit Lead" : "New Customer Lead"}
            </h2>
            <p className="text-xs text-zinc-500">
              {editingLead
                ? "Update customer details, pipeline stage, or follow-up date."
                : "Record an enquiry with at least one contact method."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:opacity-50"
            aria-label="Close form"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          {submitError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
            >
              {submitError}
            </div>
          )}

          <div>
            <label htmlFor="lead-name" className="block text-sm font-medium text-zinc-800">
              Customer Name <span className="text-red-600">*</span>
            </label>
            <input
              id="lead-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={Boolean(errors.name)}
              className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-2xs transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none"
              placeholder="e.g. Jane Doe"
              autoFocus
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600">{errors.name}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="lead-email" className="block text-sm font-medium text-zinc-800">
                Email
              </label>
              <input
                id="lead-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(errors.email)}
                className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-2xs transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none"
                placeholder="jane@example.com"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="lead-phone" className="block text-sm font-medium text-zinc-800">
                Phone
              </label>
              <input
                id="lead-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                aria-invalid={Boolean(errors.phone)}
                className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm text-zinc-900 shadow-2xs transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none"
                placeholder="e.g. 0412345678"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
              )}
            </div>
          </div>

          <p className="text-xs text-zinc-500">
            At least one of Email or Phone is required.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="lead-status" className="block text-sm font-medium text-zinc-800">
                Status
              </label>
              <select
                id="lead-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as LeadStatus)}
                aria-invalid={Boolean(errors.status)}
                className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-2xs transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none"
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {errors.status && (
                <p className="mt-1 text-xs text-red-600">{errors.status}</p>
              )}
            </div>

            <div>
              <label htmlFor="lead-follow-up-date" className="block text-sm font-medium text-zinc-800">
                Follow-Up Date
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  id="lead-follow-up-date"
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  aria-invalid={Boolean(errors.follow_up_date)}
                  className="block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-2xs transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none"
                />
                {followUpDate && (
                  <button
                    type="button"
                    onClick={() => setFollowUpDate("")}
                    className="rounded-lg border border-zinc-300 px-2.5 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-zinc-900"
                    title="Clear follow-up date"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {dateShortcuts.map((shortcut) => (
                  <button
                    key={shortcut.label}
                    type="button"
                    onClick={() => setFollowUpDate(shortcut.value)}
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                      followUpDate === shortcut.value
                        ? "border-blue-500 bg-blue-500 text-white"
                        : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100"
                    }`}
                  >
                    {shortcut.label}
                  </button>
                ))}
              </div>
              {errors.follow_up_date && (
                <p className="mt-1 text-xs text-red-600">{errors.follow_up_date}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-zinc-200 pt-4">
            <div>
              {editingLead && onRequestDelete && (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => onRequestDelete(editingLead)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-700 transition hover:border-red-300 hover:bg-red-50 disabled:opacity-50"
                >
                  <TrashIcon className="h-3.5 w-3.5" />
                  Hard Delete
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={isSaving}
                className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? "Saving..." : editingLead ? "Save Changes" : "Create Lead"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
