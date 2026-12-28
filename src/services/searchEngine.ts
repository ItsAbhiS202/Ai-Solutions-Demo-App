import MiniSearch from 'minisearch';
import type {
  Account,
  CurrencyCode,
  DaybookEntry,
  ErpTab,
  Inquiry,
  Product,
  SaleInvoice,
  ServiceOrder,
} from '@/types/erp';
import { formatCurrency } from '@/utils/formatters';

export interface SearchDocument {
  key: string;
  entityId: string;
  module: ErpTab;
  title: string;
  subtitle: string;
  badge: string;
  searchText: string;
}

export interface SearchDataBundle {
  sales: SaleInvoice[];
  serviceOrders: ServiceOrder[];
  products: Product[];
  accounts: Account[];
  inquiries: Inquiry[];
  daybook: DaybookEntry[];
  currency: CurrencyCode;
}

export class GlobalSearchIndex {
  private engine: MiniSearch<SearchDocument>;
  private docsByKey: Map<string, SearchDocument>;

  constructor(data: SearchDataBundle) {
    this.docsByKey = new Map();
    this.engine = new MiniSearch<SearchDocument>({
      idField: 'key',
      fields: ['title', 'subtitle', 'badge', 'searchText'],
      storeFields: ['key', 'entityId', 'module', 'title', 'subtitle', 'badge'],
      searchOptions: {
        boost: { title: 2.2, badge: 1.4 },
        fuzzy: 0.2,
        prefix: true,
      },
    });

    const docs: SearchDocument[] = [];

    for (const sale of data.sales) {
      const doc: SearchDocument = {
        key: `sales:${sale.id}`,
        entityId: sale.id,
        module: 'sales',
        title: `${sale.invoiceNo} — ${sale.customerName}`,
        subtitle: `${formatCurrency(sale.grandTotal, data.currency)} · ${sale.date}`,
        badge: sale.status,
        searchText: `${sale.customerPhone} ${sale.customerEmail ?? ''} ${sale.notes} ${sale.items.map((i) => i.name).join(' ')}`,
      };
      docs.push(doc);
      this.docsByKey.set(doc.key, doc);
    }

    for (const order of data.serviceOrders) {
      const doc: SearchDocument = {
        key: `orders:${order.id}`,
        entityId: order.id,
        module: 'orders',
        title: `${order.orderNo} — ${order.subject}`,
        subtitle: `${order.customerName} · ${order.referenceCode}`,
        badge: order.status.replace('_', ' '),
        searchText: `${order.issueSummary} ${order.assignedTo} ${order.priority} ${order.internalNotes}`,
      };
      docs.push(doc);
      this.docsByKey.set(doc.key, doc);
    }

    for (const product of data.products) {
      const doc: SearchDocument = {
        key: `inventory:${product.id}`,
        entityId: product.id,
        module: 'inventory',
        title: `${product.name}`,
        subtitle: `${product.sku} · ${formatCurrency(product.salePrice, data.currency)} · ${product.stock} ${product.unit}`,
        badge: product.stock <= product.reorderLevel ? 'low stock' : 'in stock',
        searchText: `${product.supplierName} ${product.description}`,
      };
      docs.push(doc);
      this.docsByKey.set(doc.key, doc);
    }

    for (const account of data.accounts) {
      const doc: SearchDocument = {
        key: `accounts:${account.id}`,
        entityId: account.id,
        module: 'accounts',
        title: account.name,
        subtitle: `${account.company || account.type} · ${account.phone}`,
        badge: account.type,
        searchText: `${account.email} ${account.address} ${account.notes}`,
      };
      docs.push(doc);
      this.docsByKey.set(doc.key, doc);
    }

    for (const inquiry of data.inquiries) {
      const doc: SearchDocument = {
        key: `inquiries:${inquiry.id}`,
        entityId: inquiry.id,
        module: 'inquiries',
        title: `${inquiry.name} — ${inquiry.topic}`,
        subtitle: `${inquiry.source} · Est. ${formatCurrency(inquiry.estimatedValue, data.currency)}`,
        badge: inquiry.stage,
        searchText: `${inquiry.phone} ${inquiry.email} ${inquiry.notes}`,
      };
      docs.push(doc);
      this.docsByKey.set(doc.key, doc);
    }

    for (const entry of data.daybook) {
      const doc: SearchDocument = {
        key: `daybook:${entry.id}`,
        entityId: entry.id,
        module: 'daybook',
        title: entry.description,
        subtitle: `${entry.partyName} · ${formatCurrency(entry.amount, data.currency)} · ${entry.date}`,
        badge: entry.direction,
        searchText: `${entry.category} ${entry.referenceNo ?? ''} ${entry.method}`,
      };
      docs.push(doc);
      this.docsByKey.set(doc.key, doc);
    }

    this.engine.addAll(docs);
  }

  search(query: string, limit = 18): SearchDocument[] {
    const trimmed = query.trim();
    if (!trimmed) {
      return [...this.docsByKey.values()].slice(0, limit);
    }
    const hits = this.engine.search(trimmed).slice(0, limit);
    const out: SearchDocument[] = [];
    for (const hit of hits) {
      const found = this.docsByKey.get(String(hit.id));
      if (found) out.push(found);
    }
    return out;
  }
}
