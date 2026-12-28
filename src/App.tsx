import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  ClipboardList,
  Database,
  LayoutDashboard,
  Moon,
  Package,
  RefreshCw,
  Settings,
  ShoppingBag,
  Sparkles,
  Sun,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  AnimatedNumber,
  Badge,
  Button,
  Card,
  ToastContainer,
} from '@/components/ui';
import { useErpStore, notify } from '@/store';
import { ACCENT_OPTIONS, THEME_MODES } from '@/tokens/theme';
import { CURRENCY_OPTIONS } from '@/types/erp';
import { formatCurrency } from '@/utils/formatters';

export default function App() {
  const hydrated = useErpStore((s) => s.hydrated);
  const hydrate = useErpStore((s) => s.hydrate);
  const resetDemoData = useErpStore((s) => s.resetDemoData);
  const preferences = useErpStore((s) => s.preferences);
  const updatePreferences = useErpStore((s) => s.updatePreferences);

  const sales = useErpStore((s) => s.sales);
  const serviceOrders = useErpStore((s) => s.serviceOrders);
  const products = useErpStore((s) => s.products);
  const accounts = useErpStore((s) => s.accounts);
  const inquiries = useErpStore((s) => s.inquiries);
  const daybook = useErpStore((s) => s.daybook);
  const activityLogs = useErpStore((s) => s.activityLogs);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const totalRevenue = sales.reduce((sum, s) => sum + s.grandTotal, 0);
  const openOrders = serviceOrders.filter((o) => o.status !== 'completed').length;
  const lowStockCount = products.filter((p) => p.stock <= p.reorderLevel).length;
  const activeLeads = inquiries.filter((i) => i.stage !== 'won' && i.stage !== 'lost').length;

  const handleReset = async () => {
    setResetting(true);
    await resetDemoData();
    setResetting(false);
    notify.success('Demo data restored', 'Browser cache re-seeded with fresh sample records.');
  };

  const modules = [
    { label: 'Daybook', count: daybook.length, unit: 'entries', icon: BookOpen },
    { label: 'Sales & Invoices', count: sales.length, unit: 'invoices', icon: ShoppingBag },
    { label: 'Service Orders', count: serviceOrders.length, unit: 'orders', icon: ClipboardList },
    { label: 'Inventory', count: products.length, unit: 'SKUs', icon: Package },
    { label: 'Accounts', count: accounts.length, unit: 'contacts', icon: Users },
    { label: 'Inquiries', count: inquiries.length, unit: 'leads', icon: UserPlus },
    { label: 'Analytics', count: activityLogs.length, unit: 'events', icon: LayoutDashboard },
    { label: 'Settings', count: 100, unit: '% local', icon: Settings },
  ];

  return (
    <div className="app-canvas-bg min-h-screen px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <motion.header
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col gap-4 rounded-3xl border border-border-default bg-elevated/90 p-6 shadow-card backdrop-blur-md sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent" dot>
                Phase 1 Foundation Ready
              </Badge>
              <Badge tone="success">
                <Database className="h-3 w-3" />
                Browser Cache Only
              </Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {preferences.businessProfile.name}
            </h1>
            <p className="text-sm text-muted">
              Brand-free, niche-neutral demo ERP core — powered by IndexedDB, localStorage, Zustand, and Tailwind v4.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              loading={resetting}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={() => void handleReset()}
            >
              Reset Demo Data
            </Button>
            <Button
              size="sm"
              leftIcon={<Sparkles className="h-3.5 w-3.5" />}
              onClick={() =>
                notify.info('Theme & Storage Live', 'All changes persist locally in your browser.')
              }
            >
              Test Toast
            </Button>
          </div>
        </motion.header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <p className="text-xs font-medium text-muted">Seeded Invoice Volume</p>
            <p className="mt-2 text-2xl font-bold text-heading">
              <AnimatedNumber
                value={totalRevenue}
                format={(v) => formatCurrency(v, preferences.currency)}
              />
            </p>
            <Badge tone="success" className="mt-3">
              {sales.length} invoices loaded
            </Badge>
          </Card>
          <Card>
            <p className="text-xs font-medium text-muted">Open Service Orders</p>
            <p className="mt-2 text-2xl font-bold text-heading">
              <AnimatedNumber value={openOrders} />
            </p>
            <Badge tone="info" className="mt-3">
              5 workflow stages
            </Badge>
          </Card>
          <Card>
            <p className="text-xs font-medium text-muted">Low / Out-of-Stock SKUs</p>
            <p className="mt-2 text-2xl font-bold text-heading">
              <AnimatedNumber value={lowStockCount} />
            </p>
            <Badge tone={lowStockCount > 0 ? 'warning' : 'success'} className="mt-3">
              {products.length} total items
            </Badge>
          </Card>
          <Card>
            <p className="text-xs font-medium text-muted">Active Pipeline Leads</p>
            <p className="mt-2 text-2xl font-bold text-heading">
              <AnimatedNumber value={activeLeads} />
            </p>
            <Badge tone="accent" className="mt-3">
              {hydrated ? 'IndexedDB Synced' : 'Hydrating...'}
            </Badge>
          </Card>
        </section>

        <section className="grid gap-4 lg:grid-cols-3">
          <Card className="space-y-4 lg:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">Rebuilt Color &amp; Theme System</h2>
                <p className="text-xs text-muted">
                  Switch Light/Dark mode, live accent palette, and demo currency — changes persist across reloads.
                </p>
              </div>
              <div className="inline-flex rounded-xl border border-border-default bg-sunken p-1">
                {THEME_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => updatePreferences({ themeMode: m.id })}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      preferences.themeMode === m.id
                        ? 'bg-elevated text-heading shadow-sm'
                        : 'text-muted hover:text-heading'
                    }`}
                  >
                    {m.id === 'light' && <Sun className="h-3.5 w-3.5" />}
                    {m.id === 'dark' && <Moon className="h-3.5 w-3.5" />}
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {ACCENT_OPTIONS.map((opt) => {
                const active = preferences.accent === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      updatePreferences({ accent: opt.id });
                      notify.success(`Accent: ${opt.label}`, 'Applied across all tokens live.');
                    }}
                    className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                      active
                        ? 'border-accent-500 bg-accent-50'
                        : 'border-border-default bg-subtle hover:border-border-strong'
                    }`}
                  >
                    <span
                      className="h-7 w-7 shrink-0 rounded-lg shadow-sm"
                      style={{ backgroundColor: opt.swatchLight }}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-heading">{opt.label}</p>
                      <p className="truncate text-xs text-muted">{opt.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className="space-y-4">
            <div>
              <h2 className="text-base font-semibold">Live Currency Format</h2>
              <p className="text-xs text-muted">No region-locked currency or tax defaults.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {CURRENCY_OPTIONS.map((curr) => (
                <button
                  key={curr.code}
                  type="button"
                  onClick={() => updatePreferences({ currency: curr.code })}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    preferences.currency === curr.code
                      ? 'border-accent-500 bg-accent-600 text-white'
                      : 'border-border-default bg-subtle text-heading hover:border-border-strong'
                  }`}
                >
                  {curr.code} ({curr.symbol})
                </button>
              ))}
            </div>
            <div className="rounded-xl border border-border-subtle bg-subtle p-3.5 text-xs text-muted space-y-1">
              <div className="flex justify-between">
                <span>Sample Total</span>
                <span className="font-mono font-semibold text-heading tabular-nums">
                  {formatCurrency(1485.5, preferences.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>{preferences.tax.label} ({preferences.tax.defaultRate}%)</span>
                <span className="font-mono text-heading tabular-nums">
                  {formatCurrency(148.55, preferences.currency)}
                </span>
              </div>
            </div>
          </Card>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold text-muted uppercase tracking-wider">
            Hydrated Module Data Stores (Ready for Phases 2–5)
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {modules.map((mod) => {
              const Icon = mod.icon;
              return (
                <Card key={mod.label} interactive padding="sm" className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-50 text-accent-600 dark:text-accent-500">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-heading">{mod.label}</p>
                    <p className="text-xs text-muted tabular-nums">
                      {mod.count} {mod.unit}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      </div>
      <ToastContainer />
    </div>
  );
}
