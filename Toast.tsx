import { X } from 'lucide-react';
import { ToastMessage } from '../types/cricket';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}

const TONE_STYLES: Record<ToastMessage['tone'], string> = {
  info: 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#171c26] text-slate-900 dark:text-slate-100',
  success:
    'border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/90 text-emerald-900 dark:text-emerald-200',
  warning:
    'border-amber-500/50 bg-amber-50 dark:bg-amber-950/90 text-amber-950 dark:text-amber-200',
  error:
    'border-rose-500/50 bg-rose-50 dark:bg-rose-950/90 text-rose-950 dark:text-rose-200',
};

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm font-medium shadow-lg transition-transform duration-150 ${TONE_STYLES[toast.tone]}`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="shrink-0 p-1 rounded-md opacity-70 hover:opacity-100 transition-opacity"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
