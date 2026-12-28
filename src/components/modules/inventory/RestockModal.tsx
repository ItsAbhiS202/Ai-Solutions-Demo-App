import { useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { Button, Input, Modal, Select } from '@/components/ui';
import type { Product } from '@/types/erp';

export interface RestockModalProps {
  product: Product | null;
  onClose: () => void;
  onAdjust: (id: string, delta: number, reason: string) => Promise<void>;
}

export function RestockModal({ product, onClose, onAdjust }: RestockModalProps) {
  const [mode, setMode] = useState<'add' | 'remove'>('add');
  const [qty, setQty] = useState('5');
  const [reason, setReason] = useState('Restock Delivery');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!product) return;
    setMode('add');
    setQty('5');
    setReason('Restock Delivery');
  }, [product]);

  if (!product) return null;

  const amount = Math.max(0, Math.round(Number.parseFloat(qty) || 0));
  const delta = mode === 'add' ? amount : -amount;
  const projected = Math.max(0, product.stock + delta);

  const handleConfirm = async () => {
    if (amount <= 0) return;
    setSaving(true);
    try {
      await onAdjust(product.id, delta, reason);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={!!product}
      onClose={onClose}
      title={`Adjust Stock — ${product.name}`}
      description={`${product.sku} · Current on hand: ${product.stock} ${product.unit}`}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={amount <= 0}
            loading={saving}
            onClick={() => void handleConfirm()}
          >
            Update to {projected} {product.unit}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-sunken p-1">
          <button
            type="button"
            onClick={() => {
              setMode('add');
              setReason('Restock Delivery');
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
              mode === 'add'
                ? 'bg-success-solid text-white shadow-sm'
                : 'text-muted hover:text-heading'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Stock
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('remove');
              setReason('Inventory Count');
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
              mode === 'remove'
                ? 'bg-danger-solid text-white shadow-sm'
                : 'text-muted hover:text-heading'
            }`}
          >
            <Minus className="h-3.5 w-3.5" />
            Deduct Stock
          </button>
        </div>

        <Input
          label={`Quantity (${product.unit})`}
          type="number"
          min="1"
          step="1"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
        />

        <Select label="Reason" value={reason} onChange={(e) => setReason(e.target.value)}>
          <option value="Restock Delivery">Restock Delivery</option>
          <option value="Customer Return">Customer Return</option>
          <option value="Inventory Count">Inventory Count Adjustment</option>
          <option value="Damaged / Shrinkage">Damaged / Shrinkage</option>
          <option value="Internal Use">Internal Use</option>
        </Select>

        <div className="flex items-center justify-between rounded-xl border border-border-subtle bg-subtle px-4 py-3 text-xs">
          <span className="text-muted">Projected On-Hand</span>
          <span className="font-mono text-sm font-bold text-heading tabular-nums">
            {product.stock} → {projected} {product.unit}
          </span>
        </div>
      </div>
    </Modal>
  );
}
