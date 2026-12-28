import {
  BookOpen,
  ClipboardList,
  Home,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { ErpTab } from '@/types/erp';

export type NavGroup = 'Overview' | 'Operations' | 'Relationships' | 'System';

export interface NavItemConfig {
  id: ErpTab;
  label: string;
  shortLabel: string;
  description: string;
  group: NavGroup;
  icon: LucideIcon;
  shortcutDigit: string;
  adminFeatured?: boolean;
}

export const NAV_GROUPS: readonly NavGroup[] = [
  'Overview',
  'Operations',
  'Relationships',
  'System',
] as const;

export const NAV_ITEMS: readonly NavItemConfig[] = [
  {
    id: 'gateway',
    label: 'Gateway Home',
    shortLabel: 'Home',
    description: 'Workspace hub, live daily metrics, quick actions, and recent activity',
    group: 'Overview',
    icon: Home,
    shortcutDigit: '1',
  },
  {
    id: 'dashboard',
    label: 'Analytics Dashboard',
    shortLabel: 'Analytics',
    description: 'Revenue trends, cash flow visuals, and monthly summary register',
    group: 'Overview',
    icon: LayoutDashboard,
    shortcutDigit: '2',
    adminFeatured: true,
  },
  {
    id: 'daybook',
    label: 'Daybook',
    shortLabel: 'Daybook',
    description: 'Daily cash journal tracking inflows, outflows, and operational notes',
    group: 'Operations',
    icon: BookOpen,
    shortcutDigit: '3',
  },
  {
    id: 'sales',
    label: 'Sales & Invoices',
    shortLabel: 'Sales',
    description: 'Line-item billing, configurable tax math, and printable receipts',
    group: 'Operations',
    icon: ShoppingBag,
    shortcutDigit: '4',
  },
  {
    id: 'orders',
    label: 'Service Orders',
    shortLabel: 'Orders',
    description: 'End-to-end work-order pipeline, parts, labor, and attachments',
    group: 'Operations',
    icon: ClipboardList,
    shortcutDigit: '5',
  },
  {
    id: 'inventory',
    label: 'Inventory',
    shortLabel: 'Inventory',
    description: 'Catalog SKUs, low-stock alerts, categories, restocking, and export',
    group: 'Operations',
    icon: Package,
    shortcutDigit: '6',
  },
  {
    id: 'accounts',
    label: 'Accounts & Contacts',
    shortLabel: 'Accounts',
    description: 'Customer and vendor directory with running balances and history',
    group: 'Relationships',
    icon: Users,
    shortcutDigit: '7',
  },
  {
    id: 'inquiries',
    label: 'Leads & Inquiries',
    shortLabel: 'Inquiries',
    description: 'Prospect pipeline, follow-ups, and one-click order conversion',
    group: 'Relationships',
    icon: UserPlus,
    shortcutDigit: '8',
  },
  {
    id: 'settings',
    label: 'Settings',
    shortLabel: 'Settings',
    description: 'White-label profile, currency, tax, theme, backups, and Recycle Bin',
    group: 'System',
    icon: Settings,
    shortcutDigit: '9',
  },
] as const;

export const NAV_BY_ID = new Map<ErpTab, NavItemConfig>(
  NAV_ITEMS.map((item) => [item.id, item])
);
