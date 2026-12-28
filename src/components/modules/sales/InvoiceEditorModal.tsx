import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Badge, Button, Input, Modal, Select, Textarea } from '@/components/ui';
import { useErpStore } from '@/store';
import type { InvoiceLineItem, PaymentMethod, SaleInvoice } from '@/types/erp';
import {
  createId,
  daysAgoIso,
  formatCurrency,
  nextSequenceNumber,
  todayIsoDate,
} from '@/utils/formatters';
import { calculateInvoiceTotals } from '@/utils/invoiceMath';

export interface InvoiceEditorModalProps {
  open: boolean;
  onClose: () => void;
  initial?: SaleInvoice | null;
  onSave: (invoice: SaleInvoice) => Promise<void>;
}

function emptyLineItem(): InvoiceLineItem {
  return {
    id: createId('li'),
    name: '',
    quantity: 1,
    unitPrice: 0,
    discount: 0,
  };
}

export function InvoiceEditorModal({
  open,
  onClose,
  initial,
  onSave,
}: InvoiceEditorModalProps) {
  const prefs = useErpStore((s) => s.preferences);
  const accounts = useErpStore((s) => s.accounts);
  const products = useErpStore((s) => s.products);
  const salesCount = useErpStore((s) => s.sales.length);

  const [invoiceNo, setInvoiceNo] = useState('');
  const [date, setDate] = useState(todayIsoDate());
  const [dueDate, setDueDate] = useState(daysAgoIso(-14));
  const [accountId, setAccountId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [items, setItems] = useState<InvoiceLineItem[]>([emptyLineItem()]);
  const [taxRate, setTaxRate] = useState(prefs.tax.enabled ? prefs.tax.defaultRate : 0);
  const [paidAmount, setPaidAmount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setInvoiceNo(initial.invoiceNo);
      setDate(initial.date);
      setDueDate(initial.dueDate);
      setAccountId(initial.accountId ?? '');
      setCustomerName(initial.customerName);
      setCustomerPhone(initial.customerPhone);
      setCustomerEmail(initial.customerEmail ?? '');
      setItems(initial.items.length > 0 ? initial.items : [emptyLineItem()]);
      setTaxRate(initial.taxRate);
      setPaidAmount(String(initial.paidAmount));
      setPaymentMethod(initial.paymentMethod);
      setNotes(initial.notes);
    } else {
      setInvoiceNo(nextSequenceNumber(prefs.businessProfile.invoicePrefix, salesCount));
      setDate(todayIsoDate());
      setDueDate(daysAgoIso(-14));
      setAccountId('');
      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      setItems([emptyLineItem()]);
      setTaxRate(prefs.tax.enabled ? prefs.tax.defaultRate : 0);
      setPaidAmount('0');
      setPaymentMethod('card');
      setNotes('');
    }
    setError('');
  }, [open, initial, prefs.businessProfile.invoicePrefix, prefs.tax.defaultRate, prefs.tax.enabled, salesCount]);

  const totals = useMemo(() => {
    const parsedPaid = Number.parseFloat(paidAmount);
    return calculateInvoiceTotals(
      items,
      taxRate,
      Number.isFinite(parsedPaid) ? parsedPaid : 0,
      { pricesIncludeTax: prefs.tax.pricesIncludeTax }
    );
  }, [items, taxRate, paidAmount, prefs.tax.pricesIncludeTax]);

  const handleAccountSelect = (id: string) => {
    setAccountId(id);
    const acc = accounts.find((a) => a.id === id);
    if (acc) {
      setCustomerName(acc.name);
      setCustomerPhone(acc.phone);
      setCustomerEmail(acc.email);
    }
  };

  const updateItem = (id: string, patch: Partial<InvoiceLineItem>) => {
    setItems((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const handleProductPick = (rowId: string, productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) {
      updateItem(rowId, { productId: undefined });
      return;
    }
    updateItem(rowId, {
      productId: prod.id,
      name: prod.name,
      sku: prod.sku,
      unitPrice: prod.salePrice,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError('Customer name is required.');
      return;
    }
    const validItems = items.filter((i) => i.name.trim() && i.quantity > 0);
    if (validItems.length === 0) {
      setError('Add at least one line item with a name and positive quantity.');
      return;
    }

    setSaving(true);
    try {
      const now = new Date().toISOString();
      const parsedPaid = Number.parseFloat(paidAmount);
      const finalTotals = calculateInvoiceTotals(
        validItems,
        taxRate,
        Number.isFinite(parsedPaid) ? parsedPaid : 0,
        { pricesIncludeTax: prefs.tax.pricesIncludeTax }
      );
      await onSave({
        id: initial?.id ?? createId('inv'),
        invoiceNo: invoiceNo.trim() || nextSequenceNumber(prefs.businessProfile.invoicePrefix, salesCount),
        date,
        dueDate,
        accountId: accountId || undefined,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim() || '—',
        customerEmail: customerEmail.trim() || undefined,
        items: validItems,
        taxLabel: prefs.tax.label,
        taxRate,
        subtotal: finalTotals.subtotal,
        discountTotal: finalTotals.discountTotal,
        taxTotal: finalTotals.taxTotal,
        grandTotal: finalTotals.grandTotal,
        paidAmount: finalTotals.paidAmount,
        balanceDue: finalTotals.balanceDue,
        status: finalTotals.status,
        paymentMethod,
        notes: notes.trim(),
        createdAt: initial?.createdAt ?? now,
        updatedAt: now,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? `Edit Invoice ${initial.invoiceNo}` : 'Create Sales Invoice'}
      description={`Tax label (${prefs.tax.label}) and currency (${prefs.currency}) follow your live Settings.`}
      size="xl"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={saving} onClick={(e) => void handleSubmit(e)}>
            {initial ? 'Update Invoice' : 'Save Invoice'}
          </Button>
        </>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            label="Invoice Number"
            value={invoiceNo}
            onChange={(e) => setInvoiceNo(e.target.value)}
            className="font-mono"
          />
          <Input
            label="Invoice Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <Input
            label="Due Date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>

        {/* Customer Info */}
        <div className="rounded-2xl border border-border-subtle bg-subtle p-4 space-y-3">
          <Select
            label="Select Existing Account (Optional)"
            value={accountId}
            onChange={(e) => handleAccountSelect(e.target.value)}
          >
            <option value="">Walk-in / New Customer</option>
            {accounts
              .filter((a) => a.type !== 'vendor')
              .map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} {acc.company ? `(${acc.company})` : ''}
                </option>
              ))}
          </Select>
          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              label="Customer Name"
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                setError('');
              }}
              placeholder="Full name or company"
              required
            />
            <Input
              label="Phone"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="+1 (555)..."
            />
            <Input
              label="Email (Optional)"
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="client@example.com"
            />
          </div>
        </div>

        {/* Line Items */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Line Items
            </h3>
            <Button
              size="sm"
              variant="outline"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => setItems((prev) => [...prev, emptyLineItem()])}
            >
              Add Line
            </Button>
          </div>
          <div className="space-y-2.5">
            {items.map((row) => (
              <div
                key={row.id}
                className="grid gap-2.5 rounded-2xl border border-border-default bg-elevated p-3 sm:grid-cols-12 sm:items-end"
              >
                <div className="sm:col-span-4 space-y-1.5">
                  <select
                    value={row.productId ?? ''}
                    onChange={(e) => handleProductPick(row.id, e.target.value)}
                    className="h-8 w-full rounded-lg border border-border-subtle bg-subtle px-2 text-xs text-muted focus:border-accent-500 focus:outline-none"
                    aria-label="Pick catalog item"
                  >
                    <option value="">Custom item or pick from catalog...</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({formatCurrency(p.salePrice, prefs.currency)})
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) => updateItem(row.id, { name: e.target.value })}
                    placeholder="Item or service description"
                    className="h-9 w-full rounded-xl border border-border-default bg-elevated px-3 text-sm text-heading focus:border-accent-500 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 sm:col-span-7">
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold uppercase text-muted">
                      Qty
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={row.quantity}
                      onChange={(e) =>
                        updateItem(row.id, { quantity: Number.parseFloat(e.target.value) || 0 })
                      }
                      className="h-9 w-full rounded-xl border border-border-default bg-elevated px-2.5 text-sm font-mono text-heading tabular-nums focus:border-accent-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold uppercase text-muted">
                      Unit Price
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={row.unitPrice}
                      onChange={(e) =>
                        updateItem(row.id, { unitPrice: Number.parseFloat(e.target.value) || 0 })
                      }
                      className="h-9 w-full rounded-xl border border-border-default bg-elevated px-2.5 text-sm font-mono text-heading tabular-nums focus:border-accent-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold uppercase text-muted">
                      Discount
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={row.discount}
                      onChange={(e) =>
                        updateItem(row.id, { discount: Number.parseFloat(e.target.value) || 0 })
                      }
                      className="h-9 w-full rounded-xl border border-border-default bg-elevated px-2.5 text-sm font-mono text-heading tabular-nums focus:border-accent-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex justify-end sm:col-span-1">
                  <button
                    type="button"
                    disabled={items.length === 1}
                    onClick={() => setItems((prev) => prev.filter((r) => r.id !== row.id))}
                    aria-label="Remove line item"
                    className="rounded-lg p-2 text-muted hover:bg-danger-bg hover:text-danger-text disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Totals & Payment */}
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-3">
              <Input
                label={`${prefs.tax.label} Rate (%)`}
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={taxRate}
                onChange={(e) => setTaxRate(Number.parseFloat(e.target.value) || 0)}
              />
              <Select
                label="Payment Method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              >
                <option value="card">Card</option>
                <option value="cash">Cash</option>
                <option value="transfer">Bank Transfer</option>
                <option value="other">Other</option>
              </Select>
              <div className="space-y-1.5">
                <Input
                  label="Amount Paid"
                  type="number"
                  min="0"
                  step="0.01"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setPaidAmount(totals.grandTotal.toFixed(2))}
                  className="text-[11px] font-semibold text-accent-600 hover:underline dark:text-accent-500"
                >
                  Mark paid in full
                </button>
              </div>
            </div>
            <Textarea
              label="Notes (Optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Visible on invoice preview"
              rows={2}
            />
          </div>

          <div className="rounded-2xl border border-border-default bg-subtle p-4 space-y-2.5 lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Live Summary
              </span>
              <Badge
                tone={
                  totals.status === 'paid'
                    ? 'success'
                    : totals.status === 'partial'
                      ? 'warning'
                      : 'danger'
                }
                dot
              >
                {totals.status}
              </Badge>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-body">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(totals.subtotal, prefs.currency)}
                </span>
              </div>
              <div className="flex justify-between text-body">
                <span>Discount</span>
                <span className="font-mono tabular-nums">
                  −{formatCurrency(totals.discountTotal, prefs.currency)}
                </span>
              </div>
              <div className="flex justify-between text-body">
                <span>
                  {prefs.tax.label} ({taxRate}%)
                </span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(totals.taxTotal, prefs.currency)}
                </span>
              </div>
              <div className="flex justify-between border-t border-border-default pt-2 text-sm font-bold text-heading">
                <span>Grand Total</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(totals.grandTotal, prefs.currency)}
                </span>
              </div>
              <div className="flex justify-between text-success-text font-medium">
                <span>Paid</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(totals.paidAmount, prefs.currency)}
                </span>
              </div>
              <div className="flex justify-between text-heading font-semibold">
                <span>Balance Due</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(totals.balanceDue, prefs.currency)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {error && <p className="text-xs font-medium text-danger-text">{error}</p>}
      </form>
    </Modal>
  );
}
