import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  Account,
  ActivityLog,
  AttachmentRecord,
  Category,
  DaybookEntry,
  Inquiry,
  Product,
  RecycleBinItem,
  SaleInvoice,
  ServiceOrder,
} from '@/types/erp';

const DB_NAME = 'demo_erp_v1';
const DB_VERSION = 1;

export type EntityStoreName =
  | 'sales'
  | 'serviceOrders'
  | 'products'
  | 'categories'
  | 'accounts'
  | 'inquiries'
  | 'daybook'
  | 'activityLogs'
  | 'recycleBin'
  | 'attachments';

interface MetaRecord {
  key: string;
  value: string | number;
}

interface DemoErpDB extends DBSchema {
  sales: { key: string; value: SaleInvoice };
  serviceOrders: { key: string; value: ServiceOrder };
  products: { key: string; value: Product };
  categories: { key: string; value: Category };
  accounts: { key: string; value: Account };
  inquiries: { key: string; value: Inquiry };
  daybook: { key: string; value: DaybookEntry };
  activityLogs: { key: string; value: ActivityLog };
  recycleBin: { key: string; value: RecycleBinItem };
  attachments: { key: string; value: AttachmentRecord };
  meta: { key: string; value: MetaRecord };
}

const ALL_ENTITY_STORES: readonly EntityStoreName[] = [
  'sales',
  'serviceOrders',
  'products',
  'categories',
  'accounts',
  'inquiries',
  'daybook',
  'activityLogs',
  'recycleBin',
  'attachments',
];

let dbPromise: Promise<IDBPDatabase<DemoErpDB>> | null = null;

function getDb(): Promise<IDBPDatabase<DemoErpDB>> {
  if (!dbPromise) {
    dbPromise = openDB<DemoErpDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        for (const storeName of ALL_ENTITY_STORES) {
          if (!db.objectStoreNames.contains(storeName)) {
            db.createObjectStore(storeName, { keyPath: 'id' });
          }
        }
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta', { keyPath: 'key' });
        }
      },
    });
  }
  return dbPromise;
}

export async function dbGetAll<K extends EntityStoreName>(
  storeName: K
): Promise<DemoErpDB[K]['value'][]> {
  try {
    const db = await getDb();
    return await db.getAll(storeName);
  } catch (err) {
    console.warn(`[demo-db] Failed to read ${storeName}:`, err);
    return [];
  }
}

export async function dbPut<K extends EntityStoreName>(
  storeName: K,
  value: DemoErpDB[K]['value']
): Promise<void> {
  try {
    const db = await getDb();
    await db.put(storeName, value);
  } catch (err) {
    console.warn(`[demo-db] Failed to write ${storeName}:`, err);
  }
}

export async function dbPutMany<K extends EntityStoreName>(
  storeName: K,
  values: readonly DemoErpDB[K]['value'][]
): Promise<void> {
  if (values.length === 0) return;
  try {
    const db = await getDb();
    const tx = db.transaction(storeName, 'readwrite');
    for (const item of values) {
      tx.store.put(item);
    }
    await tx.done;
  } catch (err) {
    console.warn(`[demo-db] Failed to bulk write ${storeName}:`, err);
  }
}

export async function dbDelete<K extends EntityStoreName>(
  storeName: K,
  id: string
): Promise<void> {
  try {
    const db = await getDb();
    await db.delete(storeName, id);
  } catch (err) {
    console.warn(`[demo-db] Failed to delete from ${storeName}:`, err);
  }
}

export async function dbGetMeta(key: string): Promise<string | number | undefined> {
  try {
    const db = await getDb();
    const record = await db.get('meta', key);
    return record?.value;
  } catch {
    return undefined;
  }
}

export async function dbSetMeta(key: string, value: string | number): Promise<void> {
  try {
    const db = await getDb();
    await db.put('meta', { key, value });
  } catch (err) {
    console.warn('[demo-db] Failed to write meta:', err);
  }
}

export async function dbClearAllStores(): Promise<void> {
  try {
    const db = await getDb();
    const tx = db.transaction([...ALL_ENTITY_STORES, 'meta'], 'readwrite');
    for (const storeName of ALL_ENTITY_STORES) {
      tx.objectStore(storeName).clear();
    }
    tx.objectStore('meta').clear();
    await tx.done;
  } catch (err) {
    console.warn('[demo-db] Failed to clear stores:', err);
  }
}
