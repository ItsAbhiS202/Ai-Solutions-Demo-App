import { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, ClipboardList, Receipt } from 'lucide-react';
import { Badge, Button, CopyableValue, Drawer, Input, Select } from '@/components/ui';
import { useErpStore, notify } from '@/store';
import type { Account, PaymentMethod } from '@/types/erp';
import { createId, formatCurrency, formatDate, todayIsoDate } from '@/utils/formatters';

export interface AccountLedgerDrawerProps {
  account: Account | null;
  onClose: () => void;
}

export function AccountLedgerDrawer({ account, onClose }: AccountLedgerDrawerProps) {
  const currency = useErpStore((s) => s.preferences.currency);
  const sales = useErpStore((s) => s.sales);
  const serviceOrders = useErpStore((s) => s.serviceOrders);
  const accounts = useErpStore((s) => s.accounts);
  const recordAccountPayment = useErpStore((s) => s.recordAccountPayment);

  // Pull live reactive account snapshot so balance updates immediately after recording payment
  const liveAccount = useMemo(
    () => (account ? accounts.find((a) => a.id === account.id) ?? account : null),
    [account, accounts]
  );

  const [direction, setDirection] = useState<'in' | 'out'>('in');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('transfer');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const linkedSales = useMemo(
    () =>
      liveAccount
        ? sales.filter(
            (s) => s.accountId === liveAccount.id || s.customerName === liveAccount.name
          )
        : [],
    [liveAccount, sales]
  );

  const linkedOrders = useMemo(
    () =>
      liveAccount
        ? serviceOrders.filter(
            (o) => o.accountId === liveAccount.id || o.customerName === liveAccount.name
          )
        : [],
    [liveAccount, serviceOrders]
  );

  if (!liveAccount) return null;

  const handleRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number.parseFloat(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      notify.warning('Enter a valid amount', 'Payment must be greater than zero.');
      return;
    }
    setSaving(true);
    try {
      await recordAccountPayment(liveAccount.id, {
        id: createId('pay'),
        date: todayIsoDate(),
        amount: Math.round(numeric * 100) / 100,
        direction,
        method,
        note: note.trim() || (direction === 'in' ? 'Payment received' : 'Vendor payout'),
      });
      notify.success(
        direction === 'in' ? 'Payment recorded' : 'Payout recorded',
        `${formatCurrency(numeric, currency)} applied to ${liveAccount.name}.`
      );
      setAmount('');
      setNote('');
    } finally {
      setSaving(false);
    }
  };

  const balTone =
    liveAccount.balance > 0 ? 'warning' : liveAccount.balance < 0 ? 'info' : 'success';
  const balLabel =
    liveAccount.balance > 0
      ? 'Receivable'
      : liveAccount.balance < 0
        ? 'Payable'
        : 'Settled';

  return (
    <Drawer
      open={!!liveAccount}
      onClose={onClose}
      title={liveAccount.name}
      subtitle={`${liveAccount.company} · ${liveAccount.phone}`}
      widthClass="max-w-xl"
    >
      <div className="space-y-6">
        {/* Balance Banner */}
        <div className="flex items-center justify-between rounded-2xl border border-border-default bg-subtle p-4">
          <div>
            <p className="text-xs font-medium text-muted">Current Ledger Balance</p>
            <p className="mt-1 text-2xl font-bold text-heading">
              <CopyableValue value={liveAccount.balance.toFixed(2)} label={liveAccount.name}>
                <span className="font-mono tabular-nums">
                  {formatCurrency(Math.abs(liveAccount.balance), currency)}
                </span>
              </CopyableValue>
            </p>
          </div>
          <Badge tone={balTone} dot>
            {balLabel}
          </Badge>
        </div>

        {/* Inline Settlement Form */}
        <form onSubmit={(e) => void handleRecord(e)} className="rounded-2xl border border-border-default bg-elevated p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Record Ledger Payment
          </h3>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-sunken p-1">
            <button
              type="button"
              onClick={() => setDirection('in')}
              className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                direction === 'in' ? 'bg-success-solid text-white' : 'text-muted hover:text-heading'
              }`}
            >
              Receipt (In)
            </button>
            <button
              type="button"
              onClick={() => setDirection('out')}
              className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                direction === 'out' ? 'bg-info-solid text-white' : 'text-muted hover:text-heading'
              }`}
            >
              Payout (Out)
            </button>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Input
              label="Amount"
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
            />
            <Select label="Method" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
              <option value="transfer">Bank Transfer</option>
              <option value="card">Card</option>
              <option value="cash">Cash</option>
              <option value="other">Other</option>
            </Select>
          </div>
          <Input
            label="Note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Invoice settlement, advance, etc."
          />
          <Button type="submit" size="sm" loading={saving} className="w-full">
            Save Payment to Ledger
          </Button>
        </form>

        {/* Payment History */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Payment History ({liveAccount.payments.length})
          </h3>
          {liveAccount.payments.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border-default p-4 text-center text-xs text-muted">
              No settlements logged yet.
            </p>
          ) : (
            <div className="divide-y divide-border-subtle rounded-2xl border border-border-default bg-elevated">
              {liveAccount.payments.map((pay) => (
                <div key={pay.id} className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        pay.direction === 'in'
                          ? 'bg-success-bg text-success-solid'
                          : 'bg-info-bg text-info-solid'
                      }`}
                    >
                      {pay.direction === 'in' ? (
                        <ArrowDownLeft className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-heading">{pay.note}</p>
                      <p className="text-muted capitalize">
                        {formatDate(pay.date)} · {pay.method}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-heading tabular-nums">
                    {pay.direction === 'in' ? '+' : '−'}
                    {formatCurrency(pay.amount, currency)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Linked Invoices & Service Orders */}
        <div className="space-y-2.5">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
            <Receipt className="h-3.5 w-3.5" />
            Linked Invoices ({linkedSales.length})
          </h3>
          {linkedSales.length === 0 ? (
            <p className="text-xs text-muted">No invoices linked to this account.</p>
          ) : (
            <div className="space-y-2">
              {linkedSales.map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between rounded-xl border border-border-subtle bg-subtle px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-mono font-bold text-heading">{inv.invoiceNo}</p>
                    <p className="text-muted">{formatDate(inv.date)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-bold text-heading tabular-nums">
                      {formatCurrency(inv.grandTotal, currency)}
                    </p>
                    <Badge tone={inv.status === 'paid' ? 'success' : 'warning'} className="mt-0.5 capitalize text-[10px]">
                      {inv.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-2.5">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
            <ClipboardList className="h-3.5 w-3.5" />
            Linked Service Orders ({linkedOrders.length})
          </h3>
          {linkedOrders.length === 0 ? (
            <p className="text-xs text-muted">No service orders linked to this account.</p>
          ) : (
            <div className="space-y-2">
              {linkedOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="flex items-center justify-between rounded-xl border border-border-subtle bg-subtle px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-mono font-bold text-heading">{ord.orderNo}</p>
                    <p className="truncate text-muted">{ord.subject}</p>
                  </div>
                  <Badge tone="info" className="capitalize shrink-0 text-[10px]">
                    {ord.status.replace('_', ' ')}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Drawer>
  );
}
