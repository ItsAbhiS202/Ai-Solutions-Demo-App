import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  DollarSign,
  Download,
  FileSpreadsheet,
  FolderCog,
  Package,
  Pencil,
  Plus,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { ConfirmDialog, FilterToolbar, StatTile } from '@/components/patterns';
import { Badge, Button, Card, CopyableValue, EmptyState } from '@/components/ui';
import { ProductEditorModal } from './ProductEditorModal';
import { CategoryManagerModal } from './CategoryManagerModal';
import { RestockModal } from './RestockModal';
import { exportRowsToCsv, exportRowsToXlsx } from '@/services/exportService';
import { useErpStore, notify } from '@/store';
import type { Product } from '@/types/erp';
import { formatCurrency } from '@/utils/formatters';
import { cn } from '@/utils/cn';

type StockFilter = 'all' | 'healthy' | 'low' | 'out';
type SortKey = 'name' | 'stock_asc' | 'price_desc';

export function InventoryPage() {
  const products = useErpStore((s) => s.products);
  const categories = useErpStore((s) => s.categories);
  const currency = useErpStore((s) => s.preferences.currency);
  const upsertProduct = useErpStore((s) => s.upsertProduct);
  const adjustStock = useErpStore((s) => s.adjustStock);
  const deleteProduct = useErpStore((s) => s.deleteProduct);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');
  const [sortBy, setSortBy] = useState<SortKey>('name');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [catOpen, setCatOpen] = useState(false);
  const [restockTarget, setRestockTarget] = useState<Product | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const [exporting, setExporting] = useState(false);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (categoryFilter !== 'all' && p.categoryId !== categoryFilter) return false;
      if (stockFilter === 'out' && p.stock > 0) return false;
      if (stockFilter === 'low' && (p.stock === 0 || p.stock > p.reorderLevel)) return false;
      if (stockFilter === 'healthy' && p.stock <= p.reorderLevel) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.supplierName.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'stock_asc') return a.stock - b.stock;
      if (sortBy === 'price_desc') return b.salePrice - a.salePrice;
      return a.name.localeCompare(b.name);
    });
  }, [products, search, categoryFilter, stockFilter, sortBy]);

  const metrics = useMemo(() => {
    let costValue = 0;
    let retailValue = 0;
    let alertCount = 0;
    for (const p of products) {
      costValue += p.costPrice * p.stock;
      retailValue += p.salePrice * p.stock;
      if (p.stock <= p.reorderLevel) alertCount++;
    }
    return { costValue, retailValue, alertCount };
  }, [products]);

  const buildExportRows = () =>
    filtered.map((p) => ({
      SKU: p.sku,
      Name: p.name,
      Category: categoryMap.get(p.categoryId)?.name ?? 'Uncategorized',
      Unit: p.unit,
      Stock: p.stock,
      ReorderLevel: p.reorderLevel,
      CostPrice: p.costPrice,
      SalePrice: p.salePrice,
      Supplier: p.supplierName,
    }));

  const handleExportCsv = () => {
    exportRowsToCsv('inventory-catalog.csv', buildExportRows());
    notify.success('CSV downloaded', `${filtered.length} SKUs exported.`);
  };

  const handleExportXlsx = async () => {
    setExporting(true);
    try {
      await exportRowsToXlsx('inventory-catalog.xlsx', 'Inventory', buildExportRows());
      notify.success('Excel file downloaded', `${filtered.length} SKUs exported.`);
    } finally {
      setExporting(false);
    }
  };

  const stockBadge = (p: Product) => {
    if (p.stock === 0) return { label: 'Out of Stock', tone: 'danger' as const };
    if (p.stock <= p.reorderLevel) return { label: 'Low Stock', tone: 'warning' as const };
    return { label: 'In Stock', tone: 'success' as const };
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Catalog SKUs"
          value={products.length}
          subtitle={`${categories.length} categories`}
          tone="accent"
          icon={<Package className="h-5 w-5" />}
        />
        <StatTile
          label="Valuation (Cost)"
          value={metrics.costValue}
          copyValue={metrics.costValue.toFixed(2)}
          format={(v) => formatCurrency(v, currency)}
          subtitle="Total stock at cost"
          tone="info"
          icon={<DollarSign className="h-5 w-5" />}
        />
        <StatTile
          label="Potential Revenue"
          value={metrics.retailValue}
          copyValue={metrics.retailValue.toFixed(2)}
          format={(v) => formatCurrency(v, currency)}
          subtitle="At current sale price"
          tone="success"
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <StatTile
          label="Stock Alerts"
          value={metrics.alertCount}
          subtitle="Low or depleted SKUs"
          tone={metrics.alertCount > 0 ? 'warning' : 'success'}
          icon={<AlertTriangle className="h-5 w-5" />}
        />
      </div>

      <FilterToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search SKU, name, supplier..."
        filters={
          <>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="h-10 rounded-xl border border-border-default bg-subtle px-3 text-xs font-medium text-heading focus:border-accent-500 focus:outline-none"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <div className="inline-flex rounded-xl border border-border-default bg-subtle p-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'healthy', label: 'Healthy' },
                  { id: 'low', label: 'Low' },
                  { id: 'out', label: 'Out' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStockFilter(opt.id)}
                  className={cn(
                    'rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors',
                    stockFilter === opt.id
                      ? 'bg-elevated text-heading shadow-sm'
                      : 'text-muted hover:text-heading'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                setSortBy((prev) =>
                  prev === 'name' ? 'stock_asc' : prev === 'stock_asc' ? 'price_desc' : 'name'
                )
              }
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border-default bg-subtle px-3 text-xs font-semibold text-heading hover:bg-sunken"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-muted" />
              {sortBy === 'name'
                ? 'Name'
                : sortBy === 'stock_asc'
                  ? 'Lowest Stock'
                  : 'Highest Price'}
            </button>
          </>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<FolderCog className="h-3.5 w-3.5" />}
              onClick={() => setCatOpen(true)}
            >
              Categories
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={handleExportCsv}
            >
              CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              loading={exporting}
              leftIcon={<FileSpreadsheet className="h-3.5 w-3.5" />}
              onClick={() => void handleExportXlsx()}
            >
              XLSX
            </Button>
            <Button
              size="sm"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => {
                setEditing(null);
                setEditorOpen(true);
              }}
            >
              Add Item
            </Button>
          </>
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="No catalog items match"
          description="Clear filters or add a new SKU to your local inventory catalog."
          action={
            <Button
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setEditing(null);
                setEditorOpen(true);
              }}
            >
              Add Item
            </Button>
          }
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle bg-subtle text-[11px] font-semibold uppercase tracking-wider text-muted">
                  <th className="px-5 py-3">Item &amp; SKU</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Cost</th>
                  <th className="px-4 py-3 text-right">Sale Price</th>
                  <th className="px-4 py-3 text-right">On Hand</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filtered.map((p) => {
                  const cat = categoryMap.get(p.categoryId);
                  const st = stockBadge(p);
                  return (
                    <tr key={p.id} className="hover:bg-subtle/70 transition-colors">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-heading">{p.name}</p>
                        <p className="font-mono text-[11px] text-muted">
                          {p.sku} · {p.supplierName}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-body">
                          <span
                            className="h-2.5 w-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: cat?.color ?? '#64748b' }}
                          />
                          {cat?.name ?? 'Uncategorized'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-muted">
                        {formatCurrency(p.costPrice, currency)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <CopyableValue value={p.salePrice.toFixed(2)} label={p.sku}>
                          <span className="font-mono text-xs font-bold text-heading tabular-nums">
                            {formatCurrency(p.salePrice, currency)}
                          </span>
                        </CopyableValue>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs font-bold text-heading tabular-nums">
                        {p.stock}{' '}
                        <span className="font-sans font-normal text-muted">{p.unit}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge tone={st.tone} dot>
                          {st.label}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setRestockTarget(p)}
                            className="rounded-lg bg-accent-50 px-2.5 py-1 text-[11px] font-semibold text-accent-700 hover:bg-accent-100 dark:text-accent-500"
                          >
                            Adjust
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(p);
                              setEditorOpen(true);
                            }}
                            aria-label="Edit item"
                            className="rounded-lg p-1.5 text-muted hover:bg-sunken hover:text-heading"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(p)}
                            aria-label="Delete item"
                            className="rounded-lg p-1.5 text-muted hover:bg-danger-bg hover:text-danger-text"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ProductEditorModal
        open={editorOpen}
        onClose={() => {
          setEditorOpen(false);
          setEditing(null);
        }}
        initial={editing}
        onSave={async (prod) => {
          await upsertProduct(prod);
          notify.success(editing ? 'Item updated' : 'Item added', `${prod.sku} — ${prod.name}`);
          setEditing(null);
        }}
      />

      <CategoryManagerModal open={catOpen} onClose={() => setCatOpen(false)} />

      <RestockModal
        product={restockTarget}
        onClose={() => setRestockTarget(null)}
        onAdjust={async (id, delta, reason) => {
          await adjustStock(id, delta, reason);
          notify.success('Stock updated', reason);
        }}
      />

      <ConfirmDialog
        open={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return;
          await deleteProduct(pendingDelete.id);
          notify.info('Moved to Recycle Bin', pendingDelete.name);
          setPendingDelete(null);
        }}
        title="Move SKU to Recycle Bin?"
        description={`${pendingDelete?.sku ?? ''} — ${pendingDelete?.name ?? ''} will be removed from Inventory. Restore anytime from Settings → Recycle Bin.`}
        confirmLabel="Move to Bin"
      />
    </div>
  );
}
