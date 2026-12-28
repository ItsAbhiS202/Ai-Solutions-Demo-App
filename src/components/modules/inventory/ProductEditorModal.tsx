import { useEffect, useState } from 'react';
import { Button, Input, Modal, Select, Textarea } from '@/components/ui';
import { useErpStore } from '@/store';
import type { Product } from '@/types/erp';
import { createId } from '@/utils/formatters';

export interface ProductEditorModalProps {
  open: boolean;
  onClose: () => void;
  initial?: Product | null;
  onSave: (product: Product) => Promise<void>;
}

export function ProductEditorModal({
  open,
  onClose,
  initial,
  onSave,
}: ProductEditorModalProps) {
  const categories = useErpStore((s) => s.categories);
  const currency = useErpStore((s) => s.preferences.currency);
  const productsCount = useErpStore((s) => s.products.length);

  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [unit, setUnit] = useState('pcs');
  const [costPrice, setCostPrice] = useState('0');
  const [salePrice, setSalePrice] = useState('0');
  const [stock, setStock] = useState('0');
  const [reorderLevel, setReorderLevel] = useState('5');
  const [supplierName, setSupplierName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setSku(initial.sku);
      setName(initial.name);
      setCategoryId(initial.categoryId);
      setUnit(initial.unit);
      setCostPrice(String(initial.costPrice));
      setSalePrice(String(initial.salePrice));
      setStock(String(initial.stock));
      setReorderLevel(String(initial.reorderLevel));
      setSupplierName(initial.supplierName);
      setDescription(initial.description);
    } else {
      setSku(`SKU-${1001 + productsCount}`);
      setName('');
      setCategoryId(categories[0]?.id ?? '');
      setUnit('pcs');
      setCostPrice('0');
      setSalePrice('0');
      setStock('10');
      setReorderLevel('5');
      setSupplierName('');
      setDescription('');
    }
    setError('');
  }, [open, initial, categories, productsCount]);

  const costNum = Number.parseFloat(costPrice) || 0;
  const saleNum = Number.parseFloat(salePrice) || 0;
  const marginPct = saleNum > 0 ? Math.round(((saleNum - costNum) / saleNum) * 100) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Item name is required.');
      return;
    }
    if (!sku.trim()) {
      setError('SKU code is required.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        id: initial?.id ?? createId('prd'),
        sku: sku.trim().toUpperCase(),
        name: name.trim(),
        categoryId: categoryId || (categories[0]?.id ?? 'cat_core'),
        unit: unit.trim() || 'pcs',
        costPrice: Math.max(0, costNum),
        salePrice: Math.max(0, saleNum),
        stock: Math.max(0, Math.round(Number.parseFloat(stock) || 0)),
        reorderLevel: Math.max(0, Math.round(Number.parseFloat(reorderLevel) || 0)),
        supplierName: supplierName.trim() || 'Internal',
        description: description.trim(),
        updatedAt: new Date().toISOString(),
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
      title={initial ? `Edit ${initial.sku}` : 'Add Catalog Item'}
      description="Maintain stock levels, unit pricing, and reorder thresholds locally."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={saving} onClick={(e) => void handleSubmit(e)}>
            {initial ? 'Save Item' : 'Create Item'}
          </Button>
        </>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            label="SKU Code"
            value={sku}
            onChange={(e) => {
              setSku(e.target.value);
              setError('');
            }}
            className="font-mono"
            required
          />
          <div className="sm:col-span-2">
            <Input
              label="Item Name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="e.g., Standard Unit A"
              required
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <Select
            label="Category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Input
            label="Unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="pcs, box, kit, plan"
          />
          <Input
            label="Supplier / Source"
            value={supplierName}
            onChange={(e) => setSupplierName(e.target.value)}
            placeholder="Vendor name"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <Input
            label={`Cost (${currency})`}
            type="number"
            min="0"
            step="0.01"
            value={costPrice}
            onChange={(e) => setCostPrice(e.target.value)}
          />
          <Input
            label={`Sale Price (${currency})`}
            type="number"
            min="0"
            step="0.01"
            value={salePrice}
            onChange={(e) => setSalePrice(e.target.value)}
            hint={`Margin: ${marginPct}%`}
          />
          <Input
            label="Current Stock"
            type="number"
            min="0"
            step="1"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
          />
          <Input
            label="Reorder Alert At"
            type="number"
            min="0"
            step="1"
            value={reorderLevel}
            onChange={(e) => setReorderLevel(e.target.value)}
          />
        </div>

        <Textarea
          label="Description (Optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short catalog summary or handling note"
          rows={2}
        />

        {error && <p className="text-xs font-medium text-danger-text">{error}</p>}
      </form>
    </Modal>
  );
}
