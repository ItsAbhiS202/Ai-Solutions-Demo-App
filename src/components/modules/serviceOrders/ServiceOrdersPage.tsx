import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  LayoutGrid,
  List,
  Paperclip,
  Pencil,
  Plus,
  Printer,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { ConfirmDialog, FilterToolbar, StatTile } from '@/components/patterns';
import { Badge, Button, Card, EmptyState } from '@/components/ui';
import { ORDER_STAGES, ServiceOrderModal } from './ServiceOrderModal';
import { PrintableOrderSlipModal } from './PrintableOrderSlipModal';
import { useErpStore, notify } from '@/store';
import type { OrderPriority, ServiceOrder, ServiceOrderStatus } from '@/types/erp';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const PRIORITY_TONE: Record<OrderPriority, 'neutral' | 'info' | 'warning' | 'danger'> = {
  low: 'neutral',
  normal: 'info',
  high: 'warning',
  urgent: 'danger',
};

const NEXT_STAGE: Partial<Record<ServiceOrderStatus, ServiceOrderStatus>> = {
  received: 'in_progress',
  in_progress: 'awaiting_approval',
  awaiting_approval: 'ready',
  ready: 'completed',
};

export function ServiceOrdersPage() {
  const orders = useErpStore((s) => s.serviceOrders);
  const currency = useErpStore((s) => s.preferences.currency);
  const upsertServiceOrder = useErpStore((s) => s.upsertServiceOrder);
  const updateOrderStatus = useErpStore((s) => s.updateOrderStatus);
  const deleteServiceOrder = useErpStore((s) => s.deleteServiceOrder);

  const [view, setView] = useState<'board' | 'list'>('board');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | OrderPriority>('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceOrder | null>(null);
  const [slipOrder, setSlipOrder] = useState<ServiceOrder | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ServiceOrder | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (priorityFilter !== 'all' && o.priority !== priorityFilter) return false;
      if (!q) return true;
      return (
        o.orderNo.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.subject.toLowerCase().includes(q) ||
        o.referenceCode.toLowerCase().includes(q) ||
        o.assignedTo.toLowerCase().includes(q)
      );
    });
  }, [orders, search, priorityFilter]);

  const metrics = useMemo(() => {
    const active = filtered.filter((o) => o.status !== 'completed').length;
    const ready = filtered.filter((o) => o.status === 'ready').length;
    const urgent = filtered.filter((o) => o.priority === 'urgent' && o.status !== 'completed').length;
    const completed = filtered.filter((o) => o.status === 'completed').length;
    return { active, ready, urgent, completed };
  }, [filtered]);

  const handleSave = async (order: ServiceOrder) => {
    await upsertServiceOrder(order);
    notify.success(editing ? 'Order updated' : 'Order created', order.orderNo);
    setEditing(null);
  };

  const handleAdvance = async (order: ServiceOrder) => {
    const next = NEXT_STAGE[order.status];
    if (!next) return;
    await updateOrderStatus(order.id, next);
    const label = ORDER_STAGES.find((s) => s.id === next)?.label ?? next;
    notify.success(`${order.orderNo} updated`, `Moved to ${label}`);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    await deleteServiceOrder(pendingDelete.id);
    notify.info('Moved to Recycle Bin', pendingDelete.orderNo);
    setPendingDelete(null);
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Active Orders"
          value={metrics.active}
          subtitle="Currently in pipeline"
          tone="accent"
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <StatTile
          label="Ready for Handover"
          value={metrics.ready}
          subtitle="Awaiting client pickup"
          tone="info"
          icon={<Clock className="h-5 w-5" />}
        />
        <StatTile
          label="Urgent Open"
          value={metrics.urgent}
          subtitle="Needs immediate attention"
          tone={metrics.urgent > 0 ? 'danger' : 'success'}
          icon={<AlertCircle className="h-5 w-5" />}
        />
        <StatTile
          label="Completed"
          value={metrics.completed}
          subtitle="Signed off orders"
          tone="success"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
      </div>

      <FilterToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search order #, subject, ref, client..."
        filters={
          <>
            <div className="inline-flex rounded-xl border border-border-default bg-subtle p-1">
              {(['all', 'urgent', 'high', 'normal', 'low'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriorityFilter(p)}
                  className={cn(
                    'rounded-lg px-2.5 py-1.5 text-xs font-semibold capitalize transition-colors',
                    priorityFilter === p
                      ? 'bg-elevated text-heading shadow-sm'
                      : 'text-muted hover:text-heading'
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
            <div className="inline-flex rounded-xl border border-border-default bg-subtle p-1">
              {[
                { id: 'board' as const, label: 'Board', icon: LayoutGrid },
                { id: 'list' as const, label: 'List', icon: List },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = view === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setView(opt.id)}
                    className={cn(
                      'relative inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors',
                      active ? 'text-heading' : 'text-muted hover:text-heading'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="ordersViewPill"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                        className="absolute inset-0 rounded-lg bg-elevated shadow-sm"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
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
            New Order
          </Button>
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title="No service orders match"
          description="Clear filters or create a new generic work order with parts, labor, and local photo attachments."
          action={
            <Button
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setEditing(null);
                setEditorOpen(true);
              }}
            >
              Create Order
            </Button>
          }
        />
      ) : view === 'board' ? (
        <div className="flex gap-4 overflow-x-auto pb-3">
          {ORDER_STAGES.map((stage) => {
            const colOrders = filtered.filter((o) => o.status === stage.id);
            const nextStage = NEXT_STAGE[stage.id];
            return (
              <div
                key={stage.id}
                className="flex w-[285px] shrink-0 flex-col gap-3 rounded-2xl border border-border-default bg-subtle p-3"
              >
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-heading">{stage.label}</span>
                  <Badge tone="neutral">{colOrders.length}</Badge>
                </div>

                <div className="flex flex-col gap-2.5">
                  {colOrders.map((order) => (
                    <Card key={order.id} padding="sm" className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-accent-600 dark:text-accent-500">
                          {order.orderNo}
                        </span>
                        <Badge tone={PRIORITY_TONE[order.priority]} className="capitalize text-[10px]">
                          {order.priority}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-heading leading-snug">
                          {order.subject}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">{order.customerName}</p>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-muted">
                        <span className="font-mono font-semibold text-heading tabular-nums">
                          {formatCurrency(order.estimatedTotal, currency)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          {order.attachmentIds.length > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-accent-600 dark:text-accent-500">
                              <Paperclip className="h-3 w-3" />
                              {order.attachmentIds.length}
                            </span>
                          )}
                          <span>Due {formatDate(order.promisedDate)}</span>
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-t border-border-subtle pt-2">
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => setSlipOrder(order)}
                            aria-label="Print order slip"
                            className="rounded-lg p-1 text-muted hover:bg-sunken hover:text-heading"
                          >
                            <Printer className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(order);
                              setEditorOpen(true);
                            }}
                            aria-label="Edit order"
                            className="rounded-lg p-1 text-muted hover:bg-sunken hover:text-heading"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(order)}
                            aria-label="Delete order"
                            className="rounded-lg p-1 text-muted hover:bg-danger-bg hover:text-danger-text"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        {nextStage && (
                          <button
                            type="button"
                            onClick={() => void handleAdvance(order)}
                            className="inline-flex items-center gap-1 rounded-lg bg-accent-50 px-2 py-1 text-[11px] font-semibold text-accent-700 hover:bg-accent-100 dark:text-accent-500"
                          >
                            Advance
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </Card>
                  ))}
                  {colOrders.length === 0 && (
                    <div className="rounded-xl border border-dashed border-border-default px-3 py-6 text-center text-[11px] text-muted">
                      No orders in {stage.label}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle bg-subtle text-[11px] font-semibold uppercase tracking-wider text-muted">
                  <th className="px-5 py-3">Order</th>
                  <th className="px-4 py-3">Subject &amp; Client</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3 text-right">Estimate</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-subtle/70 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-mono text-xs font-bold text-heading">{order.orderNo}</p>
                      <p className="text-[11px] text-muted">{order.referenceCode}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-heading">{order.subject}</p>
                      <p className="text-xs text-muted">
                        {order.customerName} · {order.assignedTo}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone="info" className="capitalize">
                        {order.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={PRIORITY_TONE[order.priority]} className="capitalize">
                        {order.priority}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-bold text-heading tabular-nums">
                      {formatCurrency(order.estimatedTotal, currency)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        {NEXT_STAGE[order.status] && (
                          <button
                            type="button"
                            onClick={() => void handleAdvance(order)}
                            className="rounded-lg px-2 py-1 text-[11px] font-semibold text-accent-700 hover:bg-accent-50 dark:text-accent-500"
                          >
                            Advance →
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setSlipOrder(order)}
                          aria-label="Print slip"
                          className="rounded-lg p-1.5 text-muted hover:bg-sunken hover:text-heading"
                        >
                          <Printer className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(order);
                            setEditorOpen(true);
                          }}
                          aria-label="Edit order"
                          className="rounded-lg p-1.5 text-muted hover:bg-sunken hover:text-heading"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(order)}
                          aria-label="Delete order"
                          className="rounded-lg p-1.5 text-muted hover:bg-danger-bg hover:text-danger-text"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ServiceOrderModal
        open={editorOpen}
        onClose={() => {
          setEditorOpen(false);
          setEditing(null);
        }}
        initial={editing}
        onSave={handleSave}
      />

      <PrintableOrderSlipModal order={slipOrder} onClose={() => setSlipOrder(null)} />

      <ConfirmDialog
        open={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
        title="Move order to Recycle Bin?"
        description={`${pendingDelete?.orderNo ?? ''} will be removed from Service Orders. Restore it anytime from Settings → Recycle Bin.`}
        confirmLabel="Move to Bin"
      />
    </div>
  );
}
