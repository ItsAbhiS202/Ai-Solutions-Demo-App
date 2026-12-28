import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type {
  Account,
  AccountPaymentEntry,
  ActivityLog,
  AppPreferences,
  AttachmentRecord,
  Category,
  DaybookEntry,
  DemoDataSnapshot,
  ErpTab,
  Inquiry,
  Product,
  RecycleBinItem,
  RecycleEntityType,
  SaleInvoice,
  ServiceOrder,
  ServiceOrderStatus,
} from '@/types/erp';
import { applyThemeToDocument } from '@/tokens/theme';
import {
  dbClearAllStores,
  dbDelete,
  dbGetAll,
  dbGetMeta,
  dbPut,
  dbPutMany,
  dbSetMeta,
  type EntityStoreName,
} from '@/storage/db';
import { DEFAULT_PREFERENCES, loadPreferences, savePreferences } from '@/storage/preferences';
import { createSeedDataset, SEED_VERSION } from '@/storage/seedData';
import { createId } from '@/utils/formatters';

export interface ErpState {
  hydrated: boolean;
  hydrating: boolean;
  activeTab: ErpTab;
  preferences: AppPreferences;

  sales: SaleInvoice[];
  serviceOrders: ServiceOrder[];
  products: Product[];
  categories: Category[];
  accounts: Account[];
  inquiries: Inquiry[];
  daybook: DaybookEntry[];
  activityLogs: ActivityLog[];
  recycleBin: RecycleBinItem[];
  attachments: AttachmentRecord[];
}

export interface ErpActions {
  hydrate: () => Promise<void>;
  resetDemoData: () => Promise<void>;
  setActiveTab: (tab: ErpTab) => void;
  updatePreferences: (patch: Partial<AppPreferences>) => void;
  updateBusinessProfile: (patch: Partial<AppPreferences['businessProfile']>) => void;
  updateTaxConfig: (patch: Partial<AppPreferences['tax']>) => void;

  // Sales
  upsertSale: (sale: SaleInvoice) => Promise<void>;
  deleteSale: (id: string) => Promise<void>;

  // Service Orders
  upsertServiceOrder: (order: ServiceOrder) => Promise<void>;
  updateOrderStatus: (id: string, status: ServiceOrderStatus) => Promise<void>;
  deleteServiceOrder: (id: string) => Promise<void>;
  addOrderAttachment: (attachment: AttachmentRecord) => Promise<void>;
  removeOrderAttachment: (attachmentId: string, orderId: string) => Promise<void>;

  // Inventory & Categories
  upsertProduct: (product: Product) => Promise<void>;
  adjustStock: (id: string, delta: number, reason?: string) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  upsertCategory: (category: Category) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  // Accounts
  upsertAccount: (account: Account) => Promise<void>;
  recordAccountPayment: (accountId: string, entry: AccountPaymentEntry) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;

  // Inquiries
  upsertInquiry: (inquiry: Inquiry) => Promise<void>;
  deleteInquiry: (id: string) => Promise<void>;

  // Daybook
  upsertDaybookEntry: (entry: DaybookEntry) => Promise<void>;
  deleteDaybookEntry: (id: string) => Promise<void>;

  // Recycle Bin
  restoreFromRecycleBin: (binId: string) => Promise<void>;
  purgeRecycleBinItem: (binId: string) => Promise<void>;
  emptyRecycleBin: () => Promise<void>;

  // Backup / Restore
  buildSnapshot: () => DemoDataSnapshot;
  importSnapshot: (snapshot: DemoDataSnapshot) => Promise<void>;
}

export type ErpStore = ErpState & ErpActions;

function sortByDateDesc<T extends { createdAt?: string; updatedAt?: string; date?: string }>(
  items: T[]
): T[] {
  return [...items].sort((a, b) => {
    const av = a.date ?? a.updatedAt ?? a.createdAt ?? '';
    const bv = b.date ?? b.updatedAt ?? b.createdAt ?? '';
    return bv.localeCompare(av);
  });
}

