import type { InvoiceLineItem, OrderPartItem, PaymentStatus } from '@/types/erp';

export interface InvoiceTotals {
  subtotal: number;
  discountTotal: number;
  taxableAmount: number;
  taxTotal: number;
  grandTotal: number;
  paidAmount: number;
  balanceDue: number;
  status: PaymentStatus;
}

export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function clampNonNegative(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, value);
}

export function derivePaymentStatus(grandTotal: number, paidAmount: number): PaymentStatus {
  const total = roundMoney(clampNonNegative(grandTotal));
  const paid = roundMoney(clampNonNegative(paidAmount));
  if (total === 0) return 'paid';
  if (paid >= total - 0.009) return 'paid';
  if (paid > 0) return 'partial';
  return 'unpaid';
}

export function calculateInvoiceTotals(
  items: readonly InvoiceLineItem[],
  taxRatePercent: number,
  paidAmountInput: number,
  options?: { pricesIncludeTax?: boolean }
): InvoiceTotals {
  let subtotal = 0;
  let discountTotal = 0;

  for (const item of items) {
    const qty = clampNonNegative(item.quantity);
    const price = clampNonNegative(item.unitPrice);
    const lineGross = qty * price;
    const lineDiscount = Math.min(lineGross, clampNonNegative(item.discount));
    subtotal += lineGross;
    discountTotal += lineDiscount;
  }

  subtotal = roundMoney(subtotal);
  discountTotal = roundMoney(discountTotal);
  const netAfterDiscount = roundMoney(Math.max(0, subtotal - discountTotal));
  const rate = Math.min(100, clampNonNegative(taxRatePercent));

  let taxableAmount: number;
  let taxTotal: number;
  let grandTotal: number;

  if (options?.pricesIncludeTax && rate > 0) {
    grandTotal = netAfterDiscount;
    taxableAmount = roundMoney(netAfterDiscount / (1 + rate / 100));
    taxTotal = roundMoney(grandTotal - taxableAmount);
  } else {
    taxableAmount = netAfterDiscount;
    taxTotal = roundMoney((taxableAmount * rate) / 100);
    grandTotal = roundMoney(taxableAmount + taxTotal);
  }

  const paidAmount = roundMoney(Math.min(grandTotal, clampNonNegative(paidAmountInput)));
  const balanceDue = roundMoney(Math.max(0, grandTotal - paidAmount));
  const status = derivePaymentStatus(grandTotal, paidAmount);

  return {
    subtotal,
    discountTotal,
    taxableAmount,
    taxTotal,
    grandTotal,
    paidAmount,
    balanceDue,
    status,
  };
}

export function calculateOrderTotal(parts: readonly OrderPartItem[], laborCharge: number): number {
  const partsSum = parts.reduce(
    (sum, part) => sum + clampNonNegative(part.quantity) * clampNonNegative(part.unitPrice),
    0
  );
  return roundMoney(partsSum + clampNonNegative(laborCharge));
}
