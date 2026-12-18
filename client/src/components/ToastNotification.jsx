import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../hooks/useToast';

const TOAST_STYLES = {
  success: {
    container: 'border-emerald-200 bg-white text-navy',
    accent: 'bg-emerald-600',
    iconWrap: 'bg-emerald-50 text-emerald-700',
    Icon: CheckCircle2,
  },
  error: {
    container: 'border-red-200 bg-white text-navy',
    accent: 'bg-red-600',
    iconWrap: 'bg-red-50 text-red-700',
    Icon: AlertCircle,
  },
  warning: {
    container: 'border-amber-200 bg-white text-navy',
    accent: 'bg-amber-500',
    iconWrap: 'bg-amber-50 text-amber-700',
    Icon: AlertTriangle,
  },
  info: {
    container: 'border-sapphire/25 bg-white text-navy',
    accent: 'bg-sapphire',
    iconWrap: 'bg-sapphire-soft text-sapphire',
    Icon: Info,
  },
};

export default function ToastNotification() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="no-print pointer-events-none fixed right-4 top-20 z-50 flex w-full max-w-sm flex-col gap-3 sm:right-6"
      role="region"
      aria-label="Notifikasi"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
        const { Icon } = style;

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto relative overflow-hidden rounded-xl border shadow-lg transition-all duration-200 ${style.container}`}
            role="status"
          >
            <div className={`absolute inset-y-0 left-0 w-1 ${style.accent}`} />
            <div className="flex items-start gap-3 p-3.5 pl-4">
              <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${style.iconWrap}`}>
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                {toast.title && (
                  <p className="text-sm font-semibold text-navy">{toast.title}</p>
                )}
                {toast.message && (
                  <p className="mt-0.5 text-xs leading-relaxed text-navy-muted">{toast.message}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="rounded-lg p-1 text-navy-muted transition hover:bg-cream hover:text-navy"
                aria-label="Tutup notifikasi"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
