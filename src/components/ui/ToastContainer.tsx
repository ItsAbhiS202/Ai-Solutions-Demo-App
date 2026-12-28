import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useToastStore } from '@/store/useToastStore';
import type { ToastItem } from '@/types/erp';
import { cn } from '@/utils/cn';

const toneMap: Record<
  ToastItem['tone'],
  { icon: typeof CheckCircle2; ring: string; iconColor: string }
> = {
  success: {
    icon: CheckCircle2,
    ring: 'border-success-border',
    iconColor: 'text-success-solid',
  },
  error: {
    icon: AlertCircle,
    ring: 'border-danger-border',
    iconColor: 'text-danger-solid',
  },
  warning: {
    icon: AlertTriangle,
    ring: 'border-warning-border',
    iconColor: 'text-warning-solid',
  },
  info: {
    icon: Info,
    ring: 'border-info-border',
    iconColor: 'text-info-solid',
  },
};

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismissToast);

  return (
    <div
      className="no-print pointer-events-none fixed bottom-4 right-4 z-[var(--z-toast)] flex flex-col gap-2.5 w-full max-w-sm px-4 sm:px-0"
      aria-live="polite"
      aria-atomic="false"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const config = toneMap[toast.tone];
          const Icon = config.icon;
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className={cn(
                'pointer-events-auto flex items-start gap-3 rounded-2xl border bg-elevated px-4 py-3 shadow-popover',
                config.ring
              )}
            >
              <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', config.iconColor)} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-heading leading-snug">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-xs text-muted leading-snug">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-lg p-1 text-muted hover:bg-sunken hover:text-heading transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
