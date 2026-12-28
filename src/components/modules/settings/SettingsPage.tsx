import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  Calculator,
  Check,
  Database,
  Download,
  Globe,
  Lock,
  Moon,
  Palette,
  RefreshCw,
  RotateCcw,
  Shield,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/patterns';
import { Badge, Button, Card, EmptyState, Input, Textarea } from '@/components/ui';
import { downloadJsonFile } from '@/services/exportService';
import { useErpStore, notify } from '@/store';
import { ACCENT_OPTIONS, THEME_MODES } from '@/tokens/theme';
import { CURRENCY_OPTIONS, type DemoDataSnapshot } from '@/types/erp';
import { formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';

type SettingsSection = 'profile' | 'regional' | 'appearance' | 'security' | 'recycle' | 'data';

const SECTIONS: readonly { id: SettingsSection; label: string; icon: typeof Building2 }[] = [
  { id: 'profile', label: 'White-Label Profile', icon: Building2 },
  { id: 'regional', label: 'Currency & Tax', icon: Globe },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'security', label: 'Modes & Privacy', icon: Shield },
  { id: 'recycle', label: 'Recycle Bin', icon: Trash2 },
  { id: 'data', label: 'Data & Reset', icon: Database },
] as const;

export function SettingsPage() {
  const prefs = useErpStore((s) => s.preferences);
  const updatePreferences = useErpStore((s) => s.updatePreferences);
  const updateBusinessProfile = useErpStore((s) => s.updateBusinessProfile);
  const updateTaxConfig = useErpStore((s) => s.updateTaxConfig);
  const recycleBin = useErpStore((s) => s.recycleBin);
  const restoreFromRecycleBin = useErpStore((s) => s.restoreFromRecycleBin);
  const purgeRecycleBinItem = useErpStore((s) => s.purgeRecycleBinItem);
  const emptyRecycleBin = useErpStore((s) => s.emptyRecycleBin);
  const buildSnapshot = useErpStore((s) => s.buildSnapshot);
  const importSnapshot = useErpStore((s) => s.importSnapshot);
  const resetDemoData = useErpStore((s) => s.resetDemoData);

  const salesCount = useErpStore((s) => s.sales.length);
  const ordersCount = useErpStore((s) => s.serviceOrders.length);
  const productsCount = useErpStore((s) => s.products.length);
  const accountsCount = useErpStore((s) => s.accounts.length);
  const inquiriesCount = useErpStore((s) => s.inquiries.length);
  const daybookCount = useErpStore((s) => s.daybook.length);
  const attachmentsCount = useErpStore((s) => s.attachments.length);

  const [section, setSection] = useState<SettingsSection>('profile');
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmEmptyBin, setConfirmEmptyBin] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [pinDraft, setPinDraft] = useState(prefs.privacyPin);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as DemoDataSnapshot;
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.sales)) {
        notify.error('Invalid backup file', 'Expected a JSON snapshot exported from this demo.');
        return;
      }
      await importSnapshot(parsed);
      notify.success('Backup restored', `Imported ${parsed.sales.length} invoices and linked data.`);
    } catch {
      notify.error('Import failed', 'Could not parse JSON backup file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left Navigation */}
      <div className="lg:col-span-3">
        <Card padding="sm" className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
          {SECTIONS.map((sec) => {
            const Icon = sec.icon;
            const active = section === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setSection(sec.id)}
                className={cn(
                  'relative flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                  active ? 'text-accent-700 dark:text-accent-500' : 'text-body hover:bg-sunken hover:text-heading'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="settingsSectionPill"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    className="absolute inset-0 rounded-xl border border-accent-200 bg-accent-50"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 shrink-0" />
                <span className="relative z-10 flex-1 text-left">{sec.label}</span>
                {sec.id === 'recycle' && recycleBin.length > 0 && (
                  <Badge tone="warning" className="relative z-10 text-[10px]">
                    {recycleBin.length}
                  </Badge>
                )}
              </button>
            );
          })}
        </Card>
      </div>

      {/* Right Panel */}
      <div className="lg:col-span-9">
        {section === 'profile' && (
          <Card className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-heading">White-Label Business Profile</h2>
              <p className="text-xs text-muted">
                Edit these fields live during client presentations — updates header, monogram, and printable invoices instantly.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Business Display Name"
                value={prefs.businessProfile.name}
                onChange={(e) => updateBusinessProfile({ name: e.target.value })}
              />
              <Input
                label="Tagline"
                value={prefs.businessProfile.tagline}
                onChange={(e) => updateBusinessProfile({ tagline: e.target.value })}
              />
              <Input
                label="Phone"
                value={prefs.businessProfile.phone}
                onChange={(e) => updateBusinessProfile({ phone: e.target.value })}
              />
              <Input
                label="Email"
                value={prefs.businessProfile.email}
                onChange={(e) => updateBusinessProfile({ email: e.target.value })}
              />
              <Input
                label="Tax / Registration ID"
                value={prefs.businessProfile.taxId}
                onChange={(e) => updateBusinessProfile({ taxId: e.target.value })}
                className="font-mono"
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Invoice Prefix"
                  value={prefs.businessProfile.invoicePrefix}
                  onChange={(e) =>
                    updateBusinessProfile({ invoicePrefix: e.target.value.toUpperCase() })
                  }
                  className="font-mono"
                />
                <Input
                  label="Order Prefix"
                  value={prefs.businessProfile.orderPrefix}
                  onChange={(e) =>
                    updateBusinessProfile({ orderPrefix: e.target.value.toUpperCase() })
                  }
                  className="font-mono"
                />
              </div>
            </div>
            <Input
              label="Address"
              value={prefs.businessProfile.address}
              onChange={(e) => updateBusinessProfile({ address: e.target.value })}
            />
            <Textarea
              label="Printable Invoice & Slip Footer Terms"
              value={prefs.businessProfile.footerTerms}
              onChange={(e) => updateBusinessProfile({ footerTerms: e.target.value })}
              rows={3}
            />
            <p className="inline-flex items-center gap-1.5 text-xs text-success-text font-medium">
              <Check className="h-3.5 w-3.5" />
              All changes save automatically to browser storage.
            </p>
          </Card>
        )}

        {section === 'regional' && (
          <Card className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-heading">Currency &amp; Configurable Tax</h2>
              <p className="text-xs text-muted">
                No region-locked tax or currency defaults — tailor the workspace to any country live.
              </p>
            </div>
            <div className="space-y-2.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted">
                Display Currency
              </label>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {CURRENCY_OPTIONS.map((curr) => {
                  const active = prefs.currency === curr.code;
                  return (
                    <button
                      key={curr.code}
                      type="button"
                      onClick={() => {
                        updatePreferences({ currency: curr.code });
                        notify.success(`Currency switched to ${curr.code}`);
                      }}
                      className={cn(
                        'flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors',
                        active
                          ? 'border-accent-500 bg-accent-50'
                          : 'border-border-default bg-subtle hover:border-border-strong'
                      )}
                    >
                      <div>
                        <p className="text-sm font-bold text-heading">{curr.code}</p>
                        <p className="text-xs text-muted">{curr.label}</p>
                      </div>
                      <span className="font-mono text-base font-bold text-accent-600 dark:text-accent-500">
                        {curr.symbol}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4 border-t border-border-subtle pt-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-heading">Enable Tax Calculation</p>
                  <p className="text-xs text-muted">Automatically applied to new invoices.</p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs.tax.enabled}
                  onChange={(e) => updateTaxConfig({ enabled: e.target.checked })}
                  className="h-5 w-5 accent-[var(--accent-600)]"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Custom Tax Label"
                  value={prefs.tax.label}
                  onChange={(e) => updateTaxConfig({ label: e.target.value })}
                  placeholder="Tax, VAT, Sales Tax..."
                />
                <Input
                  label="Default Tax Rate (%)"
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={prefs.tax.defaultRate}
                  onChange={(e) =>
                    updateTaxConfig({ defaultRate: Math.max(0, Number.parseFloat(e.target.value) || 0) })
                  }
                />
              </div>
              <div className="flex items-center justify-between gap-4 rounded-xl border border-border-subtle bg-subtle px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-heading">Catalog Prices Include Tax</p>
                  <p className="text-xs text-muted">
                    When enabled, invoice math backs tax out of each line total.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs.tax.pricesIncludeTax}
                  onChange={(e) => updateTaxConfig({ pricesIncludeTax: e.target.checked })}
                  className="h-5 w-5 accent-[var(--accent-600)]"
                />
              </div>
            </div>
          </Card>
        )}

        {section === 'appearance' && (
          <Card className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-heading">Theme &amp; Accent Palette</h2>
              <p className="text-xs text-muted">
                Completely rebuilt dual-mode design token system — preview live changes immediately.
              </p>
            </div>
            <div className="space-y-2.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted">
                Color Mode
              </label>
              <div className="inline-flex rounded-2xl border border-border-default bg-sunken p-1.5">
                {THEME_MODES.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => updatePreferences({ themeMode: mode.id })}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all',
                      prefs.themeMode === mode.id
                        ? 'bg-elevated text-heading shadow-sm'
                        : 'text-muted hover:text-heading'
                    )}
                  >
                    {mode.id === 'light' && <Sun className="h-4 w-4" />}
                    {mode.id === 'dark' && <Moon className="h-4 w-4" />}
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted">
                Accent Palette
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                {ACCENT_OPTIONS.map((opt) => {
                  const active = prefs.accent === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        updatePreferences({ accent: opt.id });
                        notify.success(`Accent: ${opt.label}`);
                      }}
                      className={cn(
                        'flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all',
                        active
                          ? 'border-accent-500 bg-accent-50'
                          : 'border-border-default bg-subtle hover:border-border-strong'
                      )}
                    >
                      <span
                        className="h-9 w-9 shrink-0 rounded-xl shadow-sm"
                        style={{ backgroundColor: opt.swatchLight }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-heading">{opt.label}</p>
                        <p className="truncate text-xs text-muted">{opt.description}</p>
                      </div>
                      {active && <Check className="h-4 w-4 text-accent-600 dark:text-accent-500" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>
        )}

        {section === 'security' && (
          <Card className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-heading">Power Modes &amp; Privacy Shield</h2>
              <p className="text-xs text-muted">
                Client-side presentation utilities stored exclusively inside your browser.
              </p>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-subtle p-4">
              <div className="flex items-start gap-3">
                <Calculator className="mt-0.5 h-5 w-5 text-accent-600 dark:text-accent-500" />
                <div>
                  <p className="text-sm font-semibold text-heading">Accountant Click-to-Copy Mode</p>
                  <p className="text-xs text-muted">
                    Highlights totals and monetary values so clicking copies them instantly (Alt+A).
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={prefs.accountantMode}
                onChange={(e) => updatePreferences({ accountantMode: e.target.checked })}
                className="h-5 w-5 accent-[var(--accent-600)]"
              />
            </div>

            <div className="rounded-2xl border border-border-subtle bg-subtle p-4 space-y-3">
              <div className="flex items-center gap-2.5">
                <Lock className="h-5 w-5 text-accent-600 dark:text-accent-500" />
                <div>
                  <p className="text-sm font-semibold text-heading">Local Privacy Lock PIN</p>
                  <p className="text-xs text-muted">
                    Blurs the screen during meetings until you enter the PIN (Alt+L).
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-end gap-3">
                <div className="w-40">
                  <Input
                    label="PIN Code"
                    value={pinDraft}
                    onChange={(e) => setPinDraft(e.target.value)}
                    maxLength={8}
                    className="font-mono"
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    updatePreferences({ privacyPin: pinDraft.trim() || '1234' });
                    notify.success('Privacy PIN updated');
                  }}
                >
                  Save PIN
                </Button>
                <Button
                  onClick={() => updatePreferences({ privacyLocked: true })}
                  leftIcon={<Lock className="h-4 w-4" />}
                >
                  Lock Workspace Now
                </Button>
              </div>
            </div>
          </Card>
        )}

        {section === 'recycle' && (
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-heading">Recycle Bin</h2>
                <p className="text-xs text-muted">
                  Soft-deleted records across all modules stay recoverable right here.
                </p>
              </div>
              {recycleBin.length > 0 && (
                <Button
                  size="sm"
                  variant="danger"
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  onClick={() => setConfirmEmptyBin(true)}
                >
                  Empty Bin
                </Button>
              )}
            </div>

            {recycleBin.length === 0 ? (
              <EmptyState
                icon={<Trash2 className="h-6 w-6" />}
                title="Recycle Bin is empty"
                description="Deleted invoices, orders, SKUs, accounts, leads, and daybook entries appear here for safe recovery."
              />
            ) : (
              <div className="divide-y divide-border-subtle rounded-2xl border border-border-default">
                {recycleBin.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge tone="neutral" className="capitalize text-[10px]">
                          {item.entityType}
                        </Badge>
                        <p className="truncate text-sm font-semibold text-heading">{item.label}</p>
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        Deleted {formatDate(item.deletedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                        onClick={async () => {
                          await restoreFromRecycleBin(item.id);
                          notify.success('Item restored', item.label);
                        }}
                      >
                        Restore
                      </Button>
                      <button
                        type="button"
                        onClick={async () => {
                          await purgeRecycleBinItem(item.id);
                          notify.info('Permanently removed', item.label);
                        }}
                        aria-label="Delete permanently"
                        className="rounded-lg p-2 text-muted hover:bg-danger-bg hover:text-danger-text"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {section === 'data' && (
          <Card className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-heading">Browser Cache Data &amp; Backups</h2>
              <p className="text-xs text-muted">
                Zero cloud databases or external storage APIs — everything lives inside your browser’s IndexedDB and localStorage.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Invoices', val: salesCount },
                { label: 'Orders', val: ordersCount },
                { label: 'SKUs', val: productsCount },
                { label: 'Accounts', val: accountsCount },
                { label: 'Leads', val: inquiriesCount },
                { label: 'Daybook', val: daybookCount },
                { label: 'Photos', val: attachmentsCount },
                { label: 'Bin Items', val: recycleBin.length },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-border-subtle bg-subtle px-3.5 py-2.5"
                >
                  <p className="text-[11px] text-muted">{stat.label}</p>
                  <p className="font-mono text-lg font-bold text-heading tabular-nums">{stat.val}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-5">
              <Button
                variant="outline"
                leftIcon={<Download className="h-4 w-4" />}
                onClick={() => {
                  downloadJsonFile('demo-erp-backup.json', buildSnapshot());
                  notify.success('Backup exported', 'Saved demo-erp-backup.json locally.');
                }}
              >
                Export JSON Backup
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={(e) => void handleImportJson(e)}
                className="hidden"
              />
              <Button
                variant="outline"
                leftIcon={<Upload className="h-4 w-4" />}
                onClick={() => fileInputRef.current?.click()}
              >
                Restore JSON Backup
              </Button>
              <Button
                variant="danger"
                loading={resetting}
                leftIcon={<RefreshCw className="h-4 w-4" />}
                onClick={() => setConfirmReset(true)}
              >
                Reset Demo Data
              </Button>
            </div>
          </Card>
        )}
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={async () => {
          setResetting(true);
          await resetDemoData();
          setResetting(false);
          setConfirmReset(false);
          notify.success('Demo data reset', 'Fresh niche-neutral sample records loaded.');
        }}
        title="Reset all demo data?"
        description="This clears local edits, Recycle Bin items, and attachments from your browser cache and restores the clean default sample dataset."
        confirmLabel="Reset Workspace"
      />

      <ConfirmDialog
        open={confirmEmptyBin}
        onClose={() => setConfirmEmptyBin(false)}
        onConfirm={async () => {
          await emptyRecycleBin();
          setConfirmEmptyBin(false);
          notify.info('Recycle Bin emptied');
        }}
        title="Empty Recycle Bin?"
        description={`All ${recycleBin.length} item(s) in the Recycle Bin will be permanently deleted from browser storage.`}
        confirmLabel="Empty Bin"
      />
    </div>
  );
}
