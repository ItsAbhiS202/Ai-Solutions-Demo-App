import { Printer } from 'lucide-react';
import { Badge, Button, Modal } from '@/components/ui';
import { useErpStore } from '@/store';
import type { ServiceOrder } from '@/types/erp';
import { formatCurrency, formatDate } from '@/utils/formatters';

export interface PrintableOrderSlipModalProps {
  order: ServiceOrder | null;
  onClose: () => void;
}

export function PrintableOrderSlipModal({
  order,
  onClose,
}: PrintableOrderSlipModalProps) {
  const prefs = useErpStore((s) => s.preferences);
  if (!order) return null;

  const profile = prefs.businessProfile;
  const balance = Math.max(0, order.estimatedTotal - order.advancePaid);

  return (
    <Modal
      open={!!order}
      onClose={onClose}
      title={`Service Slip ${order.orderNo}`}
      description="Clean white-label intake & handover slip ready to print."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} className="no-print">
            Close
          </Button>
          <Button
            onClick={() => window.print()}
            leftIcon={<Printer className="h-4 w-4" />}
            className="no-print"
          >
            Print Slip
          </Button>
        </>
      }
    >
      <div className="print-surface rounded-2xl border border-border-default bg-white p-6 text-slate-900 sm:p-8 text-sm space-y-5">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-xl font-bold text-slate-900">{profile.name}</h3>
            <p className="text-xs text-slate-500">{profile.tagline}</p>
            <p className="mt-1 text-xs text-slate-600">{profile.address}</p>
            <p className="text-xs text-slate-600">
              {profile.phone} · {profile.email}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              Service Order Slip
            </p>
            <p className="mt-1 font-mono text-base font-bold text-slate-900">{order.orderNo}</p>
            <p className="text-xs text-slate-600">Ref: {order.referenceCode}</p>
            <p className="text-xs text-slate-600">Promised: {formatDate(order.promisedDate)}</p>
          </div>
        </div>

        <div className="grid gap-4 border-b border-slate-200 pb-4 text-xs sm:grid-cols-2">
          <div>
            <p className="font-semibold uppercase tracking-wider text-slate-500">Client</p>
            <p className="mt-1 text-sm font-bold text-slate-900">{order.customerName}</p>
            <p className="text-slate-600">{order.customerPhone}</p>
          </div>
          <div>
            <p className="font-semibold uppercase tracking-wider text-slate-500">Order Status</p>
            <div className="mt-1.5 flex items-center gap-2">
              <Badge tone="info" className="capitalize">
                {order.status.replace('_', ' ')}
              </Badge>
              <Badge tone="neutral" className="capitalize">
                {order.priority} priority
              </Badge>
            </div>
            <p className="mt-1 text-slate-600">Assigned: {order.assignedTo}</p>
          </div>
        </div>

        <div className="space-y-1 text-xs">
          <p className="font-semibold uppercase tracking-wider text-slate-500">
            Subject &amp; Work Summary
          </p>
          <p className="text-sm font-bold text-slate-900">{order.subject}</p>
          <p className="text-slate-700 leading-relaxed">{order.issueSummary}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider">
                <th className="py-2 font-semibold">Description</th>
                <th className="py-2 text-right font-semibold">Qty</th>
                <th className="py-2 text-right font-semibold">Rate</th>
                <th className="py-2 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.parts.map((part) => (
                <tr key={part.id}>
                  <td className="py-2 text-slate-800">{part.name}</td>
                  <td className="py-2 text-right tabular-nums text-slate-700">{part.quantity}</td>
                  <td className="py-2 text-right tabular-nums text-slate-700">
                    {formatCurrency(part.unitPrice, prefs.currency)}
                  </td>
                  <td className="py-2 text-right font-semibold tabular-nums text-slate-900">
                    {formatCurrency(part.quantity * part.unitPrice, prefs.currency)}
                  </td>
                </tr>
              ))}
              <tr>
                <td className="py-2 text-slate-800">Labor &amp; Handling</td>
                <td className="py-2 text-right tabular-nums text-slate-700">1</td>
                <td className="py-2 text-right tabular-nums text-slate-700">
                  {formatCurrency(order.laborCharge, prefs.currency)}
                </td>
                <td className="py-2 text-right font-semibold tabular-nums text-slate-900">
                  {formatCurrency(order.laborCharge, prefs.currency)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="ml-auto max-w-xs space-y-1.5 border-t border-slate-200 pt-3 text-xs">
          <div className="flex justify-between font-bold text-slate-900 text-sm">
            <span>Estimated Total</span>
            <span className="tabular-nums">
              {formatCurrency(order.estimatedTotal, prefs.currency)}
            </span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Advance Paid</span>
            <span className="tabular-nums">
              {formatCurrency(order.advancePaid, prefs.currency)}
            </span>
          </div>
          <div className="flex justify-between font-bold text-slate-900">
            <span>Remaining Balance</span>
            <span className="tabular-nums">{formatCurrency(balance, prefs.currency)}</span>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-4 text-[11px] text-slate-500">
          {profile.footerTerms}
        </div>
      </div>
    </Modal>
  );
}
