import type {
  Account,
  ActivityLog,
  Category,
  DaybookEntry,
  Inquiry,
  Product,
  SaleInvoice,
  ServiceOrder,
} from '@/types/erp';
import { daysAgoIso } from '@/utils/formatters';
import { calculateInvoiceTotals, calculateOrderTotal } from '@/utils/invoiceMath';

export const SEED_VERSION = 1;

export interface SeedDataset {
  categories: Category[];
  products: Product[];
  accounts: Account[];
  sales: SaleInvoice[];
  serviceOrders: ServiceOrder[];
  inquiries: Inquiry[];
  daybook: DaybookEntry[];
  activityLogs: ActivityLog[];
}

function isoAt(daysAgo: number, hour = 10, minute = 15): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function createSeedDataset(): SeedDataset {
  const categories: Category[] = [
    { id: 'cat_core', name: 'Core Units', description: 'Primary catalog products and standard items', color: '#4f46e5' },
    { id: 'cat_service', name: 'Service Packages', description: 'Scheduled maintenance, setup, and support plans', color: '#0d9488' },
    { id: 'cat_parts', name: 'Replacement Parts', description: 'Spare modules and general-purpose components', color: '#2563eb' },
    { id: 'cat_consumables', name: 'Consumables', description: 'Everyday supplies and refill packs', color: '#d97706' },
    { id: 'cat_bundles', name: 'Starter Bundles', description: 'Curated multi-item packages for new clients', color: '#7c3aed' },
    { id: 'cat_addons', name: 'Accessories & Add-Ons', description: 'Optional upgrades, covers, and mounts', color: '#059669' },
  ];

  const products: Product[] = [
    { id: 'prd_01', sku: 'SKU-1001', name: 'Standard Unit A', categoryId: 'cat_core', unit: 'pcs', costPrice: 120, salePrice: 199, stock: 24, reorderLevel: 8, supplierName: 'Northwind Supply Co.', description: 'Versatile flagship item suitable for daily operations.', updatedAt: isoAt(1) },
    { id: 'prd_02', sku: 'SKU-1002', name: 'Pro Unit B', categoryId: 'cat_core', unit: 'pcs', costPrice: 210, salePrice: 349, stock: 11, reorderLevel: 6, supplierName: 'Northwind Supply Co.', description: 'Heavy-duty commercial edition with extended rating.', updatedAt: isoAt(2) },
    { id: 'prd_03', sku: 'SKU-1003', name: 'Compact Unit C', categoryId: 'cat_core', unit: 'pcs', costPrice: 78, salePrice: 129, stock: 3, reorderLevel: 6, supplierName: 'Clearpath Distribution', description: 'Space-saving model for light and portable use.', updatedAt: isoAt(3) },
    { id: 'prd_04', sku: 'SKU-2001', name: 'Annual Inspection Plan', categoryId: 'cat_service', unit: 'plan', costPrice: 25, salePrice: 120, stock: 99, reorderLevel: 10, supplierName: 'Internal Team', description: 'Preventive checkup and calibration twice per year.', updatedAt: isoAt(1) },
    { id: 'prd_05', sku: 'SKU-2002', name: 'Express Setup & Onboarding', categoryId: 'cat_service', unit: 'session', costPrice: 30, salePrice: 149, stock: 99, reorderLevel: 10, supplierName: 'Internal Team', description: 'Guided installation and handover checklist.', updatedAt: isoAt(4) },
    { id: 'prd_06', sku: 'SKU-2003', name: 'Priority Diagnostics Pass', categoryId: 'cat_service', unit: 'session', costPrice: 15, salePrice: 75, stock: 99, reorderLevel: 10, supplierName: 'Internal Team', description: 'Same-day evaluation and written summary report.', updatedAt: isoAt(2) },
    { id: 'prd_07', sku: 'SKU-3001', name: 'Seal & Gasket Kit', categoryId: 'cat_parts', unit: 'kit', costPrice: 18, salePrice: 38, stock: 42, reorderLevel: 12, supplierName: 'Harbor Wholesale', description: 'Universal replacement seal assortment (12-piece).', updatedAt: isoAt(5) },
    { id: 'prd_08', sku: 'SKU-3002', name: 'Precision Module M2', categoryId: 'cat_parts', unit: 'pcs', costPrice: 44, salePrice: 82, stock: 4, reorderLevel: 8, supplierName: 'Harbor Wholesale', description: 'Direct drop-in replacement control assembly.', updatedAt: isoAt(3) },
    { id: 'prd_09', sku: 'SKU-3003', name: 'Mounting Bracket Set', categoryId: 'cat_parts', unit: 'set', costPrice: 14, salePrice: 29, stock: 31, reorderLevel: 10, supplierName: 'Clearpath Distribution', description: 'Anodized bracket pair with stainless fasteners.', updatedAt: isoAt(6) },
    { id: 'prd_10', sku: 'SKU-4001', name: 'Maintenance Care Pack', categoryId: 'cat_consumables', unit: 'box', costPrice: 11, salePrice: 24, stock: 58, reorderLevel: 15, supplierName: 'Metro Essentials', description: 'Monthly cleaning and upkeep supply box.', updatedAt: isoAt(2) },
    { id: 'prd_11', sku: 'SKU-4002', name: 'Refill Cartridge (4-Pack)', categoryId: 'cat_consumables', unit: 'pack', costPrice: 22, salePrice: 45, stock: 0, reorderLevel: 10, supplierName: 'Metro Essentials', description: 'High-yield replacement refill bundle.', updatedAt: isoAt(1) },
    { id: 'prd_12', sku: 'SKU-4003', name: 'Protective Wrap Roll', categoryId: 'cat_consumables', unit: 'roll', costPrice: 8, salePrice: 19, stock: 27, reorderLevel: 10, supplierName: 'Metro Essentials', description: 'Tear-resistant packaging and transit film.', updatedAt: isoAt(8) },
    { id: 'prd_13', sku: 'SKU-5001', name: 'Starter Operations Bundle', categoryId: 'cat_bundles', unit: 'bundle', costPrice: 190, salePrice: 329, stock: 9, reorderLevel: 4, supplierName: 'Internal Assembly', description: 'Includes Standard Unit A, care pack, and onboarding.', updatedAt: isoAt(4) },
    { id: 'prd_14', sku: 'SKU-5002', name: 'Complete Care Bundle', categoryId: 'cat_bundles', unit: 'bundle', costPrice: 265, salePrice: 449, stock: 6, reorderLevel: 3, supplierName: 'Internal Assembly', description: 'Pro Unit B paired with annual inspection plan.', updatedAt: isoAt(5) },
    { id: 'prd_15', sku: 'SKU-6001', name: 'Hard-Shell Carrying Case', categoryId: 'cat_addons', unit: 'pcs', costPrice: 26, salePrice: 54, stock: 19, reorderLevel: 6, supplierName: 'Clearpath Distribution', description: 'Weather-resistant padded transport case.', updatedAt: isoAt(3) },
    { id: 'prd_16', sku: 'SKU-6002', name: 'Quick-Release Extension', categoryId: 'cat_addons', unit: 'pcs', costPrice: 16, salePrice: 34, stock: 2, reorderLevel: 6, supplierName: 'Harbor Wholesale', description: 'Locking adapter extension for flexible setups.', updatedAt: isoAt(2) },
  ];

  const accounts: Account[] = [
    {
      id: 'acc_01', name: 'Hannah Brooks', type: 'customer', phone: '+1 (555) 201-4410', email: 'hannah.brooks@example.com', company: 'Brooks Studio', address: '42 Riverfront Ave', balance: 0, notes: 'Prefers email invoices and scheduled quarterly checkups.',
      payments: [{ id: 'pay_01', date: daysAgoIso(2), amount: 468.6, direction: 'in', method: 'transfer', note: 'Invoice settlement' }],
      createdAt: isoAt(120), updatedAt: isoAt(2),
    },
    {
      id: 'acc_02', name: 'Daniel Ortiz', type: 'customer', phone: '+1 (555) 201-8834', email: 'd.ortiz@example.com', company: 'Ortiz Collective', address: '18 Cedar Park Rd', balance: 245.5, notes: 'Regular repeat buyer — net 14 terms.',
      payments: [{ id: 'pay_02', date: daysAgoIso(5), amount: 300, direction: 'in', method: 'card', note: 'Partial payment' }],
      createdAt: isoAt(110), updatedAt: isoAt(5),
    },
    {
      id: 'acc_03', name: 'Priya Nair', type: 'customer', phone: '+1 (555) 209-1122', email: 'priya.nair@example.com', company: 'Nair Services Group', address: '305 Harbor View Blvd', balance: 0, notes: 'VIP service plan subscriber.',
      payments: [{ id: 'pay_03', date: daysAgoIso(9), amount: 767.8, direction: 'in', method: 'card', note: 'Bundle purchase' }],
      createdAt: isoAt(95), updatedAt: isoAt(9),
    },
    {
      id: 'acc_04', name: 'Lucas Meyer', type: 'customer', phone: '+1 (555) 314-9076', email: 'lucas.meyer@example.com', company: 'Meyer Workshop', address: '71 Industrial Way', balance: 531.3, notes: 'Awaiting end-of-month approval on open invoice.',
      payments: [],
      createdAt: isoAt(88), updatedAt: isoAt(6),
    },
    {
      id: 'acc_05', name: 'Maya Chen', type: 'customer', phone: '+1 (555) 488-7712', email: 'maya.chen@example.com', company: 'Alder & Co.', address: '119 Westgate Ln', balance: 0, notes: 'Fast responder, prefers morning deliveries.',
      payments: [{ id: 'pay_04', date: daysAgoIso(1), amount: 218.9, direction: 'in', method: 'cash', note: 'Counter checkout' }],
      createdAt: isoAt(75), updatedAt: isoAt(1),
    },
    {
      id: 'acc_06', name: 'Samuel Grant', type: 'both', phone: '+1 (555) 552-6631', email: 'sam.grant@example.com', company: 'Grant Logistics', address: '880 Freight Pkwy', balance: 140, notes: 'Both referral partner and bulk order client.',
      payments: [],
      createdAt: isoAt(64), updatedAt: isoAt(10),
    },
    {
      id: 'acc_07', name: 'Clara Bennett', type: 'customer', phone: '+1 (555) 619-3304', email: 'clara.bennett@example.com', company: 'Bennett Interiors', address: '14 Elm Terrace', balance: 0, notes: 'Annual maintenance account.',
      payments: [{ id: 'pay_05', date: daysAgoIso(14), amount: 382.8, direction: 'in', method: 'transfer', note: 'Annual renewal' }],
      createdAt: isoAt(140), updatedAt: isoAt(14),
    },
    {
      id: 'acc_08', name: 'Northwind Supply Co.', type: 'vendor', phone: '+1 (555) 700-1200', email: 'orders@northwind-example.com', company: 'Northwind Supply Co.', address: '500 Commerce Dr', balance: -680, notes: 'Primary supplier for Core Units (7-day lead time).',
      payments: [{ id: 'pay_06', date: daysAgoIso(7), amount: 1200, direction: 'out', method: 'transfer', note: 'Monthly restock batch' }],
      createdAt: isoAt(200), updatedAt: isoAt(7),
    },
    {
      id: 'acc_09', name: 'Harbor Wholesale', type: 'vendor', phone: '+1 (555) 700-4450', email: 'billing@harbor-example.com', company: 'Harbor Wholesale', address: '220 Dockyard Rd', balance: -215, notes: 'Parts & kits supplier — net 21 terms.',
      payments: [],
      createdAt: isoAt(180), updatedAt: isoAt(12),
    },
    {
      id: 'acc_10', name: 'Metro Essentials', type: 'vendor', phone: '+1 (555) 700-8910', email: 'ar@metro-example.com', company: 'Metro Essentials', address: '95 Central Loop', balance: 0, notes: 'Consumables & packaging supplier.',
      payments: [{ id: 'pay_07', date: daysAgoIso(18), amount: 420, direction: 'out', method: 'card', note: 'Refill stock order' }],
      createdAt: isoAt(165), updatedAt: isoAt(18),
    },
  ];

  const makeSale = (
    id: string,
    invoiceNo: string,
    daysAgo: number,
    account: Account,
    items: SaleInvoice['items'],
    paidRatio: number,
    paymentMethod: SaleInvoice['paymentMethod'],
    notes = ''
  ): SaleInvoice => {
    const rough = calculateInvoiceTotals(items, 10, 0);
    const paid = Math.round(rough.grandTotal * paidRatio * 100) / 100;
    const totals = calculateInvoiceTotals(items, 10, paid);
    return {
      id,
      invoiceNo,
      date: daysAgoIso(daysAgo),
      dueDate: daysAgoIso(Math.max(0, daysAgo - 14)),
      accountId: account.id,
      customerName: account.name,
      customerPhone: account.phone,
      customerEmail: account.email,
      items,
      taxLabel: 'Tax',
      taxRate: 10,
      subtotal: totals.subtotal,
      discountTotal: totals.discountTotal,
      taxTotal: totals.taxTotal,
      grandTotal: totals.grandTotal,
      paidAmount: totals.paidAmount,
      balanceDue: totals.balanceDue,
      status: totals.status,
      paymentMethod,
      notes,
      createdAt: isoAt(daysAgo, 11, 20),
      updatedAt: isoAt(Math.max(0, daysAgo - 1), 15, 5),
    };
  };

  const sales: SaleInvoice[] = [
    makeSale('inv_01', 'INV-26-0001', 152, accounts[0], [{ id: 'li_1', productId: 'prd_01', name: 'Standard Unit A', sku: 'SKU-1001', quantity: 2, unitPrice: 199, discount: 0 }, { id: 'li_2', productId: 'prd_10', name: 'Maintenance Care Pack', sku: 'SKU-4001', quantity: 3, unitPrice: 24, discount: 0 }], 1, 'transfer', 'Initial studio order'),
    makeSale('inv_02', 'INV-26-0002', 131, accounts[2], [{ id: 'li_3', productId: 'prd_14', name: 'Complete Care Bundle', sku: 'SKU-5002', quantity: 1, unitPrice: 449, discount: 20 }, { id: 'li_4', productId: 'prd_05', name: 'Express Setup & Onboarding', sku: 'SKU-2002', quantity: 1, unitPrice: 149, discount: 0 }], 1, 'card', 'Onboarding included'),
    makeSale('inv_03', 'INV-26-0003', 108, accounts[1], [{ id: 'li_5', productId: 'prd_02', name: 'Pro Unit B', sku: 'SKU-1002', quantity: 2, unitPrice: 349, discount: 30 }], 1, 'transfer'),
    makeSale('inv_04', 'INV-26-0004', 94, accounts[6], [{ id: 'li_6', productId: 'prd_13', name: 'Starter Operations Bundle', sku: 'SKU-5001', quantity: 2, unitPrice: 329, discount: 0 }], 1, 'card'),
    makeSale('inv_05', 'INV-26-0005', 76, accounts[3], [{ id: 'li_7', productId: 'prd_01', name: 'Standard Unit A', sku: 'SKU-1001', quantity: 4, unitPrice: 199, discount: 40 }, { id: 'li_8', productId: 'prd_15', name: 'Hard-Shell Carrying Case', sku: 'SKU-6001', quantity: 2, unitPrice: 54, discount: 0 }], 1, 'transfer'),
    makeSale('inv_06', 'INV-26-0006', 61, accounts[4], [{ id: 'li_9', productId: 'prd_03', name: 'Compact Unit C', sku: 'SKU-1003', quantity: 3, unitPrice: 129, discount: 15 }, { id: 'li_10', productId: 'prd_04', name: 'Annual Inspection Plan', sku: 'SKU-2001', quantity: 1, unitPrice: 120, discount: 0 }], 1, 'card'),
    makeSale('inv_07', 'INV-26-0007', 44, accounts[5], [{ id: 'li_11', productId: 'prd_02', name: 'Pro Unit B', sku: 'SKU-1002', quantity: 2, unitPrice: 349, discount: 0 }, { id: 'li_12', productId: 'prd_07', name: 'Seal & Gasket Kit', sku: 'SKU-3001', quantity: 4, unitPrice: 38, discount: 12 }], 0.85, 'transfer', 'Balance due on next delivery'),
    makeSale('inv_08', 'INV-26-0008', 29, accounts[2], [{ id: 'li_13', productId: 'prd_14', name: 'Complete Care Bundle', sku: 'SKU-5002', quantity: 1, unitPrice: 449, discount: 0 }, { id: 'li_14', productId: 'prd_02', name: 'Pro Unit B', sku: 'SKU-1002', quantity: 1, unitPrice: 349, discount: 100 }], 1, 'card'),
    makeSale('inv_09', 'INV-26-0009', 14, accounts[6], [{ id: 'li_15', productId: 'prd_02', name: 'Pro Unit B', sku: 'SKU-1002', quantity: 1, unitPrice: 349, discount: 0 }], 1, 'transfer', 'Annual renewal kit'),
    makeSale('inv_10', 'INV-26-0010', 6, accounts[3], [{ id: 'li_16', productId: 'prd_13', name: 'Starter Operations Bundle', sku: 'SKU-5001', quantity: 1, unitPrice: 329, discount: 0 }, { id: 'li_17', productId: 'prd_09', name: 'Mounting Bracket Set', sku: 'SKU-3003', quantity: 3, unitPrice: 29, discount: 0 }, { id: 'li_18', productId: 'prd_10', name: 'Maintenance Care Pack', sku: 'SKU-4001', quantity: 3, unitPrice: 24, discount: 5 }], 0, 'transfer', 'Pending manager sign-off'),
    makeSale('inv_11', 'INV-26-0011', 5, accounts[1], [{ id: 'li_19', productId: 'prd_02', name: 'Pro Unit B', sku: 'SKU-1002', quantity: 1, unitPrice: 349, discount: 0 }, { id: 'li_20', productId: 'prd_05', name: 'Express Setup & Onboarding', sku: 'SKU-2002', quantity: 1, unitPrice: 149, discount: 0 }], 0.55, 'card', 'Deposit paid upfront'),
    makeSale('inv_12', 'INV-26-0012', 1, accounts[4], [{ id: 'li_21', productId: 'prd_01', name: 'Standard Unit A', sku: 'SKU-1001', quantity: 1, unitPrice: 199, discount: 0 }], 1, 'cash', 'Walk-in counter sale'),
  ];

  const makeOrder = (
    id: string,
    orderNo: string,
    daysAgo: number,
    promisedOffset: number,
    account: Account,
    subject: string,
    referenceCode: string,
    issueSummary: string,
    assignedTo: string,
    priority: ServiceOrder['priority'],
    status: ServiceOrder['status'],
    parts: ServiceOrder['parts'],
    laborCharge: number,
    advancePaid: number,
    internalNotes = ''
  ): ServiceOrder => ({
    id,
    orderNo,
    date: daysAgoIso(daysAgo),
    promisedDate: daysAgoIso(daysAgo - promisedOffset),
    accountId: account.id,
    customerName: account.name,
    customerPhone: account.phone,
    subject,
    referenceCode,
    issueSummary,
    internalNotes,
    assignedTo,
    priority,
    status,
    parts,
    laborCharge,
    estimatedTotal: calculateOrderTotal(parts, laborCharge),
    advancePaid,
    attachmentIds: [],
    createdAt: isoAt(daysAgo, 9, 45),
    updatedAt: isoAt(Math.max(0, daysAgo - 1), 16, 10),
  });

  const serviceOrders: ServiceOrder[] = [
    makeOrder('ord_01', 'ORD-26-0001', 0, 2, accounts[0], 'Standard Unit A — Calibration', 'REF-4821', 'Output variance observed during routine morning checks.', 'Alex Morgan', 'high', 'received', [], 85, 0, 'Queued for bench inspection.'),
    makeOrder('ord_02', 'ORD-26-0002', 1, 3, accounts[1], 'Pro Unit B — Seal Replacement', 'REF-4819', 'Minor wear on outer gasket after extended seasonal cycle.', 'Jordan Lee', 'normal', 'in_progress', [{ id: 'op_1', productId: 'prd_07', name: 'Seal & Gasket Kit', quantity: 1, unitPrice: 38 }], 95, 50, 'Disassembly complete; fitting new seals.'),
    makeOrder('ord_03', 'ORD-26-0003', 2, 1, accounts[3], 'Compact Unit C — Module Swap', 'REF-4812', 'Intermittent indicator behavior under full load.', 'Alex Morgan', 'urgent', 'awaiting_approval', [{ id: 'op_2', productId: 'prd_08', name: 'Precision Module M2', quantity: 1, unitPrice: 82 }], 110, 40, 'Quote emailed — awaiting client approval.'),
    makeOrder('ord_04', 'ORD-26-0004', 3, 0, accounts[2], 'Annual Inspection & Tune-Up', 'REF-4807', 'Scheduled preventive review covering 2 site units.', 'Taylor Kim', 'normal', 'ready', [{ id: 'op_3', productId: 'prd_10', name: 'Maintenance Care Pack', quantity: 2, unitPrice: 24 }], 120, 120, 'Passed final checklist. Client notified for pickup.'),
    makeOrder('ord_05', 'ORD-26-0005', 6, -1, accounts[4], 'Starter Bundle Onboarding', 'REF-4794', 'Full unboxing, alignment, and operator walkthrough.', 'Taylor Kim', 'low', 'completed', [{ id: 'op_4', productId: 'prd_09', name: 'Mounting Bracket Set', quantity: 1, unitPrice: 29 }], 90, 119, 'Signed off with zero follow-up issues.'),
    makeOrder('ord_06', 'ORD-26-0006', 4, 2, accounts[5], 'Transit Case Latch Refit', 'REF-4801', 'Requested reinforced brackets and latch tension check.', 'Jordan Lee', 'normal', 'in_progress', [{ id: 'op_5', productId: 'prd_09', name: 'Mounting Bracket Set', quantity: 1, unitPrice: 29 }], 55, 0, 'Parts pulled from stockroom.'),
    makeOrder('ord_07', 'ORD-26-0007', 1, 4, accounts[6], 'Studio Unit Alignment Check', 'REF-4820', 'Baseline verification requested ahead of peak season.', 'Alex Morgan', 'low', 'received', [], 75, 25),
    makeOrder('ord_08', 'ORD-26-0008', 5, -2, accounts[0], 'Express Diagnostics Review', 'REF-4798', 'Quick performance benchmark and condition summary.', 'Taylor Kim', 'normal', 'completed', [], 75, 75, 'PDF report shared with client.'),
    makeOrder('ord_09', 'ORD-26-0009', 2, 1, accounts[1], 'Extension Adapter Retrofit', 'REF-4815', 'Upgrade existing setup with quick-release extension.', 'Jordan Lee', 'high', 'ready', [{ id: 'op_6', productId: 'prd_16', name: 'Quick-Release Extension', quantity: 1, unitPrice: 34 }], 45, 30, 'Ready at front desk.'),
  ];

  const inquiries: Inquiry[] = [
    { id: 'inq_01', name: 'Elena Rivera', phone: '+1 (555) 812-3301', email: 'elena.r@example.com', source: 'Website Form', topic: 'Bulk order quote (10x Standard Unit A)', estimatedValue: 1850, followUpDate: daysAgoIso(0), stage: 'quoted', notes: 'Sent tiered volume pricing PDF.', createdAt: isoAt(3), updatedAt: isoAt(1) },
    { id: 'inq_02', name: 'Marcus Patel', phone: '+1 (555) 812-9044', email: 'marcus.p@example.com', source: 'Referral', topic: 'Annual maintenance plan for 2 locations', estimatedValue: 960, followUpDate: daysAgoIso(-1), stage: 'contacted', notes: 'Requested callback after Thursday team meeting.', createdAt: isoAt(4), updatedAt: isoAt(2) },
    { id: 'inq_03', name: 'Sophie Turner', phone: '+1 (555) 819-4420', email: 'sophie.t@example.com', source: 'Walk-in', topic: 'Starter Operations Bundle + onboarding', estimatedValue: 480, followUpDate: daysAgoIso(0), stage: 'new', notes: 'Interested in live demo this week.', createdAt: isoAt(0, 10, 0), updatedAt: isoAt(0, 10, 0) },
    { id: 'inq_04', name: 'Noah Bennett', phone: '+1 (555) 822-5110', email: 'noah.b@example.com', source: 'Phone', topic: 'Scheduled diagnostics for 3 existing units', estimatedValue: 340, followUpDate: daysAgoIso(-2), stage: 'new', notes: 'Flexible on weekday mornings.', createdAt: isoAt(1), updatedAt: isoAt(1) },
    { id: 'inq_05', name: 'Grace Lin', phone: '+1 (555) 824-1180', email: 'grace.lin@example.com', source: 'Email', topic: 'Custom accessory pack pricing', estimatedValue: 620, followUpDate: daysAgoIso(2), stage: 'quoted', notes: 'Comparing case + mount combinations.', createdAt: isoAt(7), updatedAt: isoAt(2) },
    { id: 'inq_06', name: 'Owen Brooks', phone: '+1 (555) 831-7765', email: 'owen.b@example.com', source: 'Website Form', topic: 'Complete Care Bundle inquiry', estimatedValue: 449, followUpDate: daysAgoIso(5), stage: 'won', notes: 'Converted into direct order.', convertedRef: 'INV-26-0012', createdAt: isoAt(12), updatedAt: isoAt(5) },
    { id: 'inq_07', name: 'Aria Singh', phone: '+1 (555) 844-2201', email: 'aria.s@example.com', source: 'Referral', topic: 'Quarterly consumable refill subscription', estimatedValue: 780, followUpDate: daysAgoIso(-3), stage: 'contacted', notes: 'Confirming delivery cadence.', createdAt: isoAt(5), updatedAt: isoAt(1) },
    { id: 'inq_08', name: 'Ethan Cole', phone: '+1 (555) 855-9910', email: 'ethan.c@example.com', source: 'Phone', topic: 'One-off replacement part request', estimatedValue: 165, followUpDate: daysAgoIso(10), stage: 'lost', notes: 'Project postponed until next quarter.', createdAt: isoAt(18), updatedAt: isoAt(10) },
  ];

  const daybook: DaybookEntry[] = [
    { id: 'db_01', date: daysAgoIso(0), time: '09:30', direction: 'inflow', category: 'Service Advance', description: 'Deposit for studio alignment check', partyName: 'Clara Bennett', amount: 25, method: 'card', referenceNo: 'ORD-26-0007', createdAt: isoAt(0, 9, 30) },
    { id: 'db_02', date: daysAgoIso(0), time: '11:15', direction: 'outflow', category: 'Courier & Shipping', description: 'Express local courier dispatch', partyName: 'City Courier', amount: 28, method: 'cash', createdAt: isoAt(0, 11, 15) },
    { id: 'db_03', date: daysAgoIso(0), time: '13:45', direction: 'inflow', category: 'Order Pickup', description: 'Balance on retrofit pickup', partyName: 'Daniel Ortiz', amount: 49, method: 'card', referenceNo: 'ORD-26-0009', createdAt: isoAt(0, 13, 45) },
    { id: 'db_04', date: daysAgoIso(1), time: '10:20', direction: 'inflow', category: 'Sales Receipt', description: 'Counter sale — Standard Unit A', partyName: 'Maya Chen', amount: 218.9, method: 'cash', referenceNo: 'INV-26-0012', createdAt: isoAt(1, 10, 20) },
    { id: 'db_05', date: daysAgoIso(1), time: '14:10', direction: 'outflow', category: 'Office Supplies', description: 'Labels, receipt rolls, and tape', partyName: 'Metro Essentials', amount: 42.5, method: 'card', createdAt: isoAt(1, 14, 10) },
    { id: 'db_06', date: daysAgoIso(2), time: '12:00', direction: 'inflow', category: 'Invoice Payment', description: 'Full invoice settlement', partyName: 'Hannah Brooks', amount: 468.6, method: 'transfer', referenceNo: 'INV-26-0009', createdAt: isoAt(2, 12, 0) },
    { id: 'db_07', date: daysAgoIso(2), time: '15:30', direction: 'outflow', category: 'Utilities', description: 'Monthly workspace internet & power', partyName: 'Civic Utility Co.', amount: 185, method: 'transfer', createdAt: isoAt(2, 15, 30) },
    { id: 'db_08', date: daysAgoIso(3), time: '11:05', direction: 'inflow', category: 'Service Advance', description: 'Inspection package prepayment', partyName: 'Priya Nair', amount: 120, method: 'card', referenceNo: 'ORD-26-0004', createdAt: isoAt(3, 11, 5) },
    { id: 'db_09', date: daysAgoIso(4), time: '16:20', direction: 'outflow', category: 'Marketing', description: 'Local directory listing renewal', partyName: 'Reach Media', amount: 95, method: 'card', createdAt: isoAt(4, 16, 20) },
    { id: 'db_10', date: daysAgoIso(5), time: '10:50', direction: 'inflow', category: 'Sales Deposit', description: 'Partial payment on INV-26-0011', partyName: 'Daniel Ortiz', amount: 300, method: 'card', referenceNo: 'INV-26-0011', createdAt: isoAt(5, 10, 50) },
    { id: 'db_11', date: daysAgoIso(6), time: '14:40', direction: 'inflow', category: 'Service Settlement', description: 'Onboarding completion payment', partyName: 'Maya Chen', amount: 119, method: 'transfer', referenceNo: 'ORD-26-0005', createdAt: isoAt(6, 14, 40) },
    { id: 'db_12', date: daysAgoIso(7), time: '09:15', direction: 'outflow', category: 'Inventory Restock', description: 'Core units monthly replenishment', partyName: 'Northwind Supply Co.', amount: 1200, method: 'transfer', createdAt: isoAt(7, 9, 15) },
    { id: 'db_13', date: daysAgoIso(9), time: '15:00', direction: 'inflow', category: 'Invoice Payment', description: 'Complete Care Bundle invoice', partyName: 'Priya Nair', amount: 767.8, method: 'card', referenceNo: 'INV-26-0008', createdAt: isoAt(9, 15, 0) },
    { id: 'db_14', date: daysAgoIso(11), time: '12:30', direction: 'outflow', category: 'Workspace Upkeep', description: 'Routine facility cleaning service', partyName: 'BrightSpace Crew', amount: 140, method: 'transfer', createdAt: isoAt(11, 12, 30) },
    { id: 'db_15', date: daysAgoIso(14), time: '11:45', direction: 'inflow', category: 'Invoice Payment', description: 'Annual renewal settlement', partyName: 'Clara Bennett', amount: 382.8, method: 'transfer', referenceNo: 'INV-26-0009', createdAt: isoAt(14, 11, 45) },
    { id: 'db_16', date: daysAgoIso(18), time: '10:00', direction: 'outflow', category: 'Inventory Restock', description: 'Consumables refill batch', partyName: 'Metro Essentials', amount: 420, method: 'card', createdAt: isoAt(18, 10, 0) },
  ];

  const activityLogs: ActivityLog[] = [
    { id: 'log_01', timestamp: isoAt(0, 13, 45), actor: 'Admin', module: 'daybook', action: 'Recorded inflow', summary: 'Logged order pickup payment from Daniel Ortiz' },
    { id: 'log_02', timestamp: isoAt(0, 10, 5), actor: 'Staff', module: 'inquiries', action: 'Added lead', summary: 'New walk-in inquiry from Sophie Turner' },
    { id: 'log_03', timestamp: isoAt(0, 9, 45), actor: 'Manager', module: 'orders', action: 'Created order', summary: 'Opened ORD-26-0001 for Hannah Brooks' },
    { id: 'log_04', timestamp: isoAt(1, 16, 15), actor: 'Admin', module: 'sales', action: 'Issued invoice', summary: 'INV-26-0012 paid in full by Maya Chen' },
    { id: 'log_05', timestamp: isoAt(1, 14, 30), actor: 'Manager', module: 'inventory', action: 'Low-stock flag', summary: 'Refill Cartridge (4-Pack) reached zero stock' },
    { id: 'log_06', timestamp: isoAt(2, 12, 0), actor: 'Admin', module: 'accounts', action: 'Updated ledger', summary: 'Settled payment for Hannah Brooks' },
    { id: 'log_07', timestamp: isoAt(2, 11, 20), actor: 'Manager', module: 'orders', action: 'Stage changed', summary: 'ORD-26-0003 moved to Awaiting Approval' },
    { id: 'log_08', timestamp: isoAt(3, 15, 10), actor: 'Staff', module: 'orders', action: 'Stage changed', summary: 'ORD-26-0004 marked Ready for Pickup' },
    { id: 'log_09', timestamp: isoAt(4, 9, 55), actor: 'Admin', module: 'inquiries', action: 'Sent quote', summary: 'Quoted Elena Rivera for bulk unit order' },
    { id: 'log_10', timestamp: isoAt(5, 10, 50), actor: 'Admin', module: 'sales', action: 'Recorded deposit', summary: 'Received partial payment on INV-26-0011' },
  ];

  return {
    categories,
    products,
    accounts,
    sales,
    serviceOrders,
    inquiries,
    daybook,
    activityLogs,
  };
}
