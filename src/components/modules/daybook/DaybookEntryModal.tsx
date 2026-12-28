import { useEffect, useState } from 'react';
import { Button, Input, Modal, Select } from '@/components/ui';
import type { DaybookDirection, DaybookEntry, PaymentMethod } from '@/types/erp';
import { createId, todayIsoDate } from '@/utils/formatters';

export interface DaybookEntryModalProps {
  open: boolean;
  onClose: () => void;
  initial?: DaybookEntry | null;
  onSave: (entry: DaybookEntry) => Promise<void>;
}

const CATEGORIES: Record<DaybookDirection, readonly string[]> = {
  inflow: [
    'Sales Receipt',
    'Invoice Payment',
    'Service Advance',
    'Service Settlement',
    'Other Inflow',
  ],
  outflow: [
    'Inventory Restock',
    'Courier & Shipping',
    'Utilities',
    'Office Supplies',
    'Marketing',
    'Workspace Upkeep',
    'Other Expense',
  ],
};

export function DaybookEntryModal({
  open,
  onClose,
  initial,
  onSave,
}: DaybookEntryModalProps) {
  const [direction, setDirection] = useState<DaybookDirection>('inflow');
  const [date, setDate] = useState(todayIsoDate());
  const [time, setTime] = useState('10:00');
  const [category, setCategory] = useState(CATEGORIES.inflow[0]);
  const [partyName, setPartyName] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('card');
  const [referenceNo, setReferenceNo] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setDirection(initial.direction);
      setDate(initial.date);
      setTime(initial.time);
      setCategory(initial.category);
      setPartyName(initial.partyName);
      setDescription(initial.description);
      setAmount(String(initial.amount));
      setMethod(initial.method);
      setReferenceNo(initial.referenceNo ?? '');
    } else {
      setDirection('inflow');
      setDate(todayIsoDate());
      setTime(new Date().toTimeString().slice(0, 5));
      setCategory(CATEGORIES.inflow[0]);
      setPartyName('');
      setDescription('');
      setAmount('');
      setMethod('card');
      setReferenceNo('');
    }
    setError('');
  }, [open, initial]);

  const handleDirectionChange = (next: DaybookDirection) => {
    setDirection(next);
    setCategory(CATEGORIES[next][0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number.parseFloat(amount);
    if (!description.trim()) {
      setError('Please add a short description for this entry.');
      return;
    }
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError('Amount must be greater than zero.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        id: initial?.id ?? createId('db'),
        date,
        time,
        direction,
        category,
        partyName: partyName.trim() || 'General',
        description: description.trim(),
        amount: Math.round(numeric * 100) / 100,
        method,
        referenceNo: referenceNo.trim() || undefined,
        createdAt: initial?.createdAt ?? new Date().toISOString(),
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
      title={initial ? 'Edit Journal Entry' : 'Log Daybook Entry'}
      description="Track daily cash inflows and outflows directly in browser storage."
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={saving} onClick={(e) => void handleSubmit(e)}>
            {initial ? 'Save Changes' : 'Add Entry'}
          </Button>
        </>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-sunken p-1">
          {(['inflow', 'outflow'] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => handleDirectionChange(dir)}
              className={`rounded-lg py-2 text-xs font-semibold capitalize transition-colors ${
                direction === dir
                  ? dir === 'inflow'
                    ? 'bg-success-solid text-white shadow-sm'
                    : 'bg-danger-solid text-white shadow-sm'
                  : 'text-muted hover:text-heading'
              }`}
            >
              {dir === 'inflow' ? 'Cash Inflow (+)' : 'Cash Outflow (−)'}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
          <Input
            label="Time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES[direction].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          <Select
            label="Payment Method"
            value={method}
            onChange={(e) => setMethod(e.target.value as PaymentMethod)}
          >
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="transfer">Bank Transfer</option>
            <option value="other">Other</option>
          </Select>
        </div>

        <Input
          label="Description"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setError('');
          }}
          placeholder="e.g., Counter order payment or shipping dispatch"
          required
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Party / Payee"
            value={partyName}
            onChange={(e) => setPartyName(e.target.value)}
            placeholder="e.g., Maya Chen"
          />
          <Input
            label="Amount"
            type="number"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setError('');
            }}
            placeholder="0.00"
            required
          />
        </div>

        <Input
          label="Reference No. (Optional)"
          value={referenceNo}
          onChange={(e) => setReferenceNo(e.target.value)}
          placeholder="e.g., INV-26-0012 or ORD-26-0004"
        />

        {error && <p className="text-xs font-medium text-danger-text">{error}</p>}
      </form>
    </Modal>
  );
}
