import { motion } from 'framer-motion';
import { PanelLeftClose, PanelLeftOpen, ShieldCheck } from 'lucide-react';
import { NAV_GROUPS, NAV_ITEMS } from '@/config/navigation';
import { useErpStore } from '@/store';
import type { DemoRole, ErpTab } from '@/types/erp';
import { cn } from '@/utils/cn';

const ROLES: readonly { id: DemoRole; label: string }[] = [
  { id: 'admin', label: 'Admin' },
  { id: 'manager', label: 'Manager' },
  { id: 'staff', label: 'Staff' },
] as const;

export function getWorkspaceMonogram(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'DW';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function useModuleBadgeCounts(): Partial<Record<ErpTab, { count: number; tone: 'accent' | 'warning' | 'info' }>> {
  const serviceOrders = useErpStore((s) => s.serviceOrders);
  const products = useErpStore((s) => s.products);
  const inquiries = useErpStore((s) => s.inquiries);
  const recycleBin = useErpStore((s) => s.recycleBin);

  const openOrders = serviceOrders.filter((o) => o.status !== 'completed').length;
  const lowStock = products.filter((p) => p.stock <= p.reorderLevel).length;
  const activeLeads = inquiries.filter((i) => i.stage !== 'won' && i.stage !== 'lost').length;

  return {
    orders: openOrders > 0 ? { count: openOrders, tone: 'info' } : undefined,
    inventory: lowStock > 0 ? { count: lowStock, tone: 'warning' } : undefined,
    inquiries: activeLeads > 0 ? { count: activeLeads, tone: 'accent' } : undefined,
    settings: recycleBin.length > 0 ? { count: recycleBin.length, tone: 'warning' } : undefined,
  };
}

export interface SidebarProps {
  onNavigate?: (tab: ErpTab) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobile?: boolean;
}

export function Sidebar({
  onNavigate,
  collapsed = false,
  onToggleCollapse,
  mobile = false,
}: SidebarProps) {
  const activeTab = useErpStore((s) => s.activeTab);
  const setActiveTab = useErpStore((s) => s.setActiveTab);
  const profile = useErpStore((s) => s.preferences.businessProfile);
  const role = useErpStore((s) => s.preferences.role);
  const updatePreferences = useErpStore((s) => s.updatePreferences);
  const badges = useModuleBadgeCounts();

  const handleSelect = (tab: ErpTab) => {
    setActiveTab(tab);
    onNavigate?.(tab);
  };

  const monogram = getWorkspaceMonogram(profile.name);

  return (
    <aside
      className={cn(
        'no-print flex h-full flex-col border-r border-border-default bg-elevated transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
        mobile ? 'w-full' : collapsed ? 'w-[78px]' : 'w-[258px]'
      )}
    >
      {/* Workspace Header */}
      <div className={cn('flex items-center gap-3 border-b border-border-subtle px-4 h-[68px]', collapsed && !mobile && 'justify-center px-2')}>
        <button
          type="button"
          onClick={() => handleSelect('gateway')}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent-600 text-sm font-bold text-accent-contrast shadow-sm transition-transform hover:scale-[1.03] active:scale-[0.97]"
          aria-label="Go to Gateway Home"
        >
          {monogram}
        </button>
        {(!collapsed || mobile) && (
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-heading leading-tight">
              {profile.name}
            </p>
            <p className="truncate text-[11px] font-medium text-muted">
              {profile.tagline}
            </p>
          </div>
        )}
        {!mobile && onToggleCollapse && !collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="rounded-lg p-1.5 text-muted hover:bg-sunken hover:text-heading transition-colors"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Main navigation">
        {NAV_GROUPS.map((group) => {
          const items = NAV_ITEMS.filter((i) => i.group === group);
          return (
            <div key={group} className="space-y-1">
              {(!collapsed || mobile) && (
                <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                  {group}
                </p>
              )}
              {items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const badge = badges[item.id];
                const isRoleDimmed = item.adminFeatured && role === 'staff';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    title={collapsed && !mobile ? `${item.label} (Alt+${item.shortcutDigit})` : undefined}
                    className={cn(
                      'group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150',
                      collapsed && !mobile && 'justify-center px-0',
                      isActive
                        ? 'text-accent-700 dark:text-accent-500'
                        : 'text-body hover:bg-sunken hover:text-heading',
                      isRoleDimmed && 'opacity-70'
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={mobile ? 'mobileActiveNavPill' : 'desktopActiveNavPill'}
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        className="absolute inset-0 rounded-xl bg-accent-50 border border-accent-200"
                      />
                    )}
                    <Icon
                      className={cn(
                        'relative z-10 h-[18px] w-[18px] shrink-0 transition-transform duration-150',
                        !isActive && 'group-hover:scale-105'
                      )}
                      strokeWidth={isActive ? 2.1 : 1.75}
                    />
                    {(!collapsed || mobile) && (
                      <>
                        <span className="relative z-10 flex-1 truncate text-left">
                          {item.label}
                        </span>
                        {badge && (
                          <span
                            className={cn(
                              'relative z-10 inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                              badge.tone === 'warning'
                                ? 'bg-warning-bg text-warning-text'
                                : badge.tone === 'info'
                                  ? 'bg-info-bg text-info-text'
                                  : 'bg-accent-100 text-accent-700 dark:text-accent-500'
                            )}
                          >
                            {badge.count}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Bottom Demo Role Switcher & Collapse Toggle */}
      <div className="border-t border-border-subtle p-3 space-y-2.5">
        {collapsed && !mobile ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="flex h-10 w-full items-center justify-center rounded-xl text-muted hover:bg-sunken hover:text-heading transition-colors"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        ) : (
          <div className="rounded-2xl border border-border-subtle bg-subtle p-2.5 space-y-2">
            <div className="flex items-center gap-1.5 px-1 text-[11px] font-semibold text-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-accent-600 dark:text-accent-500" />
              <span>Demo Role Preview</span>
            </div>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-sunken p-1">
              {ROLES.map((r) => {
                const active = role === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => updatePreferences({ role: r.id })}
                    className={cn(
                      'relative rounded-lg py-1.5 text-[11px] font-semibold transition-colors',
                      active ? 'text-heading' : 'text-muted hover:text-heading'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={mobile ? 'mobileRolePill' : 'desktopRolePill'}
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        className="absolute inset-0 rounded-lg bg-elevated shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{r.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
