import type { AccentPalette, ThemeMode } from '@/tokens/theme';

export type ErpTab =
  | 'gateway'
  | 'daybook'
  | 'sales'
  | 'orders'
  | 'inventory'
  | 'accounts'
  | 'inquiries'
  | 'dashboard'
  | 'settings';

export type DemoRole = 'admin' | 'manager' | 'staff';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR' | 'AED';

export interface CurrencyOption {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
}

export const CURRENCY_OPTIONS: readonly CurrencyOption[] = [
  { code: 'USD', symbol: '$', label: 'US Dollar ($)', locale: 'en-US' },
  { code: 'EUR', symbol: '€', label: 'Euro (€)', locale: 'en-IE' },
  { code: 'GBP', symbol: '£', label: 'British Pound (£)', locale: 'en-GB' },
  { code: 'INR', symbol: '₹', label: 'Indian Rupee (₹)', locale: 'en-IN' },
  { code: 'AED', symbol: 'AED', label: 'UAE Dirham (AED)', locale: 'en-AE' },
] as const;

export interface BusinessProfile {
  name: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  taxId: string;
  invoicePrefix: string;
  orderPrefix: string;
  footerTerms: string;
}

export interface TaxConfig {
  enabled: boolean;
  label: string;
  defaultRate: number;
  pricesIncludeTax: boolean;
}

export interface AppPreferences {
  themeMode: ThemeMode;
  accent: AccentPalette;
  role: DemoRole;
  currency: CurrencyCode;
  tax: TaxConfig;
  businessProfile: BusinessProfile;
  sidebarCollapsed: boolean;
  accountantMode: boolean;
  privacyPin: string;
  privacyLocked: boolean;
}

export type PaymentStatus = 'paid' | 'partial' | 'unpaid';
export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'other';

export interface InvoiceLineItem {
  id: string;
  productId?: string;
  name: string;
  sku?: string;
  quantity: number;
  unitPrice: number;
  discount: number;
}

export interface SaleInvoice {
  id: string;
  invoiceNo: string;
  date: string; // ISO date YYYY-MM-DD
  dueDate: string;
  accountId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  items: InvoiceLineItem[];
  taxLabel: string;
  taxRate: number;
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  grandTotal: number;
  paidAmount: number;
  balanceDue: number;
  status: PaymentStatus;
  paymentMethod: PaymentMethod;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type ServiceOrderStatus =
  | 'received'
  | 'in_progress'
  | 'awaiting_approval'
  | 'ready'
  | 'completed';

export type OrderPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface OrderPartItem {
  id: string;
  productId?: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface ServiceOrder {
  id: string;
  orderNo: string;
  date: string;
  promisedDate: string;
  accountId?: string;
  customerName: string;
  customerPhone: string;
  subject: string; // Generic item / asset / case title
  referenceCode: string; // Optional serial / ticket / tag ID
  issueSummary: string;
  internalNotes: string;
  assignedTo: string;
  priority: OrderPriority;
  status: ServiceOrderStatus;
  parts: OrderPartItem[];
  laborCharge: number;
  estimatedTotal: number;
  advancePaid: number;
  attachmentIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  color: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  categoryId: string;
  unit: string;
  costPrice: number;
  salePrice: number;
  stock: number;
  reorderLevel: number;
  supplierName: string;
  description: string;
  updatedAt: string;
}

export type AccountType = 'customer' | 'vendor' | 'both';

export interface AccountPaymentEntry {
  id: string;
  date: string;
  amount: number;
  direction: 'in' | 'out';
  method: PaymentMethod;
  note: string;
}

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  phone: string;
  email: string;
  company: string;
  address: string;
  taxId?: string;
  balance: number; // Positive = receivable from account, Negative = payable to account
  notes: string;
  payments: AccountPaymentEntry[];
  createdAt: string;
  updatedAt: string;
}

export type InquiryStage = 'new' | 'contacted' | 'quoted' | 'won' | 'lost';

export interface Inquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  source: string;
  topic: string;
  estimatedValue: number;
  followUpDate: string;
  stage: InquiryStage;
  notes: string;
  convertedRef?: string;
  createdAt: string;
  updatedAt: string;
}

export type DaybookDirection = 'inflow' | 'outflow';

export interface DaybookEntry {
  id: string;
  date: string;
  time: string;
  direction: DaybookDirection;
  category: string;
  description: string;
  partyName: string;
  amount: number;
  method: PaymentMethod;
  referenceNo?: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  actor: string;
  module: ErpTab;
  action: string;
  summary: string;
}

export type RecycleEntityType =
  | 'sales'
  | 'serviceOrders'
  | 'products'
  | 'accounts'
  | 'inquiries'
  | 'daybook';

export interface RecycleBinItem {
  id: string;
  entityType: RecycleEntityType;
  entityId: string;
  label: string;
  deletedAt: string;
  payload: unknown;
}

export interface AttachmentRecord {
  id: string;
  orderId: string;
  name: string;
  mimeType: string;
  dataUrl: string;
  sizeBytes: number;
  createdAt: string;
}

export interface ToastItem {
  id: string;
  tone: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
  durationMs?: number;
}

export interface DemoDataSnapshot {
  version: number;
  exportedAt: string;
  sales: SaleInvoice[];
  serviceOrders: ServiceOrder[];
  products: Product[];
  categories: Category[];
  accounts: Account[];
  inquiries: Inquiry[];
  daybook: DaybookEntry[];
  activityLogs: ActivityLog[];
  recycleBin: RecycleBinItem[];
}
