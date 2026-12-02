import { AlertIcon, CheckIcon, XIcon } from "./Icons";

export interface ToastItem {
  id: number;
  message: string;
  tone: "neutral" | "danger";
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`pointer-events-auto flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm shadow-lg transition-all ${
            toast.tone === "danger"
              ? "border-red-800 bg-red-700 text-white"
              : "border-zinc-800 bg-zinc-900 text-zinc-50"
          }`}
        >
          {toast.tone === "danger" ? (
            <AlertIcon className="h-4 w-4 shrink-0" />
          ) : (
            <CheckIcon className="h-4 w-4 shrink-0 text-zinc-300" />
          )}
          <span className="flex-1 leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="rounded p-0.5 opacity-70 hover:bg-white/10 hover:opacity-100"
            aria-label="Dismiss notification"
          >
            <XIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
