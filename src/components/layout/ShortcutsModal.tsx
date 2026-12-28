import { Modal } from '@/components/ui';
import { SHORTCUT_GROUPS } from '@/hooks/useKeyboardShortcuts';

export interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Keyboard Shortcuts"
      description="Navigate and control the entire demo workspace without touching the mouse."
      size="lg"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {SHORTCUT_GROUPS.map((group) => (
          <div key={group.title} className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
              {group.title}
            </h3>
            <div className="space-y-1.5 rounded-2xl border border-border-subtle bg-subtle p-3">
              {group.items.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 py-1 text-xs"
                >
                  <span className="text-body">{item.label}</span>
                  <div className="flex shrink-0 items-center gap-1">
                    {item.keys.map((k) => (
                      <kbd
                        key={k}
                        className="rounded-md border border-border-default bg-elevated px-1.5 py-0.5 font-mono text-[10px] font-semibold text-heading shadow-xs"
                      >
                        {k}
                      </kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
