import { useState } from 'react';
import { Printer } from 'lucide-react';
import { Badge, Button, Modal } from '@/components/ui';
import { useErpStore } from '@/store';
import type { SaleInvoice } from '@/types/erp';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export interface PrintableInvoiceModalProps {
  invoice: SaleInvoice | null;
  onClose: () => void;
}

export function PrintableInvoiceModal({
  invoice,
  onClose,
}: PrintableInvoiceModalProps) {
  const prefs = useErpStore((s) => s.preferences);
  const [layout, setLayout] = useState<'invoice' | 'receipt'>('invoice');

  if (!invoice) return null;

  const profile = prefs.businessProfile;

  return (
    <Modal
      open={!!invoice}
      onClose={onClose}
      title={`Preview ${invoice.invoiceNo}`}
      description="Brand-free white-label print view — customize business details live in Settings."
      size={layout === 'receipt' ? 'sm' : 'lg'}
      footer={
        <>
          <div className="mr-auto inline-flex rounded-xl border border-border-default bg-sunken p-1 no-print">
            {(['invoice', 'receipt'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setLayout(mode)}
                className={cn(
                  'rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition-colors',
                  layout === mode ? 'bg-elevated text-heading shadow-sm' : 'text-muted hover:text-heading'
                )}
              >
                {mode}
              </button>
            ))}
          </div>
          <Button variant="ghost" onClick={onClose} className="no-print">
            Close
          </Button>
          <Button
            onClick={() => window.print()}
            leftIcon={<Printer className="h-4 w-4" />}
            className="no-print"
          >
            Print / Save PDF
          </Button>
        </>
      }
    >
      <div
        className={cn(
          'print-surface rounded-2xl border border-border-default bg-white text-slate-900',
          layout === 'receipt' ? 'mx-auto max-w-xs p-5 text-xs font-mono' : 'p-6 sm:p-8 text-sm'
        )}
      >
        {/* Header */}
        <div
          className={cn(
            'flex flex-col gap-3 border-b border-slate-200 pb-5',
            layout === 'invoice' && 'sm:flex-row sm:items-start sm:justify-between'
          )}
        >
          <div className={layout === 'receipt' ? 'text-center' : ''}>
            <h3 className={cn('font-bold tracking-tight text-slate-900', layout === 'receipt' ? 'text-base' : 'text-xl')}>
              {profile.name}
            </h3>
            <p className="text-xs text-slate-500">{profile.tagline}</p>
            <p className="mt-1.5 text-xs text-slate-600">{profile.address}</p>
            <p className="text-xs text-slate-600">
              {profile.phone} · {profile.email}
            </p>
            {profile.taxId && (
              <p className="text-[11px] text-slate-500 mt-0.5">ID: {profile.taxId}</p>
            )}
          </div>
          <div className={layout === 'receipt' ? 'text-center pt-1' : 'sm:text-right'}>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              {layout === 'receipt' ? 'Payment Receipt' : 'Invoice'}
            </p>
            <p className="mt-1 font-mono text-base font-bold text-slate-900">
              {invoice.invoiceNo}
            </p>
            <p className="text-xs text-slate-600">Issued: {formatDate(invoice.date)}</p>
            {layout === 'invoice' && (
              <p className="text-xs text-slate-600">Due: {formatDate(invoice.dueDate)}</p>
            )}
            <div className={cn('mt-2', layout === 'receipt' ? 'flex justify-center' : 'flex sm:justify-end')}>
              <Badge
                tone={
                  invoice.status === 'paid'
                    ? 'success'
                    : invoice.status === 'partial'
                      ? 'warning'
                      : 'danger'
                }
              >
                {invoice.status.toUpperCase()}
              </Badge>
            </div>
          </div>
        </div>

        {/* Bill To */}
        <div className="border-b border-slate-200 py-4 text-xs">
          <p className="font-semibold uppercase tracking-wider text-slate-500">Billed To</p>
          <p className="mt-1 text-sm font-bold text-slate-900">{invoice.customerName}</p>
          <p className="text-slate-600">
            {invoice.customerPhone}
            {invoice.customerEmail ? ` · ${invoice.customerEmail}` : ''}
          </p>
        </div>

        {/* Line Items */}
        <div className="py-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider">
                <th className="py-2 font-semibold">Item</th>
                <th className="py-2 text-right font-semibold">Qty</th>
                <th className="py-2 text-right font-semibold">Price</th>
                <th className="py-2 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoice.items.map((item) => {
                const lineTotal = Math.max(0, item.quantity * item.unitPrice - item.discount);
                return (
                  <tr key={item.id}>
                    <td className="py-2.5 pr-2">
                      <p className="font-semibold text-slate-900">{item.name}</p>
                      {item.discount > 0 && (
                        <p className="text-[11px] text-slate-500">
                          Discount: −{formatCurrency(item.discount, prefs.currency)}
                        </p>
                      )}
                    </td>
                    <td className="py-2.5 text-right tabular-nums text-slate-700">
                      {item.quantity}
                    </td>
                    <td className="py-2.5 text-right tabular-nums text-slate-700">
                      {formatCurrency(item.unitPrice, prefs.currency)}
                    </td>
                    <td className="py-2.5 text-right font-semibold tabular-nums text-slate-900">
                      {formatCurrency(lineTotal, prefs.currency)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="ml-auto max-w-xs space-y-1.5 border-t border-slate-200 pt-4 text-xs">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatCurrency(invoice.subtotal, prefs.currency)}</span>
          </div>
          {invoice.discountTotal > 0 && (
            <div className="flex justify-between text-slate-600">
              <span>Discounts</span>
              <span className="tabular-nums">−{formatCurrency(invoice.discountTotal, prefs.currency)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-600">
            <span>
              {invoice.taxLabel} ({invoice.taxRate}%)
            </span>
            <span className="tabular-nums">{formatCurrency(invoice.taxTotal, prefs.currency)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-300 pt-2 text-sm font-bold text-slate-900">
            <span>Grand Total</span>
            <span className="tabular-nums">{formatCurrency(invoice.grandTotal, prefs.currency)}</span>
          </div>
          <div className="flex justify-between text-slate-700">
            <span>Paid ({invoice.paymentMethod})</span>
            <span className="tabular-nums">{formatCurrency(invoice.paidAmount, prefs.currency)}</span>
          </div>
          <div className="flex justify-between font-bold text-slate-900">
            <span>Balance Due</span>
            <span className="tabular-nums">{formatCurrency(invoice.balanceDue, prefs.currency)}</span>
          </div>
        </div>

        {/* Footer Terms */}
        <div className="mt-6 border-t border-slate-200 pt-4 text-[11px] text-slate-500 leading-relaxed">
          {invoice.notes && (
            <p className="mb-2 text-slate-700">
              <span className="font-semibold">Notes:</span> {invoice.notes}
            </p>
          )}
          <p>{profile.footerTerms}</p>
        </div>
      </div>
    </Modal>
  );
}
