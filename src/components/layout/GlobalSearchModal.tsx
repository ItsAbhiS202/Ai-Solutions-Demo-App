import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CornerDownLeft, Search, X } from 'lucide-react';
import { NAV_BY_ID, NAV_ITEMS } from '@/config/navigation';
import { GlobalSearchIndex } from '@/services/searchEngine';
import { useErpStore } from '@/store';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';

export interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function GlobalSearchModal({ open, onClose }: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const sales = useErpStore((s) => s.sales);
  const serviceOrders = useErpStore((s) => s.serviceOrders);
  const products = useErpStore((s) => s.products);
  const accounts = useErpStore((s) => s.accounts);
  const inquiries = useErpStore((s) => s.inquiries);
  const daybook = useErpStore((s) => s.daybook);
  const currency = useErpStore((s) => s.preferences.currency);
  const setActiveTab = useErpStore((s) => s.setActiveTab);

  const index = useMemo(
    () =>
      new GlobalSearchIndex({
        sales,
        serviceOrders,
        products,
        accounts,
        inquiries,
        daybook,
        currency,
      }),
    [sales, serviceOrders, products, accounts, inquiries, daybook, currency]
  );

  const matchedModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return NAV_ITEMS.slice(0, 6);
    return NAV_ITEMS.filter(
      (n) =>
        n.label.toLowerCase().includes(q) || n.description.toLowerCase().includes(q)
    );
  }, [query]);

  const recordResults = useMemo(() => index.search(query, 12), [index, query]);

  const combinedCount = matchedModules.length + recordResults.length;

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setSelectedIndex(0);
    window.setTimeout(() => inputRef.current?.focus(), 40);
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleSelectAt = (idx: number) => {
    if (idx < matchedModules.length) {
      setActiveTab(matchedModules[idx].id);
      onClose();
      return;
    }
    const rec = recordResults[idx - matchedModules.length];
    if (rec) {
      setActiveTab(rec.module);
      onClose();
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (combinedCount > 0 ? (prev + 1) % combinedCount : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          combinedCount > 0 ? (prev - 1 + combinedCount) % combinedCount : 0
        );
      } else if (e.key === 'Enter' && combinedCount > 0) {
        e.preventDefault();
        handleSelectAt(selectedIndex);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="no-print fixed inset-0 z-[var(--z-modal)] flex items-start justify-center px-4 pt-[10vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Global command search"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0 bg-[var(--bg-overlay)] backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ type: 'spring', stiffness: 460, damping: 36 }}
            className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-border-default bg-elevated shadow-modal"
          >
            {/* Input Bar */}
            <div className="flex items-center gap-3 border-b border-border-subtle px-5 py-4">
              <Search className="h-5 w-5 shrink-0 text-accent-600 dark:text-accent-500" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search invoices, orders, SKUs, contacts, leads, or jump to a module..."
                className="flex-1 bg-transparent text-sm text-heading placeholder:text-muted focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="rounded-lg p-1 text-muted hover:bg-sunken hover:text-heading"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <kbd className="rounded-lg border border-border-default bg-sunken px-2 py-0.5 font-mono text-[10px] font-medium text-muted">
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
              {combinedCount === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm font-semibold text-heading">No matching items</p>
                  <p className="mt-1 text-xs text-muted">
                    Try searching a customer name, invoice prefix, SKU, or module name.
                  </p>
                </div>
              ) : (
                <>
                  {matchedModules.length > 0 && (
                    <div>
                      <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                        Jump to Module
                      </p>
                      <div className="space-y-0.5">
                        {matchedModules.map((mod, idx) => {
                          const Icon = mod.icon;
                          const active = selectedIndex === idx;
                          return (
                            <button
                              key={mod.id}
                              type="button"
                              onMouseEnter={() => setSelectedIndex(idx)}
                              onClick={() => handleSelectAt(idx)}
                              className={cn(
                                'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                                active ? 'bg-accent-50 text-accent-700 dark:text-accent-500' : 'text-heading hover:bg-sunken'
                              )}
                            >
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sunken text-heading">
                                <Icon className="h-4 w-4" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold">{mod.label}</p>
                                <p className="truncate text-xs text-muted">{mod.description}</p>
                              </div>
                              <ArrowRight className={cn('h-4 w-4 shrink-0 transition-opacity', active ? 'opacity-100' : 'opacity-0')} />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {recordResults.length > 0 && (
                    <div>
                      <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                        Local Cache Records
                      </p>
                      <div className="space-y-0.5">
                        {recordResults.map((rec, i) => {
                          const globalIdx = matchedModules.length + i;
                          const active = selectedIndex === globalIdx;
                          const modMeta = NAV_BY_ID.get(rec.module);
                          const ModIcon = modMeta?.icon;
                          return (
                            <button
                              key={rec.key}
                              type="button"
                              onMouseEnter={() => setSelectedIndex(globalIdx)}
                              onClick={() => handleSelectAt(globalIdx)}
                              className={cn(
                                'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                                active ? 'bg-accent-50' : 'hover:bg-sunken'
                              )}
                            >
                              {ModIcon && (
                                <ModIcon className="h-4 w-4 shrink-0 text-muted" />
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-heading">
                                  {rec.title}
                                </p>
                                <p className="truncate text-xs text-muted tabular-nums">
                                  {rec.subtitle}
                                </p>
                              </div>
                              <Badge tone="neutral" className="capitalize">
                                {rec.badge}
                              </Badge>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex items-center justify-between border-t border-border-subtle bg-subtle px-5 py-2.5 text-[11px] text-muted">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-border-default bg-elevated px-1.5 py-0.5 font-mono text-[10px]">↑↓</kbd>
                  navigate
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-border-default bg-elevated px-1.5 py-0.5 font-mono text-[10px]">
                    <CornerDownLeft className="h-2.5 w-2.5" />
                  </kbd>
                  open
                </span>
              </div>
              <span>100% local MiniSearch index</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
