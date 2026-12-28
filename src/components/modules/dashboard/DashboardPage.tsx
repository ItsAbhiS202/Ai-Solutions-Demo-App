import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  ClipboardList,
  Download,
  FileSpreadsheet,
  Lock,
  Percent,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { StatTile } from '@/components/patterns';
import { Badge, Button, Card, CopyableValue } from '@/components/ui';
import { exportRowsToCsv, exportRowsToXlsx } from '@/services/exportService';
import { useErpStore, notify } from '@/store';
import { formatCompactCurrency, formatCurrency } from '@/utils/formatters';

interface MonthlyRow {
  monthKey: string;
  label: string;
  invoices: number;
  billed: number;
  collected: number;
  tax: number;
  outstanding: number;
}

const ORDER_STAGE_LABELS: Record<string, string> = {
  received: 'Received',
  in_progress: 'In Progress',
  awaiting_approval: 'Approval',
  ready: 'Ready',
  completed: 'Completed',
};

const INQUIRY_STAGE_LABELS: Record<string, string> = {
  new: 'New',
  contacted: 'Contacted',
  quoted: 'Quoted',
  won: 'Won',
  lost: 'Lost',
};

export function DashboardPage() {
  const prefs = useErpStore((s) => s.preferences);
  const updatePreferences = useErpStore((s) => s.updatePreferences);
  const sales = useErpStore((s) => s.sales);
  const serviceOrders = useErpStore((s) => s.serviceOrders);
  const inquiries = useErpStore((s) => s.inquiries);
  const daybook = useErpStore((s) => s.daybook);
  const [exporting, setExporting] = useState(false);

  const metrics = useMemo(() => {
    const billed = sales.reduce((sum, s) => sum + s.grandTotal, 0);
    const collected = sales.reduce((sum, s) => sum + s.paidAmount, 0);
    const rate = billed > 0 ? Math.round((collected / billed) * 100) : 0;
    const openPipeline = inquiries
      .filter((i) => i.stage !== 'won' && i.stage !== 'lost')
      .reduce((sum, i) => sum + i.estimatedValue, 0);
    const activeOrders = serviceOrders.filter((o) => o.status !== 'completed').length;
    return { billed, collected, rate, openPipeline, activeOrders };
  }, [sales, inquiries, serviceOrders]);

  const monthlyRegister = useMemo<MonthlyRow[]>(() => {
    const map = new Map<string, MonthlyRow>();
    for (const s of sales) {
      const monthKey = s.date.slice(0, 7);
      const parsed = new Date(`${monthKey}-01T00:00:00`);
      const label = Number.isNaN(parsed.getTime())
        ? monthKey
        : new Intl.DateTimeFormat('en-US', { month: 'short', year: '2-digit' }).format(parsed);
      const existing = map.get(monthKey) ?? {
        monthKey,
        label,
        invoices: 0,
        billed: 0,
        collected: 0,
        tax: 0,
        outstanding: 0,
      };
      existing.invoices += 1;
      existing.billed = Math.round((existing.billed + s.grandTotal) * 100) / 100;
      existing.collected = Math.round((existing.collected + s.paidAmount) * 100) / 100;
      existing.tax = Math.round((existing.tax + s.taxTotal) * 100) / 100;
      existing.outstanding = Math.round((existing.outstanding + s.balanceDue) * 100) / 100;
      map.set(monthKey, existing);
    }
    return [...map.values()].sort((a, b) => a.monthKey.localeCompare(b.monthKey));
  }, [sales]);

  const orderStageData = useMemo(() => {
    const keys = ['received', 'in_progress', 'awaiting_approval', 'ready', 'completed'];
    return keys.map((k) => ({
      stage: ORDER_STAGE_LABELS[k],
      count: serviceOrders.filter((o) => o.status === k).length,
    }));
  }, [serviceOrders]);

  const inquiryStageData = useMemo(() => {
    const keys = ['new', 'contacted', 'quoted', 'won', 'lost'];
    return keys.map((k) => ({
      stage: INQUIRY_STAGE_LABELS[k],
      value: Math.round(
        inquiries
          .filter((i) => i.stage === k)
          .reduce((sum, i) => sum + i.estimatedValue, 0)
      ),
    }));
  }, [inquiries]);

  const cashFlowPie = useMemo(() => {
    const inflow = daybook
      .filter((d) => d.direction === 'inflow')
      .reduce((sum, d) => sum + d.amount, 0);
    const outflow = daybook
      .filter((d) => d.direction === 'outflow')
      .reduce((sum, d) => sum + d.amount, 0);
    return [
      { name: 'Inflows', value: Math.round(inflow * 100) / 100, color: 'var(--status-success-solid)' },
      { name: 'Outflows', value: Math.round(outflow * 100) / 100, color: 'var(--status-danger-solid)' },
    ];
  }, [daybook]);

  const buildRows = () =>
    monthlyRegister.map((row) => ({
      Month: row.label,
      Invoices: row.invoices,
      Billed: row.billed,
      Collected: row.collected,
      [prefs.tax.label]: row.tax,
      Outstanding: row.outstanding,
    }));

  const handleExportCsv = () => {
    exportRowsToCsv('monthly-summary-register.csv', buildRows());
    notify.success('CSV downloaded', 'Monthly summary register exported.');
  };

  const handleExportXlsx = async () => {
    setExporting(true);
    try {
      await exportRowsToXlsx('monthly-summary-register.xlsx', 'Monthly Summary', buildRows());
      notify.success('Excel file downloaded', 'Monthly summary register exported.');
    } finally {
      setExporting(false);
    }
  };

  if (prefs.role === 'staff') {
    return (
      <Card className="mx-auto max-w-xl p-8 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-warning-bg text-warning-solid">
          <Lock className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <Badge tone="warning">Role-Based Preview</Badge>
          <h2 className="text-xl font-bold text-heading">Analytics Restricted for Staff Role</h2>
          <p className="text-sm text-muted leading-relaxed">
            This demo simulates role-based access control. Switch back to Admin or Manager to view revenue analytics and the monthly register.
          </p>
        </div>
        <Button
          leftIcon={<ShieldCheck className="h-4 w-4" />}
          onClick={() => {
            updatePreferences({ role: 'admin' });
            notify.success('Switched to Admin', 'Full analytics dashboard unlocked.');
          }}
        >
          Switch to Admin Role
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Cumulative Revenue"
          value={metrics.billed}
          copyValue={metrics.billed.toFixed(2)}
          format={(v) => formatCurrency(v, prefs.currency)}
          subtitle={`${sales.length} invoices recorded`}
          tone="accent"
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <StatTile
          label="Collection Efficiency"
          value={metrics.rate}
          format={(v) => `${Math.round(v)}%`}
          subtitle={`${formatCurrency(metrics.collected, prefs.currency)} collected`}
          tone="success"
          icon={<Percent className="h-5 w-5" />}
        />
        <StatTile
          label="Open Lead Pipeline"
          value={metrics.openPipeline}
          copyValue={metrics.openPipeline.toFixed(2)}
          format={(v) => formatCurrency(v, prefs.currency)}
          subtitle="Active qualified inquiries"
          tone="info"
          icon={<Wallet className="h-5 w-5" />}
        />
        <StatTile
          label="Active Service Orders"
          value={metrics.activeOrders}
          subtitle="Across open workflow stages"
          tone="warning"
          icon={<ClipboardList className="h-5 w-5" />}
        />
      </div>

      {/* Primary Charts */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-heading">Revenue vs Collections</h2>
              <p className="text-xs text-muted">Monthly billed totals compared against settled receipts.</p>
            </div>
            <Badge tone="accent">{monthlyRegister.length} Months</Badge>
          </div>
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyRegister} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-500)" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="var(--accent-500)" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="colFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--status-success-solid)" stopOpacity={0.24} />
                    <stop offset="95%" stopColor="var(--status-success-solid)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v: number) => formatCompactCurrency(v, prefs.currency)}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value, prefs.currency)}
                  contentStyle={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-default)',
                    borderRadius: 12,
                    fontSize: 12,
                    color: 'var(--text-heading)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="billed"
                  name="Billed"
                  stroke="var(--accent-500)"
                  strokeWidth={2.5}
                  fill="url(#revFill)"
                  animationDuration={420}
                  animationBegin={0}
                />
                <Area
                  type="monotone"
                  dataKey="collected"
                  name="Collected"
                  stroke="var(--status-success-solid)"
                  strokeWidth={2}
                  fill="url(#colFill)"
                  animationDuration={420}
                  animationBegin={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-4 space-y-4 flex flex-col">
          <div>
            <h2 className="text-base font-bold text-heading">Cash Flow Mix</h2>
            <p className="text-xs text-muted">Daybook inflow vs outflow ratio.</p>
          </div>
          <div className="h-[220px] w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={cashFlowPie}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={4}
                  stroke="none"
                  animationDuration={420}
                  animationBegin={0}
                >
                  {cashFlowPie.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => formatCurrency(value, prefs.currency)}
                  contentStyle={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-default)',
                    borderRadius: 12,
                    fontSize: 12,
                    color: 'var(--text-heading)',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {cashFlowPie.map((seg) => (
              <div key={seg.name} className="rounded-xl border border-border-subtle bg-subtle px-3 py-2">
                <div className="flex items-center gap-1.5 text-muted">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
                  <span>{seg.name}</span>
                </div>
                <p className="mt-1 font-mono font-bold text-heading tabular-nums">
                  {formatCurrency(seg.value, prefs.currency, 0)}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Secondary Charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="space-y-4">
          <div>
            <h2 className="text-base font-bold text-heading">Service Orders by Stage</h2>
            <p className="text-xs text-muted">Current distribution across operational stages.</p>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={orderStageData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="stage"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-default)',
                    borderRadius: 12,
                    fontSize: 12,
                    color: 'var(--text-heading)',
                  }}
                />
                <Bar dataKey="count" name="Orders" fill="var(--accent-600)" radius={[8, 8, 0, 0]} animationDuration={420} animationBegin={0} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <h2 className="text-base font-bold text-heading">Lead Pipeline Value by Stage</h2>
            <p className="text-xs text-muted">Estimated revenue sitting in each inquiry stage.</p>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inquiryStageData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="stage"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v: number) => formatCompactCurrency(v, prefs.currency)}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={54}
                />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value, prefs.currency)}
                  contentStyle={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-default)',
                    borderRadius: 12,
                    fontSize: 12,
                    color: 'var(--text-heading)',
                  }}
                />
                <Bar dataKey="value" name="Est. Value" fill="var(--status-info-solid)" radius={[8, 8, 0, 0]} animationDuration={420} animationBegin={0} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Monthly Summary Register */}
      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border-subtle px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="h-5 w-5 text-accent-600 dark:text-accent-500" />
            <div>
              <h2 className="text-base font-bold text-heading">Monthly Summary Register</h2>
              <p className="text-xs text-muted">Aggregated totals ready for spreadsheet export.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={handleExportCsv}
            >
              CSV
            </Button>
            <Button
              size="sm"
              variant="outline"
              loading={exporting}
              leftIcon={<FileSpreadsheet className="h-3.5 w-3.5" />}
              onClick={() => void handleExportXlsx()}
            >
              XLSX
            </Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle bg-subtle text-[11px] font-semibold uppercase tracking-wider text-muted">
                <th className="px-5 py-3">Month</th>
                <th className="px-4 py-3 text-right">Invoices</th>
                <th className="px-4 py-3 text-right">Billed</th>
                <th className="px-4 py-3 text-right">Collected</th>
                <th className="px-4 py-3 text-right">{prefs.tax.label}</th>
                <th className="px-5 py-3 text-right">Outstanding</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {monthlyRegister.map((row) => (
                <tr key={row.monthKey} className="hover:bg-subtle/70 transition-colors">
                  <td className="px-5 py-3 font-semibold text-heading">{row.label}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-body">
                    {row.invoices}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs font-bold text-heading tabular-nums">
                    <CopyableValue value={row.billed.toFixed(2)} label={`${row.label} Billed`}>
                      {formatCurrency(row.billed, prefs.currency)}
                    </CopyableValue>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-success-text">
                    {formatCurrency(row.collected, prefs.currency)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-muted">
                    {formatCurrency(row.tax, prefs.currency)}
                  </td>
                  <td className="px-5 py-3 text-right font-mono text-xs tabular-nums text-heading">
                    {row.outstanding > 0 ? formatCurrency(row.outstanding, prefs.currency) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
