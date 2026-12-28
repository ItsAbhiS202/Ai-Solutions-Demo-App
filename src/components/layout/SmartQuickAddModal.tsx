import { useMemo, useState } from 'react';
import { ArrowRight, Sparkles, WifiOff } from 'lucide-react';
import { Badge, Button, Modal } from '@/components/ui';
import { QUICK_ADD_EXAMPLES, parseQuickAddInput } from '@/services/quickAddParser';
import { useErpStore, notify } from '@/store';
import {
  createId,
  daysAgoIso,
  formatCurrency,
  nextSequenceNumber,
  todayIsoDate,
} from '@/utils/formatters';
import { calculateInvoiceTotals } from '@/utils/invoiceMath';

export interface SmartQuickAddModalProps {
  open: boolean;
  onClose: () => void;
}

const INTENT_LABELS = {
  sale: { label: 'Sales Invoice', tone: 'success' as const },
  order: { label: 'Service Order', tone: 'info' as const },
  daybook: { label: 'Daybook Entry', tone: 'warning' as const },
  inquiry: { label: 'Lead / Inquiry', tone: 'accent' as const },
};

export function SmartQuickAddModal({ open, onClose }: SmartQuickAddModalProps) {
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);

  const prefs = useErpStore((s) => s.preferences);
  const sales = useErpStore((s) => s.sales);
  const serviceOrders = useErpStore((s) => s.serviceOrders);
  const upsertSale = useErpStore((s) => s.upsertSale);
  const upsertServiceOrder = useErpStore((s) => s.upsertServiceOrder);
  const upsertDaybookEntry = useErpStore((s) => s.upsertDaybookEntry);
  const upsertInquiry = useErpStore((s) => s.upsertInquiry);
  const setActiveTab = useErpStore((s) => s.setActiveTab);

  const draft = useMemo(() => parseQuickAddInput(text), [text]);

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    const now = new Date().toISOString();
    const today = todayIsoDate();

    try {
      if (draft.intent === 'sale') {
        const unitPrice = draft.amount || 100;
        const items = [{ id: createId('li'), name: draft.summary, quantity: 1, unitPrice, discount: 0 }];
        const taxRate = prefs.tax.enabled ? prefs.tax.defaultRate : 0;
        const rough = calculateInvoiceTotals(items, taxRate, 0, {
          pricesIncludeTax: prefs.tax.pricesIncludeTax,
        });
        const paid =
          draft.paymentStatus === 'paid'
            ? rough.grandTotal
            : draft.paymentStatus === 'partial'
              ? Math.round(rough.grandTotal * 0.5 * 100) / 100
              : 0;
        const totals = calculateInvoiceTotals(items, taxRate, paid, {
          pricesIncludeTax: prefs.tax.pricesIncludeTax,
        });
        const invoiceNo = nextSequenceNumber(prefs.businessProfile.invoicePrefix, sales.length);
        await upsertSale({
          id: createId('inv'),
          invoiceNo,
          date: today,
          dueDate: daysAgoIso(-14),
          customerName: draft.partyName,
          customerPhone: '—',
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
          paymentMethod: 'card',
          notes: `Created via Offline Quick-Add: "${text.trim()}"`,
          createdAt: now,
          updatedAt: now,
        });
        notify.success('Invoice saved locally', `${invoiceNo} for ${draft.partyName}`);
        setActiveTab('sales');
      } else if (draft.intent === 'order') {
        const orderNo = nextSequenceNumber(prefs.businessProfile.orderPrefix, serviceOrders.length);
        const labor = draft.amount || 75;
        await upsertServiceOrder({
          id: createId('ord'),
          orderNo,
          date: today,
          promisedDate: daysAgoIso(-3),
          customerName: draft.partyName,
          customerPhone: '—',
          subject: draft.summary,
          referenceCode: `REF-${Math.floor(1000 + Math.random() * 9000)}`,
          issueSummary: draft.summary,
          internalNotes: `Created via Offline Quick-Add: "${text.trim()}"`,
          assignedTo: 'Alex Morgan',
          priority: draft.priority ?? 'normal',
          status: 'received',
          parts: [],
          laborCharge: labor,
          estimatedTotal: labor,
          advancePaid: 0,
          attachmentIds: [],
          createdAt: now,
          updatedAt: now,
        });
        notify.success('Service order created', `${orderNo} — ${draft.summary}`);
        setActiveTab('orders');
      } else if (draft.intent === 'inquiry') {
        await upsertInquiry({
          id: createId('inq'),
          name: draft.partyName,
          phone: '—',
          email: '',
          source: 'Quick Add',
          topic: draft.summary,
          estimatedValue: draft.amount,
          followUpDate: daysAgoIso(-2),
          stage: 'new',
          notes: `Captured via Offline Quick-Add: "${text.trim()}"`,
          createdAt: now,
          updatedAt: now,
        });
        notify.success('Lead added to pipeline', `${draft.partyName} — ${draft.summary}`);
        setActiveTab('inquiries');
      } else {
        const hhmm = new Date().toTimeString().slice(0, 5);
        await upsertDaybookEntry({
          id: createId('db'),
          date: today,
          time: hhmm,
          direction: draft.direction ?? 'inflow',
          category: draft.direction === 'outflow' ? 'General Expense' : 'Cash Receipt',
          description: draft.summary,
          partyName: draft.partyName,
          amount: draft.amount || 0,
          method: 'cash',
          createdAt: now,
        });
        notify.success('Daybook entry logged', `${draft.summary} (${formatCurrency(draft.amount, prefs.currency)})`);
        setActiveTab('daybook');
      }

      setText('');
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Smart Quick-Add"
      description="Type a plain sentence to create an invoice, service order, lead, or daybook entry — 100% offline."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!draft}
            loading={saving}
            onClick={() => void handleSave()}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Save to Browser Cache
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="rounded-2xl border border-border-default bg-subtle p-3">
          <div className="flex items-start gap-2.5">
            <Sparkles className="mt-1 h-4 w-4 shrink-0 text-accent-600 dark:text-accent-500" />
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={2}
              autoFocus
              placeholder='Try: "Sale to Maya Chen $240 paid" or "Expense $45 courier shipping"'
              className="w-full resize-none bg-transparent text-sm text-heading placeholder:text-muted focus:outline-none"
            />
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-border-subtle pt-2 text-[11px] text-muted">
            <span className="inline-flex items-center gap-1">
              <WifiOff className="h-3 w-3 text-success-solid" />
              Zero external AI APIs — local deterministic parser
            </span>
            <span>Ctrl+J</span>
          </div>
        </div>

        {/* Example Pills */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Try an example
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_ADD_EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setText(ex)}
                className="rounded-full border border-border-default bg-elevated px-3 py-1.5 text-xs font-medium text-body transition-colors hover:border-accent-500 hover:bg-accent-50 hover:text-accent-700 dark:hover:text-accent-500"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        {/* Live Parsed Preview */}
        {draft && (
          <div className="rounded-2xl border border-accent-200 bg-accent-50/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge tone={INTENT_LABELS[draft.intent].tone} dot>
                  {INTENT_LABELS[draft.intent].label}
                </Badge>
                <Badge tone="neutral">Confidence: {draft.confidence}</Badge>
              </div>
              {draft.amount > 0 && (
                <span className="font-mono text-base font-bold text-heading tabular-nums">
                  {formatCurrency(draft.amount, prefs.currency)}
                </span>
              )}
            </div>
            <div className="grid gap-2 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-elevated px-3 py-2 border border-border-subtle">
                <span className="text-muted">Party / Contact</span>
                <p className="mt-0.5 font-semibold text-heading">{draft.partyName}</p>
              </div>
              <div className="rounded-xl bg-elevated px-3 py-2 border border-border-subtle">
                <span className="text-muted">Summary</span>
                <p className="mt-0.5 font-semibold text-heading">{draft.summary}</p>
              </div>
              {draft.paymentStatus && (
                <div className="rounded-xl bg-elevated px-3 py-2 border border-border-subtle">
                  <span className="text-muted">Payment Status</span>
                  <p className="mt-0.5 font-semibold capitalize text-heading">
                    {draft.paymentStatus}
                  </p>
                </div>
              )}
              {draft.priority && (
                <div className="rounded-xl bg-elevated px-3 py-2 border border-border-subtle">
                  <span className="text-muted">Priority</span>
                  <p className="mt-0.5 font-semibold capitalize text-heading">{draft.priority}</p>
                </div>
              )}
              {draft.direction && (
                <div className="rounded-xl bg-elevated px-3 py-2 border border-border-subtle">
                  <span className="text-muted">Cash Direction</span>
                  <p className="mt-0.5 font-semibold capitalize text-heading">
                    {draft.direction}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
