import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Pencil,
  Plus,
  Trash2,
  Wallet,
} from 'lucide-react';
import { ConfirmDialog, FilterToolbar, StatTile } from '@/components/patterns';
import { Badge, Button, Card, CopyableValue, EmptyState } from '@/components/ui';
import { DaybookEntryModal } from './DaybookEntryModal';
import { useErpStore, notify } from '@/store';
import type { DaybookDirection, DaybookEntry } from '@/types/erp';
import { daysAgoIso, formatCurrency, formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';

type DatePreset = 'all' | 'today' | '7d' | '30d';

export function DaybookPage() {
  const daybook = useErpStore((s) => s.daybook);
  const currency = useErpStore((s) => s.preferences.currency);
  const upsertDaybookEntry = useErpStore((s) => s.upsertDaybookEntry);
  const deleteDaybookEntry = useErpStore((s) => s.deleteDaybookEntry);

  const [search, setSearch] = useState('');
  const [directionFilter, setDirectionFilter] = useState<'all' | DaybookDirection>('all');
  const [preset, setPreset] = useState<DatePreset>('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<DaybookEntry | null>(null);
  const [pendingDelete, setPendingDelete] = useState<DaybookEntry | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const minDate =
      preset === 'today'
        ? daysAgoIso(0)
        : preset === '7d'
          ? daysAgoIso(7)
          : preset === '30d'
            ? daysAgoIso(30)
            : '';

    return daybook.filter((entry) => {
      if (directionFilter !== 'all' && entry.direction !== directionFilter) return false;
      if (minDate && entry.date < minDate) return false;
      if (!q) return true;
      return (
        entry.description.toLowerCase().includes(q) ||
        entry.partyName.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        (entry.referenceNo ?? '').toLowerCase().includes(q)
      );
    });
  }, [daybook, search, directionFilter, preset]);

  const totals = useMemo(() => {
    let inflow = 0;
    let outflow = 0;
    for (const e of filtered) {
      if (e.direction === 'inflow') inflow += e.amount;
      else outflow += e.amount;
    }
    return { inflow, outflow, net: inflow - outflow };
  }, [filtered]);

  const groupedByDate = useMemo(() => {
    const map = new Map<string, DaybookEntry[]>();
    for (const entry of filtered) {
      const list = map.get(entry.date) ?? [];
      list.push(entry);
      map.set(entry.date, list);
    }
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const handleSave = async (entry: DaybookEntry) => {
    await upsertDaybookEntry(entry);
    notify.success(editing ? 'Entry updated' : 'Entry logged', entry.description);
    setEditing(null);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    await deleteDaybookEntry(pendingDelete.id);
    notify.info('Moved to Recycle Bin', pendingDelete.description);
    setPendingDelete(null);
  };

  return (
    <div className="space-y-5">
      {/* KPI Tiles */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile
          label="Cash Inflows"
          value={totals.inflow}
          copyValue={totals.inflow.toFixed(2)}
          format={(v) => formatCurrency(v, currency)}
          subtitle={`${filtered.filter((e) => e.direction === 'inflow').length} receipts`}
          tone="success"
          icon={<ArrowDownLeft className="h-5 w-5" />}
        />
        <StatTile
          label="Cash Outflows"
          value={totals.outflow}
          copyValue={totals.outflow.toFixed(2)}
          format={(v) => formatCurrency(v, currency)}
          subtitle={`${filtered.filter((e) => e.direction === 'outflow').length} payouts`}
          tone="danger"
          icon={<ArrowUpRight className="h-5 w-5" />}
        />
        <StatTile
          label="Net Period Balance"
          value={totals.net}
          copyValue={totals.net.toFixed(2)}
          format={(v) => formatCurrency(v, currency)}
          subtitle={`${filtered.length} matching entries`}
          tone={totals.net >= 0 ? 'accent' : 'warning'}
          icon={<Wallet className="h-5 w-5" />}
        />
      </div>

      {/* Filters */}
      <FilterToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search description, party, category, ref..."
        filters={
          <>
            <div className="inline-flex rounded-xl border border-border-default bg-subtle p-1">
              {(['all', 'inflow', 'outflow'] as const).map((dir) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => setDirectionFilter(dir)}
                  className={cn(
                    'rounded-lg px-2.5 py-1.5 text-xs font-semibold capitalize transition-colors',
                    directionFilter === dir
                      ? 'bg-elevated text-heading shadow-sm'
                      : 'text-muted hover:text-heading'
                  )}
                >
                  {dir}
                </button>
              ))}
            </div>
            <div className="inline-flex rounded-xl border border-border-default bg-subtle p-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'today', label: 'Today' },
                  { id: '7d', label: '7D' },
                  { id: '30d', label: '30D' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPreset(p.id)}
                  className={cn(
                    'rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors',
                    preset === p.id
                      ? 'bg-elevated text-heading shadow-sm'
                      : 'text-muted hover:text-heading'
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </>
        }
        actions={
          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditing(null);
              setEditorOpen(true);
            }}
          >
            Log Entry
          </Button>
        }
      />

      {/* Grouped Journal List */}
      {groupedByDate.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="No journal entries match your filters"
          description="Try widening the date range or clearing your search, or log a new cash entry right away."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setSearch('');
                  setDirectionFilter('all');
                  setPreset('all');
                }}
              >
                Reset Filters
              </Button>
              <Button
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => {
                  setEditing(null);
                  setEditorOpen(true);
                }}
              >
                Log Entry
              </Button>
            </div>
          }
        />
      ) : (
        <div className="space-y-4">
          {groupedByDate.map(([dateKey, entries]) => {
            const dayNet = entries.reduce(
              (acc, e) => acc + (e.direction === 'inflow' ? e.amount : -e.amount),
              0
            );
            return (
              <Card key={dateKey} padding="none" className="overflow-hidden">
                <div className="flex items-center justify-between gap-3 border-b border-border-subtle bg-subtle px-5 py-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-heading">
                    <Calendar className="h-3.5 w-3.5 text-accent-600 dark:text-accent-500" />
                    <span>{formatDate(dateKey)}</span>
                    <Badge tone="neutral">{entries.length}</Badge>
                  </div>
                  <span
                    className={cn(
                      'font-mono text-xs font-bold tabular-nums',
                      dayNet >= 0 ? 'text-success-text' : 'text-danger-text'
                    )}
                  >
                    {dayNet >= 0 ? '+' : ''}
                    {formatCurrency(dayNet, currency)}
                  </span>
                </div>

                <div className="divide-y divide-border-subtle">
                  {entries.map((entry) => {
                    const isIn = entry.direction === 'inflow';
                    return (
                      <div
                        key={entry.id}
                        className="flex flex-col gap-3 px-5 py-3.5 transition-colors hover:bg-subtle/70 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div
                            className={cn(
                              'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                              isIn
                                ? 'bg-success-bg text-success-solid'
                                : 'bg-danger-bg text-danger-solid'
                            )}
                          >
                            {isIn ? (
                              <ArrowDownLeft className="h-4 w-4" />
                            ) : (
                              <ArrowUpRight className="h-4 w-4" />
                            )}
                          </div>
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-sm font-semibold text-heading leading-snug">
                              {entry.description}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                              <span>{entry.partyName}</span>
                              <span>•</span>
                              <span className="capitalize">{entry.method}</span>
                              <span>•</span>
                              <span className="tabular-nums">{entry.time}</span>
                              {entry.referenceNo && (
                                <Badge tone="neutral" className="font-mono text-[10px]">
                                  {entry.referenceNo}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 sm:justify-end shrink-0">
                          <Badge tone={isIn ? 'success' : 'danger'}>{entry.category}</Badge>
                          <CopyableValue value={entry.amount.toFixed(2)} label={entry.description}>
                            <span
                              className={cn(
                                'font-mono text-sm font-bold tabular-nums min-w-[92px] text-right inline-block',
                                isIn ? 'text-success-text' : 'text-danger-text'
                              )}
                            >
                              {isIn ? '+' : '−'}
                              {formatCurrency(entry.amount, currency)}
                            </span>
                          </CopyableValue>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              aria-label="Edit entry"
                              onClick={() => {
                                setEditing(entry);
                                setEditorOpen(true);
                              }}
                              className="rounded-lg p-1.5 text-muted hover:bg-sunken hover:text-heading transition-colors"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Delete entry"
                              onClick={() => setPendingDelete(entry)}
                              className="rounded-lg p-1.5 text-muted hover:bg-danger-bg hover:text-danger-text transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <DaybookEntryModal
        open={editorOpen}
        onClose={() => {
          setEditorOpen(false);
          setEditing(null);
        }}
        initial={editing}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
        title="Move entry to Recycle Bin?"
        description={`"${pendingDelete?.description ?? ''}" will be removed from the Daybook. You can restore it anytime from Settings → Recycle Bin.`}
        confirmLabel="Move to Bin"
      />
    </div>
  );
}