function makeActivity(
  actor: string,
  module: ErpTab,
  action: string,
  summary: string
): ActivityLog {
  return {
    id: createId('log'),
    timestamp: new Date().toISOString(),
    actor: actor.charAt(0).toUpperCase() + actor.slice(1),
    module,
    action,
    summary,
  };
}

const initialPrefs = loadPreferences();
if (typeof document !== 'undefined') {
  applyThemeToDocument(initialPrefs.themeMode, initialPrefs.accent);
}

export const useErpStore = create<ErpStore>()(
  subscribeWithSelector((set, get) => {
    const pushLog = async (module: ErpTab, action: string, summary: string) => {
      const log = makeActivity(get().preferences.role, module, action, summary);
      set((state) => ({
        activityLogs: [log, ...state.activityLogs].slice(0, 120),
      }));
      await dbPut('activityLogs', log);
    };

    const softDelete = async (
      entityType: RecycleEntityType,
      entityId: string,
      label: string,
      payload: unknown,
      module: ErpTab
    ) => {
      const binItem: RecycleBinItem = {
        id: createId('bin'),
        entityType,
        entityId,
        label,
        deletedAt: new Date().toISOString(),
        payload,
      };
      set((state) => ({
        recycleBin: [binItem, ...state.recycleBin],
      }));
      await Promise.all([
        dbDelete(entityType as EntityStoreName, entityId),
        dbPut('recycleBin', binItem),
      ]);
      await pushLog(module, 'Moved to Recycle Bin', label);
    };

    const seedAndLoad = async () => {
      const seed = createSeedDataset();
      await dbClearAllStores();
      await Promise.all([
        dbPutMany('categories', seed.categories),
        dbPutMany('products', seed.products),
        dbPutMany('accounts', seed.accounts),
        dbPutMany('sales', seed.sales),
        dbPutMany('serviceOrders', seed.serviceOrders),
        dbPutMany('inquiries', seed.inquiries),
        dbPutMany('daybook', seed.daybook),
        dbPutMany('activityLogs', seed.activityLogs),
        dbSetMeta('seedVersion', SEED_VERSION),
      ]);
      set({
        categories: seed.categories,
        products: seed.products,
        accounts: seed.accounts,
        sales: sortByDateDesc(seed.sales),
        serviceOrders: sortByDateDesc(seed.serviceOrders),
        inquiries: sortByDateDesc(seed.inquiries),
        daybook: sortByDateDesc(seed.daybook),
        activityLogs: [...seed.activityLogs].sort((a, b) =>
          b.timestamp.localeCompare(a.timestamp)
        ),
        recycleBin: [],
        attachments: [],
        hydrated: true,
        hydrating: false,
      });
    };

    return {
      hydrated: false,
      hydrating: false,
      activeTab: 'gateway',
      preferences: initialPrefs,

      sales: [],
      serviceOrders: [],
      products: [],
      categories: [],
      accounts: [],
      inquiries: [],
      daybook: [],
      activityLogs: [],
      recycleBin: [],
      attachments: [],

      hydrate: async () => {
        if (get().hydrated || get().hydrating) return;
        set({ hydrating: true });
        try {
          const version = await dbGetMeta('seedVersion');
          const [categories, products] = await Promise.all([
            dbGetAll('categories'),
            dbGetAll('products'),
          ]);

          if (version !== SEED_VERSION || (categories.length === 0 && products.length === 0)) {
            await seedAndLoad();
            return;
          }

          const [
            accounts,
            sales,
            serviceOrders,
            inquiries,
            daybook,
            activityLogs,
            recycleBin,
            attachments,
          ] = await Promise.all([
            dbGetAll('accounts'),
            dbGetAll('sales'),
            dbGetAll('serviceOrders'),
            dbGetAll('inquiries'),
            dbGetAll('daybook'),
            dbGetAll('activityLogs'),
            dbGetAll('recycleBin'),
            dbGetAll('attachments'),
          ]);

          set({
            categories,
            products,
            accounts,
            sales: sortByDateDesc(sales),
            serviceOrders: sortByDateDesc(serviceOrders),
            inquiries: sortByDateDesc(inquiries),
            daybook: sortByDateDesc(daybook),
            activityLogs: [...activityLogs].sort((a, b) =>
              b.timestamp.localeCompare(a.timestamp)
            ),
            recycleBin: [...recycleBin].sort((a, b) =>
              b.deletedAt.localeCompare(a.deletedAt)
            ),
            attachments,
            hydrated: true,
            hydrating: false,
          });
        } catch (err) {
          console.warn('[demo-store] Hydration fallback to seed:', err);
          await seedAndLoad();
        }
      },

      resetDemoData: async () => {
        set({ hydrating: true });
        const freshPrefs: AppPreferences = {
          ...DEFAULT_PREFERENCES,
          themeMode: get().preferences.themeMode,
          accent: get().preferences.accent,
        };
        savePreferences(freshPrefs);
        applyThemeToDocument(freshPrefs.themeMode, freshPrefs.accent);
        set({ preferences: freshPrefs });
        await seedAndLoad();
      },

      setActiveTab: (tab) => set({ activeTab: tab }),

      updatePreferences: (patch) => {
        const next: AppPreferences = { ...get().preferences, ...patch };
        set({ preferences: next });
        savePreferences(next);
        if (patch.themeMode !== undefined || patch.accent !== undefined) {
          applyThemeToDocument(next.themeMode, next.accent);
        }
      },

      updateBusinessProfile: (patch) => {
        const current = get().preferences;
        const next: AppPreferences = {
          ...current,
          businessProfile: { ...current.businessProfile, ...patch },
        };
        set({ preferences: next });
        savePreferences(next);
      },

      updateTaxConfig: (patch) => {
        const current = get().preferences;
        const next: AppPreferences = {
          ...current,
          tax: { ...current.tax, ...patch },
        };
        set({ preferences: next });
        savePreferences(next);
      },

      // Sales
      upsertSale: async (sale) => {
        const exists = get().sales.some((s) => s.id === sale.id);
        set((state) => ({
          sales: sortByDateDesc(
            exists
              ? state.sales.map((s) => (s.id === sale.id ? sale : s))
              : [sale, ...state.sales]
          ),
        }));
        await dbPut('sales', sale);
        await pushLog(
          'sales',
          exists ? 'Updated invoice' : 'Created invoice',
          `${sale.invoiceNo} — ${sale.customerName}`
        );
      },

      deleteSale: async (id) => {
        const target = get().sales.find((s) => s.id === id);
        if (!target) return;
        set((state) => ({ sales: state.sales.filter((s) => s.id !== id) }));
        await softDelete('sales', id, `${target.invoiceNo} (${target.customerName})`, target, 'sales');
      },

      // Service Orders
      upsertServiceOrder: async (order) => {
        const exists = get().serviceOrders.some((o) => o.id === order.id);
        set((state) => ({
          serviceOrders: sortByDateDesc(
            exists
              ? state.serviceOrders.map((o) => (o.id === order.id ? order : o))
              : [order, ...state.serviceOrders]
          ),
        }));
        await dbPut('serviceOrders', order);
        await pushLog(
          'orders',
          exists ? 'Updated order' : 'Created order',
          `${order.orderNo} — ${order.subject}`
        );
      },

      updateOrderStatus: async (id, status) => {
        const existing = get().serviceOrders.find((o) => o.id === id);
        if (!existing) return;
        const updated: ServiceOrder = {
          ...existing,
          status,
          updatedAt: new Date().toISOString(),
        };
        set((state) => ({
          serviceOrders: state.serviceOrders.map((o) => (o.id === id ? updated : o)),
        }));
        await dbPut('serviceOrders', updated);
        await pushLog(
          'orders',
          'Updated status',
          `${updated.orderNo} → ${status.replace('_', ' ')}`
        );
      },

      deleteServiceOrder: async (id) => {
        const target = get().serviceOrders.find((o) => o.id === id);
        if (!target) return;
        set((state) => ({
          serviceOrders: state.serviceOrders.filter((o) => o.id !== id),
        }));
        await softDelete('serviceOrders', id, `${target.orderNo} (${target.subject})`, target, 'orders');
      },

      addOrderAttachment: async (attachment) => {
        const order = get().serviceOrders.find((o) => o.id === attachment.orderId);
        set((state) => ({
          attachments: [attachment, ...state.attachments],
          serviceOrders: order
            ? state.serviceOrders.map((o) =>
                o.id === attachment.orderId
                  ? {
                      ...o,
                      attachmentIds: [...o.attachmentIds, attachment.id],
                      updatedAt: new Date().toISOString(),
                    }
                  : o
              )
            : state.serviceOrders,
        }));
        await dbPut('attachments', attachment);
        if (order) {
          await dbPut('serviceOrders', {
            ...order,
            attachmentIds: [...order.attachmentIds, attachment.id],
            updatedAt: new Date().toISOString(),
          });
        }
      },

      removeOrderAttachment: async (attachmentId, orderId) => {
        const order = get().serviceOrders.find((o) => o.id === orderId);
        set((state) => ({
          attachments: state.attachments.filter((a) => a.id !== attachmentId),
          serviceOrders: order
            ? state.serviceOrders.map((o) =>
                o.id === orderId
                  ? {
                      ...o,
                      attachmentIds: o.attachmentIds.filter((x) => x !== attachmentId),
                      updatedAt: new Date().toISOString(),
                    }
                  : o
              )
            : state.serviceOrders,
        }));
        await dbDelete('attachments', attachmentId);
        if (order) {
          await dbPut('serviceOrders', {
            ...order,
            attachmentIds: order.attachmentIds.filter((x) => x !== attachmentId),
            updatedAt: new Date().toISOString(),
          });
        }
      },

      // Inventory & Categories
      upsertProduct: async (product) => {
        const exists = get().products.some((p) => p.id === product.id);
        set((state) => ({
          products: exists
            ? state.products.map((p) => (p.id === product.id ? product : p))
            : [product, ...state.products],
        }));
        await dbPut('products', product);
        await pushLog(
          'inventory',
          exists ? 'Updated item' : 'Added item',
          `${product.sku} — ${product.name}`
        );
      },

      adjustStock: async (id, delta, reason = 'Stock adjustment') => {
        const existing = get().products.find((p) => p.id === id);
        if (!existing) return;
        const nextStock = Math.max(0, existing.stock + delta);
        const updated: Product = {
          ...existing,
          stock: nextStock,
          updatedAt: new Date().toISOString(),
        };
        set((state) => ({
          products: state.products.map((p) => (p.id === id ? updated : p)),
        }));
        await dbPut('products', updated);
        await pushLog(
          'inventory',
          reason,
          `${existing.name}: ${existing.stock} → ${nextStock} ${existing.unit}`
        );
      },

      deleteProduct: async (id) => {
        const target = get().products.find((p) => p.id === id);
        if (!target) return;
        set((state) => ({ products: state.products.filter((p) => p.id !== id) }));
        await softDelete('products', id, `${target.sku} — ${target.name}`, target, 'inventory');
      },

      upsertCategory: async (category) => {
        const exists = get().categories.some((c) => c.id === category.id);
        set((state) => ({
          categories: exists
            ? state.categories.map((c) => (c.id === category.id ? category : c))
            : [...state.categories, category],
        }));
        await dbPut('categories', category);
      },

      deleteCategory: async (id) => {
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
        }));
        await dbDelete('categories', id);
      },

      // Accounts
      upsertAccount: async (account) => {
        const exists = get().accounts.some((a) => a.id === account.id);
        set((state) => ({
          accounts: exists
            ? state.accounts.map((a) => (a.id === account.id ? account : a))
            : [account, ...state.accounts],
        }));
        await dbPut('accounts', account);
        await pushLog(
          'accounts',
          exists ? 'Updated account' : 'Added account',
          `${account.name} (${account.company || account.type})`
        );
      },

      recordAccountPayment: async (accountId, entry) => {
        const existing = get().accounts.find((a) => a.id === accountId);
        if (!existing) return;
        const delta = entry.direction === 'in' ? -entry.amount : entry.amount;
        const updated: Account = {
          ...existing,
          balance: Math.round((existing.balance + delta) * 100) / 100,
          payments: [entry, ...existing.payments],
          updatedAt: new Date().toISOString(),
        };
        set((state) => ({
          accounts: state.accounts.map((a) => (a.id === accountId ? updated : a)),
        }));
        await dbPut('accounts', updated);
        await pushLog(
          'accounts',
          entry.direction === 'in' ? 'Recorded receipt' : 'Recorded payout',
          `${existing.name}: ${entry.note || 'Ledger payment'}`
        );
      },

      deleteAccount: async (id) => {
        const target = get().accounts.find((a) => a.id === id);
        if (!target) return;
        set((state) => ({ accounts: state.accounts.filter((a) => a.id !== id) }));
        await softDelete('accounts', id, target.name, target, 'accounts');
      },

      // Inquiries
      upsertInquiry: async (inquiry) => {
        const exists = get().inquiries.some((i) => i.id === inquiry.id);
        set((state) => ({
          inquiries: sortByDateDesc(
            exists
              ? state.inquiries.map((i) => (i.id === inquiry.id ? inquiry : i))
              : [inquiry, ...state.inquiries]
          ),
        }));
        await dbPut('inquiries', inquiry);
        await pushLog(
          'inquiries',
          exists ? 'Updated lead' : 'Added lead',
          `${inquiry.name} — ${inquiry.topic}`
        );
      },

      deleteInquiry: async (id) => {
        const target = get().inquiries.find((i) => i.id === id);
        if (!target) return;
        set((state) => ({ inquiries: state.inquiries.filter((i) => i.id !== id) }));
        await softDelete('inquiries', id, `${target.name} (${target.topic})`, target, 'inquiries');
      },

      // Daybook
      upsertDaybookEntry: async (entry) => {
        const exists = get().daybook.some((d) => d.id === entry.id);
        set((state) => ({
          daybook: sortByDateDesc(
            exists
              ? state.daybook.map((d) => (d.id === entry.id ? entry : d))
              : [entry, ...state.daybook]
          ),
        }));
        await dbPut('daybook', entry);
        await pushLog(
          'daybook',
          exists ? 'Edited journal entry' : 'Logged cash entry',
          `${entry.direction === 'inflow' ? '+' : '-'}${entry.amount} • ${entry.description}`
        );
      },

      deleteDaybookEntry: async (id) => {
        const target = get().daybook.find((d) => d.id === id);
        if (!target) return;
        set((state) => ({ daybook: state.daybook.filter((d) => d.id !== id) }));
        await softDelete('daybook', id, target.description, target, 'daybook');
      },

      // Recycle Bin
      restoreFromRecycleBin: async (binId) => {
        const item = get().recycleBin.find((b) => b.id === binId);
        if (!item) return;

        switch (item.entityType) {
          case 'sales': {
            const payload = item.payload as SaleInvoice;
            set((state) => ({
              sales: sortByDateDesc([payload, ...state.sales]),
              recycleBin: state.recycleBin.filter((b) => b.id !== binId),
            }));
            await dbPut('sales', payload);
            break;
          }
          case 'serviceOrders': {
            const payload = item.payload as ServiceOrder;
            set((state) => ({
              serviceOrders: sortByDateDesc([payload, ...state.serviceOrders]),
              recycleBin: state.recycleBin.filter((b) => b.id !== binId),
            }));
            await dbPut('serviceOrders', payload);
            break;
          }
          case 'products': {
            const payload = item.payload as Product;
            set((state) => ({
              products: [payload, ...state.products],
              recycleBin: state.recycleBin.filter((b) => b.id !== binId),
            }));
            await dbPut('products', payload);
            break;
          }
          case 'accounts': {
            const payload = item.payload as Account;
            set((state) => ({
              accounts: [payload, ...state.accounts],
              recycleBin: state.recycleBin.filter((b) => b.id !== binId),
            }));
            await dbPut('accounts', payload);
            break;
          }
          case 'inquiries': {
            const payload = item.payload as Inquiry;
            set((state) => ({
              inquiries: sortByDateDesc([payload, ...state.inquiries]),
              recycleBin: state.recycleBin.filter((b) => b.id !== binId),
            }));
            await dbPut('inquiries', payload);
            break;
          }
          case 'daybook': {
            const payload = item.payload as DaybookEntry;
            set((state) => ({
              daybook: sortByDateDesc([payload, ...state.daybook]),
              recycleBin: state.recycleBin.filter((b) => b.id !== binId),
            }));
            await dbPut('daybook', payload);
            break;
          }
        }
        await dbDelete('recycleBin', binId);
        await pushLog('settings', 'Restored item', item.label);
      },

      purgeRecycleBinItem: async (binId) => {
        set((state) => ({
          recycleBin: state.recycleBin.filter((b) => b.id !== binId),
        }));
        await dbDelete('recycleBin', binId);
      },

      emptyRecycleBin: async () => {
        const items = get().recycleBin;
        set({ recycleBin: [] });
        await Promise.all(items.map((i) => dbDelete('recycleBin', i.id)));
      },

      // Backup / Restore
      buildSnapshot: () => {
        const s = get();
        return {
          version: SEED_VERSION,
          exportedAt: new Date().toISOString(),
          sales: s.sales,
          serviceOrders: s.serviceOrders,
          products: s.products,
          categories: s.categories,
          accounts: s.accounts,
          inquiries: s.inquiries,
          daybook: s.daybook,
          activityLogs: s.activityLogs,
          recycleBin: s.recycleBin,
        };
      },

      importSnapshot: async (snapshot) => {
        await dbClearAllStores();
        await Promise.all([
          dbPutMany('sales', snapshot.sales ?? []),
          dbPutMany('serviceOrders', snapshot.serviceOrders ?? []),
          dbPutMany('products', snapshot.products ?? []),
          dbPutMany('categories', snapshot.categories ?? []),
          dbPutMany('accounts', snapshot.accounts ?? []),
          dbPutMany('inquiries', snapshot.inquiries ?? []),
          dbPutMany('daybook', snapshot.daybook ?? []),
          dbPutMany('activityLogs', snapshot.activityLogs ?? []),
          dbPutMany('recycleBin', snapshot.recycleBin ?? []),
          dbSetMeta('seedVersion', SEED_VERSION),
        ]);
        set({
          sales: sortByDateDesc(snapshot.sales ?? []),
          serviceOrders: sortByDateDesc(snapshot.serviceOrders ?? []),
          products: snapshot.products ?? [],
          categories: snapshot.categories ?? [],
          accounts: snapshot.accounts ?? [],
          inquiries: sortByDateDesc(snapshot.inquiries ?? []),
          daybook: sortByDateDesc(snapshot.daybook ?? []),
          activityLogs: snapshot.activityLogs ?? [],
          recycleBin: snapshot.recycleBin ?? [],
          attachments: [],
        });
      },
    };
  })
);
