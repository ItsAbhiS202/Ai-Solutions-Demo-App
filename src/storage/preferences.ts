import type { AppPreferences, BusinessProfile, TaxConfig } from '@/types/erp';

export const PREFERENCES_STORAGE_KEY = 'demo_erp_preferences_v1';

export const DEFAULT_BUSINESS_PROFILE: BusinessProfile = {
  name: 'Your Business Name',
  tagline: 'Operations & Client Workspace',
  address: '100 Market Street, Suite 400',
  phone: '+1 (555) 010-2040',
  email: 'hello@example.com',
  taxId: 'TAX-ID-000000',
  invoicePrefix: 'INV',
  orderPrefix: 'ORD',
  footerTerms:
    'Thank you for your business. Payment is due within 14 days of invoice date. Customize these terms anytime in Settings.',
};

export const DEFAULT_TAX_CONFIG: TaxConfig = {
  enabled: true,
  label: 'Tax',
  defaultRate: 10,
  pricesIncludeTax: false,
};

export const DEFAULT_PREFERENCES: AppPreferences = {
  themeMode: 'light',
  accent: 'indigo',
  role: 'admin',
  currency: 'USD',
  tax: DEFAULT_TAX_CONFIG,
  businessProfile: DEFAULT_BUSINESS_PROFILE,
  sidebarCollapsed: false,
  accountantMode: false,
  privacyPin: '1234',
  privacyLocked: false,
};

export function loadPreferences(): AppPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<AppPreferences>;
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      tax: {
        ...DEFAULT_TAX_CONFIG,
        ...(parsed.tax ?? {}),
      },
      businessProfile: {
        ...DEFAULT_BUSINESS_PROFILE,
        ...(parsed.businessProfile ?? {}),
      },
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: AppPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(prefs));
  } catch (err) {
    console.warn('[demo-prefs] Failed to persist preferences:', err);
  }
}
