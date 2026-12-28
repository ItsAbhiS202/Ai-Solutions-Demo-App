import type {
  DaybookDirection,
  OrderPriority,
  PaymentStatus,
} from '@/types/erp';

export type QuickAddIntent = 'sale' | 'order' | 'daybook' | 'inquiry';

export interface ParsedQuickAddDraft {
  intent: QuickAddIntent;
  partyName: string;
  amount: number;
  summary: string;
  direction?: DaybookDirection;
  paymentStatus?: PaymentStatus;
  priority?: OrderPriority;
  confidence: 'high' | 'medium' | 'low';
  hints: string[];
}

export const QUICK_ADD_EXAMPLES: readonly string[] = [
  'Sale to Maya Chen $240 paid',
  'Order for Alex Smith unit calibration urgent',
  'Expense $45 courier shipping',
  'Lead Elena Rivera bulk pricing quote $1200',
] as const;

const AMOUNT_REGEX = /(?:[$€£₹]|usd|eur|gbp|inr|aed)?\s*(\d+(?:[.,]\d{1,2})?)\b/i;
const INTENT_KEYWORDS = {
  inquiry: /\b(lead|inquiry|enquiry|prospect|follow[\s-]?up|quote request)\b/i,
  order: /\b(order|ticket|job|service|inspection|calibration|maintenance|setup)\b/i,
  daybookOut: /\b(expense|spent|paid out|payout|cost|bill|shipping|rent|utility|utilities|outflow)\b/i,
  daybookIn: /\b(income|received|deposit|inflow|cash in|refund received)\b/i,
  sale: /\b(sale|invoice|inv|sold|billing|checkout|receipt)\b/i,
};

const PAID_REGEX = /\b(paid|settled|full)\b/i;
const PARTIAL_REGEX = /\b(partial|deposit|advance|half)\b/i;
const UNPAID_REGEX = /\b(unpaid|due|pending|credit|open)\b/i;

const PRIORITY_MAP: readonly { regex: RegExp; value: OrderPriority }[] = [
  { regex: /\b(urgent|asap|critical|emergency)\b/i, value: 'urgent' },
  { regex: /\b(high|rush|priority)\b/i, value: 'high' },
  { regex: /\b(low|later|whenever)\b/i, value: 'low' },
];

const PARTY_PREP_REGEX = /\b(?:to|for|from)\s+([A-Z][a-zA-Z.'-]+(?:\s+[A-Z][a-zA-Z.'-]+)?)/;
const LEAD_NAME_REGEX =
  /\b(?:lead|inquiry|enquiry|prospect)\s+([A-Z][a-zA-Z.'-]+(?:\s+[A-Z][a-zA-Z.'-]+)?)/i;

function normalizeMoney(raw: string): number {
  const cleaned = raw.replace(/,/g, '');
  const num = Number.parseFloat(cleaned);
  return Number.isFinite(num) && num >= 0 ? Math.round(num * 100) / 100 : 0;
}

function cleanPartyCandidate(value: string): string {
  return value
    .replace(/\b(paid|unpaid|partial|urgent|high|low|normal|quote|order|sale|expense|income)\b/gi, '')
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function extractSummary(
  original: string,
  partyName: string,
  amountMatch: string | undefined
): string {
  let text = original;
  if (amountMatch) text = text.replace(amountMatch, '');
  if (partyName && partyName !== 'Walk-in Client' && partyName !== 'General') {
    text = text.replace(new RegExp(`\\b(?:to|for|from)\\s+${partyName}\\b`, 'i'), '');
    text = text.replace(new RegExp(`\\b${partyName}\\b`, 'i'), '');
  }
  text = text
    .replace(
      /\b(sale|invoice|inv|sold|order|ticket|job|lead|inquiry|enquiry|expense|income|paid|unpaid|partial|settled|urgent|high|low|normal)\b/gi,
      ''
    )
    .replace(/\s+/g, ' ')
    .replace(/^[\s\-:,.;]+|[\s\-:,.;]+$/g, '')
    .trim();

  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * 100% offline deterministic Quick-Add parser.
 * Zero network calls, zero API keys, instant response during live demos.
 */
export function parseQuickAddInput(input: string): ParsedQuickAddDraft | null {
  const text = input.trim();
  if (!text) return null;

  let intent: QuickAddIntent = 'sale';
  let direction: DaybookDirection | undefined;
  let confidence: ParsedQuickAddDraft['confidence'] = 'medium';
  const hints: string[] = [];

  if (INTENT_KEYWORDS.inquiry.test(text)) {
    intent = 'inquiry';
    confidence = 'high';
    hints.push('Detected lead pipeline entry');
  } else if (INTENT_KEYWORDS.daybookOut.test(text)) {
    intent = 'daybook';
    direction = 'outflow';
    confidence = 'high';
    hints.push('Detected cash outflow');
  } else if (INTENT_KEYWORDS.daybookIn.test(text)) {
    intent = 'daybook';
    direction = 'inflow';
    confidence = 'high';
    hints.push('Detected cash inflow');
  } else if (INTENT_KEYWORDS.order.test(text)) {
    intent = 'order';
    confidence = 'high';
    hints.push('Detected service order');
  } else if (INTENT_KEYWORDS.sale.test(text)) {
    intent = 'sale';
    confidence = 'high';
    hints.push('Detected sales invoice');
  } else {
    intent = 'daybook';
    direction = 'inflow';
    confidence = 'low';
    hints.push('Defaulted to Daybook entry — add "sale", "order", "lead", or "expense" to target a module');
  }

  const amountMatch = text.match(AMOUNT_REGEX);
  const amount = amountMatch ? normalizeMoney(amountMatch[1]) : 0;
  if (amount > 0) hints.push(`Parsed amount: ${amount}`);

  const leadNameMatch = intent === 'inquiry' ? text.match(LEAD_NAME_REGEX) : null;
  const prepMatch = text.match(PARTY_PREP_REGEX);
  const rawParty = leadNameMatch?.[1] ?? prepMatch?.[1] ?? '';
  const cleanedParty = rawParty ? cleanPartyCandidate(rawParty) : '';
  const partyName =
    cleanedParty || (intent === 'daybook' ? 'General' : 'Walk-in Client');

  let paymentStatus: PaymentStatus | undefined;
  if (intent === 'sale') {
    if (UNPAID_REGEX.test(text)) paymentStatus = 'unpaid';
    else if (PARTIAL_REGEX.test(text)) paymentStatus = 'partial';
    else if (PAID_REGEX.test(text)) paymentStatus = 'paid';
    else paymentStatus = 'paid';
  }

  let priority: OrderPriority | undefined;
  if (intent === 'order') {
    priority = 'normal';
    for (const entry of PRIORITY_MAP) {
      if (entry.regex.test(text)) {
        priority = entry.value;
        break;
      }
    }
  }

  const rawSummary = extractSummary(text, cleanedParty, amountMatch?.[0]);
  const fallbackSummary =
    intent === 'sale'
      ? 'Quick Demo Item'
      : intent === 'order'
        ? 'General Service Request'
        : intent === 'inquiry'
          ? 'Product / Service Inquiry'
          : direction === 'outflow'
            ? 'Operational Expense'
            : 'Quick Cash Receipt';

  return {
    intent,
    partyName,
    amount,
    summary: rawSummary || fallbackSummary,
    direction,
    paymentStatus,
    priority,
    confidence,
    hints,
  };
}
