import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Pencil,
  Plus,
  Printer,
  Receipt,
  ShoppingBag,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { ConfirmDialog, FilterToolbar, StatTile } from '@/components/patterns';
import { Badge, Button, Card, CopyableValue, EmptyState } from '@/components/ui';
import { InvoiceEditorModal } from './InvoiceEditorModal';
import { PrintableInvoiceModal } from './PrintableInvoiceModal';
import { useErpStore, notify } from '@/store';
import type { PaymentStatus, SaleInvoice } from '@/types/erp';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const STATUS_BADGE: Record<PaymentStatus, 'success' | 'warning' | 'danger'> = {
  paid: 'success',
  partial: 'warning',
  unpaid: 'danger',
};

export function SalesPage() {
  const sales = useErpStore((s) => s.sales);
  const currency = useErpStore((s) => s.preferences.currency);
  const upsertSale = useErpStore((s) => s.upsertSale);
  const deleteSale = useErpStore((s) => s.deleteSale);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PaymentStatus>('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<SaleInvoice | null>(null);
  const [preview, setPreview] = useState<SaleInvoice | null>(null);
  const [pendingDelete, setPendingDelete] = useState<SaleInvoice | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sales.filter((inv) => {
      if (statusFilter !== 'all' && inv.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inv.invoiceNo.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q) ||
        inv.customerPhone.toLowerCase().includes(q) ||
        inv.items.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [sales, search, statusFilter]);

  const metrics = useMemo(() => {
    let billed = 0;
    let collected = 0;
    let balance = 0;
    let paidCount = 0;
    for (const s of filtered) {
      billed += s.grandTotal;
      collected += s.paidAmount;
      balance += s.balanceDue;
      if (s.status === 'paid') paidCount++;
    }
    const rate = filtered.length > 0 ? Math.round((paidCount / filtered.length) * 100) : 0;
    return { billed, collected, balance, rate };
  }, [filtered]);

  const handleSave = async (invoice: SaleInvoice) => {
    await upsertSale(invoice);
    notify.success(editing ? 'Invoice updated' : 'Invoice created', invoice.invoiceNo);
    setEditing(null);
  };

  const handleMarkPaid = async (inv: SaleInvoice) => {
    await upsertSale({
      ...inv,
      paidAmount: inv.grandTotal,
      balanceDue: 0,
      status: 'paid',
      updatedAt: new Date().toISOString(),
    });
    notify.success('Marked as paid', `${inv.invoiceNo} settled in full.`);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    await deleteSale(pendingDelete.id);
    notify.info('Moved to Recycle Bin', pendingDelete.invoiceNo);
    setPendingDelete(null);
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Total Billed"
          value={metrics.billed}
          copyValue={metrics.billed.toFixed(2)}
          format={(v) => formatCurrency(v, currency)}
          subtitle={`${filtered.length} invoices`}
          tone="accent"
          icon={<Receipt className="h-5 w-5" />}
        />
        <StatTile
          label="Collected"
          value={metrics.collected}
          copyValue={metrics.collected.toFixed(2)}
          format={(v) => formatCurrency(v, currency)}
          subtitle="Settled receipts"
          tone="success"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <StatTile
          label="Outstanding Due"
          value={metrics.balance}
          copyValue={metrics.balance.toFixed(2)}
          format={(v) => formatCurrency(v, currency)}
          subtitle="Open receivables"
          tone={metrics.balance > 0 ? 'warning' : 'success'}
          icon={<Clock className="h-5 w-5" />}
        />
        <StatTile
          label="Paid Completion"
          value={metrics.rate}
          format={(v) => `${Math.round(v)}%`}
          subtitle="Invoices settled in full"
          tone="info"
          icon={<TrendingUp className="h-5 w-5" />}
        />
      </div>

      <FilterToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search invoice #, customer, item..."
        filters={
          <div className="inline-flex rounded-xl border border-border-default bg-subtle p-1">
            {(['all', 'paid', 'partial', 'unpaid'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={cn(
                  'rounded-lg px-2.5 py-1.5 text-xs font-semibold capitalize transition-colors',
                  statusFilter === st
                    ? 'bg-elevated text-heading shadow-sm'
                    : 'text-muted hover:text-heading'
                )}
              >
                {st}
              </button>
            ))}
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
            New Invoice
          </Button>
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="No invoices found"
          description="Try clearing your filter or create a new brand-free invoice stored right in your browser cache."
          action={
            <Button
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setEditing(null);
                setEditorOpen(true);
              }}
            >
              Create Invoice
            </Button>
          }
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle bg-subtle text-[11px] font-semibold uppercase tracking-wider text-muted">
                  <th className="px-5 py-3">Invoice</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3 text-right">Balance</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filtered.map((inv) => (
                  <tr
                    key={inv.id}
                    className="transition-colors hover:bg-subtle/70"
                  >
                    <td className="px-5 py-3.5">
                      <span className="font-mono text-xs font-bold text-heading">
                        {inv.invoiceNo}
                      </span>
                      <p className="text-[11px] text-muted">{inv.items.length} item(s)</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-heading">{inv.customerName}</p>
                      <p className="text-xs text-muted">{inv.customerPhone}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-body whitespace-nowrap">
                      {formatDate(inv.date)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <CopyableValue value={inv.grandTotal.toFixed(2)} label={inv.invoiceNo}>
                        <span className="font-mono text-xs font-bold text-heading tabular-nums">
                          {formatCurrency(inv.grandTotal, currency)}
                        </span>
                      </CopyableValue>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-body">
                      {inv.balanceDue > 0 ? formatCurrency(inv.balanceDue, currency) : '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={STATUS_BADGE[inv.status]} dot className="capitalize">
                        {inv.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        {inv.status !== 'paid' && (
                          <button
                            type="button"
                            onClick={() => void handleMarkPaid(inv)}
                            title="Mark paid in full"
                            className="rounded-lg px-2 py-1 text-[11px] font-semibold text-success-text hover:bg-success-bg transition-colors"
                          >
                            Mark Paid
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setPreview(inv)}
                          aria-label="Preview printable invoice"
                          className="rounded-lg p-1.5 text-muted hover:bg-sunken hover:text-heading"
                        >
                          <Printer className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(inv);
                            setEditorOpen(true);
                          }}
                          aria-label="Edit invoice"
                          className="rounded-lg p-1.5 text-muted hover:bg-sunken hover:text-heading"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(inv)}
                          aria-label="Delete invoice"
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

          {/* Mobile Card Stack */}
          <div className="divide-y divide-border-subtle md:hidden">
            {filtered.map((inv) => (
              <div key={inv.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-bold text-accent-600 dark:text-accent-500">
                      {inv.invoiceNo}
                    </p>
                    <p className="text-sm font-semibold text-heading">{inv.customerName}</p>
                    <p className="text-xs text-muted">{formatDate(inv.date)}</p>
                  </div>
                  <Badge tone={STATUS_BADGE[inv.status]} dot className="capitalize">
                    {inv.status}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-heading tabular-nums">
                    {formatCurrency(inv.grandTotal, currency)}
                  </span>
                  <div className="flex items-center gap-1">
                    {inv.status !== 'paid' && (
                      <Button size="sm" variant="outline" onClick={() => void handleMarkPaid(inv)}>
                        Mark Paid
                      </Button>
                    )}
                    <button
                      type="button"
                      onClick={() => setPreview(inv)}
                      aria-label="Print invoice"
                      className="rounded-lg p-2 text-muted hover:bg-sunken hover:text-heading"
                    >
                      <Printer className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(inv);
                        setEditorOpen(true);
                      }}
                      aria-label="Edit invoice"
                      className="rounded-lg p-2 text-muted hover:bg-sunken hover:text-heading"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(inv)}
                      aria-label="Delete invoice"
                      className="rounded-lg p-2 text-muted hover:bg-danger-bg hover:text-danger-text"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <InvoiceEditorModal
        open={editorOpen}
        onClose={() => {
          setEditorOpen(false);
          setEditing(null);
        }}
        initial={editing}
        onSave={handleSave}
      />

      <PrintableInvoiceModal invoice={preview} onClose={() => setPreview(null)} />

      <ConfirmDialog
        open={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
        title="Move invoice to Recycle Bin?"
        description={`${pendingDelete?.invoiceNo ?? ''} will be removed from Sales & Invoices. You can restore it anytime from Settings → Recycle Bin.`}
        confirmLabel="Move to Bin"
      />
    </div>
  );
}
