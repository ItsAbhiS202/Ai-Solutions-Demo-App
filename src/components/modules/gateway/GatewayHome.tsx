import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  Clock,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { NAV_ITEMS } from '@/config/navigation';
import { useModuleBadgeCounts } from '@/components/layout/Sidebar';
import { AnimatedNumber, Badge, Card, CopyableValue } from '@/components/ui';
import { useErpStore } from '@/store';
import type { ErpTab } from '@/types/erp';
import { formatCurrency, formatRelativeTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export interface GatewayHomeProps {
  onOpenQuickAdd: () => void;
  onOpenSearch: () => void;
}

const EASE_PRO = [0.22, 1, 0.36, 1] as const;

export function GatewayHome({ onOpenQuickAdd, onOpenSearch }: GatewayHomeProps) {
  const setActiveTab = useErpStore((s) => s.setActiveTab);
  const prefs = useErpStore((s) => s.preferences);
  const sales = useErpStore((s) => s.sales);
  const serviceOrders = useErpStore((s) => s.serviceOrders);
  const products = useErpStore((s) => s.products);
  const accounts = useErpStore((s) => s.accounts);
  const inquiries = useErpStore((s) => s.inquiries);
  const daybook = useErpStore((s) => s.daybook);
  const activityLogs = useErpStore((s) => s.activityLogs);
  const badges = useModuleBadgeCounts();

  const metrics = useMemo(() => {
    const totalRevenue = sales.reduce((sum, s) => sum + s.grandTotal, 0);
    const outstanding = sales.reduce((sum, s) => sum + s.balanceDue, 0);
    const openOrders = serviceOrders.filter((o) => o.status !== 'completed').length;
    const lowStock = products.filter((p) => p.stock <= p.reorderLevel).length;
    const pipelineValue = inquiries
      .filter((i) => i.stage !== 'won' && i.stage !== 'lost')
      .reduce((sum, i) => sum + i.estimatedValue, 0);
    const inflow = daybook
      .filter((d) => d.direction === 'inflow')
      .reduce((sum, d) => sum + d.amount, 0);
    const outflow = daybook
      .filter((d) => d.direction === 'outflow')
      .reduce((sum, d) => sum + d.amount, 0);
    return {
      totalRevenue,
      outstanding,
      openOrders,
      lowStock,
      pipelineValue,
      netCashFlow: inflow - outflow,
    };
  }, [sales, serviceOrders, products, inquiries, daybook]);

  const greeting = useMemo(() => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const launcherModules = NAV_ITEMS.filter((i) => i.id !== 'gateway');

  const metaFor = (id: ErpTab): string => {
    switch (id) {
      case 'daybook':
        return `${daybook.length} entries`;
      case 'sales':
        return `${sales.length} invoices`;
      case 'orders':
        return `${serviceOrders.length} orders`;
      case 'inventory':
        return `${products.length} SKUs`;
      case 'accounts':
        return `${accounts.length} contacts`;
      case 'inquiries':
        return `${inquiries.length} leads`;
      case 'dashboard':
        return `${formatCurrency(metrics.totalRevenue, prefs.currency, 0)} rev`;
      case 'settings':
        return 'White-label & data';
      default:
        return '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Double-Bezel Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_PRO }}
        className="rounded-[2rem] border border-border-default bg-sunken/70 p-1.5 shadow-card"
      >
        <div className="relative overflow-hidden rounded-[calc(2rem-0.375rem)] border border-border-subtle bg-elevated p-6 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-40 blur-3xl"
            style={{ background: 'var(--accent-200)' }}
          />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-200 bg-accent-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent-700 dark:text-accent-500">
                  <Sparkles className="h-3 w-3" />
                  Client Demo Mode
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border-default bg-subtle px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Role: {prefs.role}
                </span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-heading sm:text-3xl">
                {greeting} — welcome to {prefs.businessProfile.name}
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                Explore a clean, brand-free operations workspace running 100% inside your browser cache. Create records, switch currencies or accent palettes, and reset anytime.
              </p>
            </div>

            {/* Button-in-Button Nested CTAs */}
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenQuickAdd}
                className="group inline-flex items-center gap-3 rounded-full bg-accent-600 py-2 pl-5 pr-2 text-sm font-semibold text-accent-contrast shadow-sm transition-all duration-200 hover:bg-accent-700 active:scale-[0.98]"
              >
                <span>Smart Quick-Add</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/18 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105">
                  <Sparkles className="h-4 w-4" />
                </span>
              </button>
              <button
                type="button"
                onClick={onOpenSearch}
                className="group inline-flex items-center gap-3 rounded-full border border-border-strong bg-elevated py-2 pl-5 pr-2 text-sm font-semibold text-heading transition-all duration-200 hover:bg-subtle active:scale-[0.98]"
              >
                <span>Command Search</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sunken text-heading transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Live KPI Strip */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: 'Total Billed Revenue',
            value: metrics.totalRevenue,
            display: formatCurrency(metrics.totalRevenue, prefs.currency),
            copyVal: metrics.totalRevenue.toFixed(2),
            sub: `${formatCurrency(metrics.outstanding, prefs.currency)} outstanding`,
            tone: 'success' as const,
            badge: 'Live',
          },
          {
            label: 'Net Cash Flow (Recent)',
            value: metrics.netCashFlow,
            display: formatCurrency(metrics.netCashFlow, prefs.currency),
            copyVal: metrics.netCashFlow.toFixed(2),
            sub: `${daybook.length} daybook entries`,
            tone: (metrics.netCashFlow >= 0 ? 'info' : 'warning') as 'info' | 'warning',
            badge: 'Daybook',
          },
          {
            label: 'Open Service Orders',
            value: metrics.openOrders,
            display: String(metrics.openOrders),
            copyVal: String(metrics.openOrders),
            sub: `${metrics.lowStock} low-stock SKU alerts`,
            tone: (metrics.lowStock > 0 ? 'warning' : 'success') as 'warning' | 'success',
            badge: 'Active',
          },
          {
            label: 'Open Lead Pipeline',
            value: metrics.pipelineValue,
            display: formatCurrency(metrics.pipelineValue, prefs.currency),
            copyVal: metrics.pipelineValue.toFixed(2),
            sub: `${inquiries.filter((i) => i.stage !== 'won' && i.stage !== 'lost').length} active inquiries`,
            tone: 'accent' as const,
            badge: 'Forecast',
          },
        ].map((kpi, idx) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05 + idx * 0.04, ease: EASE_PRO }}
          >
            <Card className="h-full flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-muted">{kpi.label}</p>
                <Badge tone={kpi.tone}>{kpi.badge}</Badge>
              </div>
              <div>
                <p className="text-2xl font-bold tracking-tight text-heading">
                  <CopyableValue value={kpi.copyVal} label={kpi.label}>
                    <AnimatedNumber
                      value={kpi.value}
                      format={
                        kpi.label === 'Open Service Orders'
                          ? (v) => String(Math.round(v))
                          : (v) => formatCurrency(v, prefs.currency)
                      }
                    />
                  </CopyableValue>
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                  <TrendingUp className="h-3.5 w-3.5 text-accent-600 dark:text-accent-500" />
                  <span>{kpi.sub}</span>
                </p>
              </div>
            </Card>
          </motion.div>
        ))}
      </section>

      {/* Asymmetric Bento: Module Launcher Grid + Recent Activity */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
              Workspace Modules
            </h3>
            <span className="text-xs text-muted">{launcherModules.length} connected views</span>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2">
            {launcherModules.map((mod, idx) => {
              const Icon = mod.icon;
              const badge = badges[mod.id];
              return (
                <motion.button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveTab(mod.id)}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.34, delay: 0.08 + idx * 0.03, ease: EASE_PRO }}
                  className="group relative flex flex-col justify-between gap-4 rounded-2xl border border-border-default bg-elevated p-5 text-left shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-accent-200 hover:shadow-card-hover active:translate-y-0"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-50 text-accent-600 transition-colors group-hover:bg-accent-600 group-hover:text-accent-contrast dark:text-accent-500">
                      <Icon className="h-5 w-5" strokeWidth={1.85} />
                    </div>
                    <div className="flex items-center gap-2">
                      {badge && (
                        <Badge tone={badge.tone}>{badge.count} attention</Badge>
                      )}
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sunken text-muted transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-accent-50 group-hover:text-accent-600 dark:group-hover:text-accent-500">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-heading">{mod.label}</h4>
                      <span className="font-mono text-[11px] font-medium text-muted tabular-nums">
                        {metaFor(mod.id)}
                      </span>
                    </div>
                    <p className="text-xs text-muted leading-relaxed">{mod.description}</p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="space-y-3 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-[0.12em] text-muted">
              <Activity className="h-3.5 w-3.5" />
              Recent Activity
            </h3>
            <span className="text-xs text-muted tabular-nums">
              {activityLogs.length} events
            </span>
          </div>
          <Card padding="sm" className="h-fit divide-y divide-border-subtle">
            {activityLogs.slice(0, 8).map((log) => (
              <div key={log.id} className="flex items-start gap-3 py-3 first:pt-1 last:pb-1">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent-500" />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="text-xs font-semibold text-heading leading-snug">
                    {log.action}
                  </p>
                  <p className="text-xs text-muted leading-snug">{log.summary}</p>
                  <div className="flex items-center gap-2 pt-0.5 text-[10px] text-muted">
                    <span className="font-medium text-body">{log.actor}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-2.5 w-2.5" />
                      {formatRelativeTime(log.timestamp)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {activityLogs.length === 0 && (
              <p className={cn('py-6 text-center text-xs text-muted')}>
                No recent activity yet. Try creating an item with Smart Quick-Add.
              </p>
            )}
          </Card>
        </div>
      </section>
    </div>
  );
}
