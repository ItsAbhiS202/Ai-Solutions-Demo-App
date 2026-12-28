import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarClock,
  ClipboardList,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Receipt,
  Trash2,
  TrendingUp,
  Trophy,
  UserPlus,
} from 'lucide-react';
import { ConfirmDialog, FilterToolbar, StatTile } from '@/components/patterns';
import { Badge, Button, Card, EmptyState } from '@/components/ui';
import { INQUIRY_STAGES, InquiryEditorModal } from './InquiryEditorModal';
import { useErpStore, notify } from '@/store';
import type { Inquiry, InquiryStage } from '@/types/erp';
import {
  createId,
  daysAgoIso,
  formatCurrency,
  formatDate,
  nextSequenceNumber,
  todayIsoDate,
} from '@/utils/formatters';
import { calculateInvoiceTotals } from '@/utils/invoiceMath';
import { cn } from '@/utils/cn';

const STAGE_TONE: Record<InquiryStage, 'accent' | 'info' | 'warning' | 'success' | 'neutral'> = {
  new: 'accent',
  contacted: 'info',
  quoted: 'warning',
  won: 'success',
  lost: 'neutral',
};

export function InquiriesPage() {
  const inquiries = useErpStore((s) => s.inquiries);
  const salesCount = useErpStore((s) => s.sales.length);
  const ordersCount = useErpStore((s) => s.serviceOrders.length);
  const prefs = useErpStore((s) => s.preferences);
  const upsertInquiry = useErpStore((s) => s.upsertInquiry);
  const deleteInquiry = useErpStore((s) => s.deleteInquiry);
  const upsertSale = useErpStore((s) => s.upsertSale);
  const upsertServiceOrder = useErpStore((s) => s.upsertServiceOrder);
  const setActiveTab = useErpStore((s) => s.setActiveTab);

  const [view, setView] = useState<'board' | 'list'>('board');
  const [search, setSearch] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Inquiry | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Inquiry | null>(null);

  const today = todayIsoDate();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (!q) return true;
      return (
        inq.name.toLowerCase().includes(q) ||
        inq.topic.toLowerCase().includes(q) ||
        inq.source.toLowerCase().includes(q) ||
        inq.phone.toLowerCase().includes(q)
      );
    });
  }, [inquiries, search]);

  const metrics = useMemo(() => {
    const open = inquiries.filter((i) => i.stage !== 'won' && i.stage !== 'lost');
    const pipelineValue = open.reduce((sum, i) => sum + i.estimatedValue, 0);
    const dueFollowUps = open.filter((i) => i.followUpDate && i.followUpDate <= today).length;
    const won = inquiries.filter((i) => i.stage === 'won').length;
    const closed = won + inquiries.filter((i) => i.stage === 'lost').length;
    const rate = closed > 0 ? Math.round((won / closed) * 100) : 0;
    return { openCount: open.length, pipelineValue, dueFollowUps, rate };
  }, [inquiries, today]);

  const convertToInvoice = async (inq: Inquiry) => {
    const now = new Date().toISOString();
    const invoiceNo = nextSequenceNumber(prefs.businessProfile.invoicePrefix, salesCount);
    const unitPrice = inq.estimatedValue || 100;
    const items = [{ id: createId('li'), name: inq.topic, quantity: 1, unitPrice, discount: 0 }];
    const taxRate = prefs.tax.enabled ? prefs.tax.defaultRate : 0;
    const totals = calculateInvoiceTotals(items, taxRate, 0, {
      pricesIncludeTax: prefs.tax.pricesIncludeTax,
    });
    await upsertSale({
      id: createId('inv'),
      invoiceNo,
      date: today,
      dueDate: daysAgoIso(-14),
      customerName: inq.name,
      customerPhone: inq.phone,
      customerEmail: inq.email || undefined,
      items,
      taxLabel: prefs.tax.label,
      taxRate,
      subtotal: totals.subtotal,
      discountTotal: totals.discountTotal,
      taxTotal: totals.taxTotal,
      grandTotal: totals.grandTotal,
      paidAmount: totals.paidAmount,
      balanceDue: totals.balanceDue,
      status: totals.status,
      paymentMethod: 'transfer',
      notes: `Converted from lead (${inq.source}): ${inq.notes}`,
      createdAt: now,
      updatedAt: now,
    });
    await upsertInquiry({ ...inq, stage: 'won', convertedRef: invoiceNo, updatedAt: now });
    notify.success('Converted to Invoice', `${invoiceNo} created for ${inq.name}`);
    setActiveTab('sales');
  };

  const convertToOrder = async (inq: Inquiry) => {
    const now = new Date().toISOString();
    const orderNo = nextSequenceNumber(prefs.businessProfile.orderPrefix, ordersCount);
    const labor = inq.estimatedValue || 75;
    await upsertServiceOrder({
      id: createId('ord'),
      orderNo,
      date: today,
      promisedDate: daysAgoIso(-3),
      customerName: inq.name,
      customerPhone: inq.phone,
      subject: inq.topic,
      referenceCode: `REF-${Math.floor(1000 + Math.random() * 9000)}`,
      issueSummary: inq.notes || inq.topic,
      internalNotes: `Converted from lead (${inq.source}).`,
      assignedTo: 'Alex Morgan',
      priority: 'normal',
      status: 'received',
      parts: [],
      laborCharge: labor,
      estimatedTotal: labor,
      advancePaid: 0,
      attachmentIds: [],
      createdAt: now,
      updatedAt: now,
    });
    await upsertInquiry({ ...inq, stage: 'won', convertedRef: orderNo, updatedAt: now });
    notify.success('Converted to Service Order', `${orderNo} created for ${inq.name}`);
    setActiveTab('orders');
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Active Leads"
          value={metrics.openCount}
          subtitle="Open pipeline inquiries"
          tone="accent"
          icon={<UserPlus className="h-5 w-5" />}
        />
        <StatTile
          label="Pipeline Value"
          value={metrics.pipelineValue}
          copyValue={metrics.pipelineValue.toFixed(2)}
          format={(v) => formatCurrency(v, prefs.currency)}
          subtitle="Estimated open revenue"
          tone="info"
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <StatTile
          label="Follow-Ups Due"
          value={metrics.dueFollowUps}
          subtitle="Due today or overdue"
          tone={metrics.dueFollowUps > 0 ? 'warning' : 'success'}
          icon={<CalendarClock className="h-5 w-5" />}
        />
        <StatTile
          label="Win Rate"
          value={metrics.rate}
          format={(v) => `${Math.round(v)}%`}
          subtitle="Won vs closed leads"
          tone="success"
          icon={<Trophy className="h-5 w-5" />}
        />
      </div>

      <FilterToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search lead name, topic, source..."
        filters={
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
                      layoutId="inquiriesViewPill"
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
        }
        actions={
          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditing(null);
              setEditorOpen(true);
            }}
          >
            Add Lead
          </Button>
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={<UserPlus className="h-6 w-6" />}
          title="No inquiries match"
          description="Clear search or add a new lead to track follow-ups and one-click conversions."
          action={
            <Button
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setEditing(null);
                setEditorOpen(true);
              }}
            >
              Add Lead
            </Button>
          }
        />
      ) : view === 'board' ? (
        <div className="flex gap-4 overflow-x-auto pb-3">
          {INQUIRY_STAGES.map((stage) => {
            const col = filtered.filter((i) => i.stage === stage.id);
            return (
              <div
                key={stage.id}
                className="flex w-[285px] shrink-0 flex-col gap-3 rounded-2xl border border-border-default bg-subtle p-3"
              >
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-heading">{stage.label}</span>
                  <Badge tone={STAGE_TONE[stage.id]}>{col.length}</Badge>
                </div>
                <div className="flex flex-col gap-2.5">
                  {col.map((inq) => {
                    const isOverdue =
                      inq.stage !== 'won' &&
                      inq.stage !== 'lost' &&
                      inq.followUpDate &&
                      inq.followUpDate <= today;
                    return (
                      <Card key={inq.id} padding="sm" className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-heading">{inq.name}</p>
                            <p className="text-[11px] text-muted">{inq.source}</p>
                          </div>
                          <span className="font-mono text-xs font-bold text-heading tabular-nums shrink-0">
                            {formatCurrency(inq.estimatedValue, prefs.currency, 0)}
                          </span>
                        </div>
                        <p className="text-xs text-body leading-snug">{inq.topic}</p>
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                          {isOverdue ? (
                            <Badge tone="warning">Follow up {formatDate(inq.followUpDate)}</Badge>
                          ) : (
                            <span className="text-muted">Follow up: {formatDate(inq.followUpDate)}</span>
                          )}
                          {inq.convertedRef && (
                            <Badge tone="success" className="font-mono">
                              {inq.convertedRef}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center justify-between border-t border-border-subtle pt-2 gap-1">
                          {inq.stage !== 'won' && inq.stage !== 'lost' ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => void convertToInvoice(inq)}
                                title="Convert to Sales Invoice"
                                className="inline-flex items-center gap-1 rounded-lg bg-success-bg px-2 py-1 text-[10px] font-semibold text-success-text hover:opacity-90"
                              >
                                <Receipt className="h-3 w-3" />
                                Invoice
                              </button>
                              <button
                                type="button"
                                onClick={() => void convertToOrder(inq)}
                                title="Convert to Service Order"
                                className="inline-flex items-center gap-1 rounded-lg bg-info-bg px-2 py-1 text-[10px] font-semibold text-info-text hover:opacity-90"
                              >
                                <ClipboardList className="h-3 w-3" />
                                Order
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] font-medium text-muted capitalize">
                              {inq.stage}
                            </span>
                          )}
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              aria-label="Edit lead"
                              onClick={() => {
                                setEditing(inq);
                                setEditorOpen(true);
                              }}
                              className="rounded-lg p-1 text-muted hover:bg-sunken hover:text-heading"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Delete lead"
                              onClick={() => setPendingDelete(inq)}
                              className="rounded-lg p-1 text-muted hover:bg-danger-bg hover:text-danger-text"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                  {col.length === 0 && (
                    <div className="rounded-xl border border-dashed border-border-default px-3 py-6 text-center text-[11px] text-muted">
                      Empty stage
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
                  <th className="px-5 py-3">Lead</th>
                  <th className="px-4 py-3">Topic</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3">Follow-Up</th>
                  <th className="px-4 py-3 text-right">Est. Value</th>
                  <th className="px-5 py-3 text-right">Convert / Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filtered.map((inq) => (
                  <tr key={inq.id} className="hover:bg-subtle/70 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-heading">{inq.name}</p>
                      <p className="text-xs text-muted">{inq.source}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-body max-w-xs truncate">{inq.topic}</td>
                    <td className="px-4 py-3.5">
                      <Badge tone={STAGE_TONE[inq.stage]} className="capitalize">
                        {inq.stage}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted whitespace-nowrap">
                      {formatDate(inq.followUpDate)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-bold text-heading tabular-nums">
                      {formatCurrency(inq.estimatedValue, prefs.currency)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        {inq.stage !== 'won' && inq.stage !== 'lost' && (
                          <>
                            <button
                              type="button"
                              onClick={() => void convertToInvoice(inq)}
                              className="rounded-lg bg-success-bg px-2 py-1 text-[11px] font-semibold text-success-text"
                            >
                              → Invoice
                            </button>
                            <button
                              type="button"
                              onClick={() => void convertToOrder(inq)}
                              className="rounded-lg bg-info-bg px-2 py-1 text-[11px] font-semibold text-info-text"
                            >
                              → Order
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          aria-label="Edit lead"
                          onClick={() => {
                            setEditing(inq);
                            setEditorOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-muted hover:bg-sunken hover:text-heading"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Delete lead"
                          onClick={() => setPendingDelete(inq)}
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

      <InquiryEditorModal
        open={editorOpen}
        onClose={() => {
          setEditorOpen(false);
          setEditing(null);
        }}
        initial={editing}
        onSave={async (inq) => {
          await upsertInquiry(inq);
          notify.success(editing ? 'Lead updated' : 'Lead added', inq.name);
          setEditing(null);
        }}
      />

      <ConfirmDialog
        open={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return;
          await deleteInquiry(pendingDelete.id);
          notify.info('Moved to Recycle Bin', pendingDelete.name);
          setPendingDelete(null);
        }}
        title="Move lead to Recycle Bin?"
        description={`${pendingDelete?.name ?? ''} will be removed from Leads & Inquiries. Restore anytime from Settings → Recycle Bin.`}
        confirmLabel="Move to Bin"
      />
    </div>
  );
}
