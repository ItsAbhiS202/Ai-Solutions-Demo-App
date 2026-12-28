import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Badge, Button, Input, Modal } from '@/components/ui';
import { useErpStore, notify } from '@/store';
import { createId } from '@/utils/formatters';

export interface CategoryManagerModalProps {
  open: boolean;
  onClose: () => void;
}

const SWATCHES = ['#4f46e5', '#0d9488', '#059669', '#2563eb', '#d97706', '#7c3aed', '#e11d48'];

export function CategoryManagerModal({ open, onClose }: CategoryManagerModalProps) {
  const categories = useErpStore((s) => s.categories);
  const products = useErpStore((s) => s.products);
  const upsertCategory = useErpStore((s) => s.upsertCategory);
  const deleteCategory = useErpStore((s) => s.deleteCategory);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(SWATCHES[0]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await upsertCategory({
      id: createId('cat'),
      name: name.trim(),
      description: description.trim() || 'Catalog group',
      color,
    });
    notify.success('Category added', name.trim());
    setName('');
    setDescription('');
  };

  const handleDelete = async (id: string, catName: string) => {
    const usedCount = products.filter((p) => p.categoryId === id).length;
    if (usedCount > 0) {
      notify.warning(
        'Category still in use',
        `Move ${usedCount} item(s) out of "${catName}" before deleting it.`
      );
      return;
    }
    await deleteCategory(id);
    notify.info('Category removed', catName);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Manage Categories"
      description="Organize your catalog with clean niche-neutral groups."
      size="md"
    >
      <div className="space-y-5">
        <form onSubmit={(e) => void handleAdd(e)} className="rounded-2xl border border-border-subtle bg-subtle p-4 space-y-3">
          <Input
            label="New Category Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Field Kits"
            required
          />
          <Input
            label="Description (Optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What items belong here?"
          />
          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              {SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setColor(hex)}
                  aria-label={`Pick color ${hex}`}
                  className={`h-6 w-6 rounded-full transition-transform ${
                    color === hex ? 'scale-110 ring-2 ring-heading ring-offset-2 ring-offset-[var(--bg-subtle)]' : ''
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <Button type="submit" size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />}>
              Add
            </Button>
          </div>
        </form>

        <div className="divide-y divide-border-subtle rounded-2xl border border-border-default bg-elevated">
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <div key={cat.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-heading">{cat.name}</p>
                    <p className="truncate text-xs text-muted">{cat.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge tone="neutral">{count} SKUs</Badge>
                  <button
                    type="button"
                    onClick={() => void handleDelete(cat.id, cat.name)}
                    aria-label={`Delete ${cat.name}`}
                    className="rounded-lg p-1.5 text-muted hover:bg-danger-bg hover:text-danger-text"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
