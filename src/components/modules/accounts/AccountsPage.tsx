import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Download,
  Pencil,
  Plus,
  Scale,
  Trash2,
  Users,
} from 'lucide-react';
import { ConfirmDialog, FilterToolbar, StatTile } from '@/components/patterns';
import { Badge, Button, Card, CopyableValue, EmptyState } from '@/components/ui';
import { AccountEditorModal } from './AccountEditorModal';
import { AccountLedgerDrawer } from './AccountLedgerDrawer';
import { exportRowsToCsv } from '@/services/exportService';
import { useErpStore, notify } from '@/store';
import type { Account, AccountType } from '@/types/erp';
import { formatCurrency } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export function AccountsPage() {
  const accounts = useErpStore((s) => s.accounts);
  const currency = useErpStore((s) => s.preferences.currency);
  const upsertAccount = useErpStore((s) => s.upsertAccount);
  const deleteAccount = useErpStore((s) => s.deleteAccount);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | AccountType>('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);
  const [ledgerAccount, setLedgerAccount] = useState<Account | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Account | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts.filter((a) => {
      if (typeFilter !== 'all' && a.type !== typeFilter) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.company.toLowerCase().includes(q) ||
        a.phone.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q)
      );
    });
  }, [accounts, search, typeFilter]);

  const metrics = useMemo(() => {
    let receivable = 0;
    let payable = 0;
    for (const a of accounts) {
      if (a.balance > 0) receivable += a.balance;
      else payable += Math.abs(a.balance);
    }
    return { receivable, payable, net: receivable - payable };
  }, [accounts]);

  const handleExport = () => {
    exportRowsToCsv(
      'accounts-directory.csv',
      filtered.map((a) => ({
        Name: a.name,
        Type: a.type,
        Company: a.company,
        Phone: a.phone,
        Email: a.email,
        Balance: a.balance,
      }))
    );
    notify.success('CSV downloaded', `${filtered.length} accounts exported.`);
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Total Accounts"
          value={accounts.length}
          subtitle="Customers & vendors"
          tone="accent"
          icon={<Users className="h-5 w-5" />}
        />
        <StatTile
          label="Receivables"
          value={metrics.receivable}
          copyValue={metrics.receivable.toFixed(2)}
          format={(v) => formatCurrency(v, currency)}
          subtitle="Owed by customers"
          tone="warning"
          icon={<ArrowDownLeft className="h-5 w-5" />}
        />
        <StatTile
          label="Payables"
          value={metrics.payable}
          copyValue={metrics.payable.toFixed(2)}
          format={(v) => formatCurrency(v, currency)}
          subtitle="Owed to vendors"
          tone="info"
          icon={<ArrowUpRight className="h-5 w-5" />}
        />
        <StatTile
          label="Net Position"
          value={metrics.net}
          copyValue={metrics.net.toFixed(2)}
          format={(v) => formatCurrency(v, currency)}
          subtitle="Receivables minus payables"
          tone={metrics.net >= 0 ? 'success' : 'danger'}
          icon={<Scale className="h-5 w-5" />}
        />
      </div>

      <FilterToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search name, company, phone, email..."
        filters={
          <div className="inline-flex rounded-xl border border-border-default bg-subtle p-1">
            {(['all', 'customer', 'vendor', 'both'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={cn(
                  'rounded-lg px-2.5 py-1.5 text-xs font-semibold capitalize transition-colors',
                  typeFilter === t
                    ? 'bg-elevated text-heading shadow-sm'
                    : 'text-muted hover:text-heading'
                )}
              >
                {t}
              </button>
            ))}
          </div>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={handleExport}
            >
              CSV
            </Button>
            <Button
              size="sm"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => {
                setEditing(null);
                setEditorOpen(true);
              }}
            >
              Add Account
            </Button>
          </>
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No accounts found"
          description="Try clearing your filters or create a customer or vendor contact."
          action={
            <Button
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setEditing(null);
                setEditorOpen(true);
              }}
            >
              Add Account
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((acc) => {
            const balTone = acc.balance > 0 ? 'warning' : acc.balance < 0 ? 'info' : 'success';
            const balLabel = acc.balance > 0 ? 'Receivable' : acc.balance < 0 ? 'Payable' : 'Settled';
            return (
              <Card key={acc.id} className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-heading">{acc.name}</h3>
                      <p className="truncate text-xs text-muted">{acc.company}</p>
                    </div>
                    <Badge tone="neutral" className="capitalize shrink-0">
                      {acc.type}
                    </Badge>
                  </div>
                  <div className="text-xs text-body space-y-0.5">
                    <p>{acc.phone}</p>
                    {acc.email && <p className="truncate text-muted">{acc.email}</p>}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border-subtle pt-3">
                  <div>
                    <Badge tone={balTone} dot className="mb-1 text-[10px]">
                      {balLabel}
                    </Badge>
                    <p className="font-mono text-sm font-bold text-heading tabular-nums">
                      <CopyableValue value={acc.balance.toFixed(2)} label={acc.name}>
                        {formatCurrency(Math.abs(acc.balance), currency)}
                      </CopyableValue>
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={<BookOpen className="h-3.5 w-3.5" />}
                      onClick={() => setLedgerAccount(acc)}
                    >
                      Ledger
                    </Button>
                    <button
                      type="button"
                      aria-label="Edit account"
                      onClick={() => {
                        setEditing(acc);
                        setEditorOpen(true);
                      }}
                      className="rounded-lg p-1.5 text-muted hover:bg-sunken hover:text-heading"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete account"
                      onClick={() => setPendingDelete(acc)}
                      className="rounded-lg p-1.5 text-muted hover:bg-danger-bg hover:text-danger-text"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <AccountEditorModal
        open={editorOpen}
        onClose={() => {
          setEditorOpen(false);
          setEditing(null);
        }}
        initial={editing}
        onSave={async (acc) => {
          await upsertAccount(acc);
          notify.success(editing ? 'Account updated' : 'Account added', acc.name);
          setEditing(null);
        }}
      />

      <AccountLedgerDrawer account={ledgerAccount} onClose={() => setLedgerAccount(null)} />

      <ConfirmDialog
        open={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return;
          await deleteAccount(pendingDelete.id);
          notify.info('Moved to Recycle Bin', pendingDelete.name);
          setPendingDelete(null);
        }}
        title="Move account to Recycle Bin?"
        description={`${pendingDelete?.name ?? ''} will be removed from Accounts & Contacts. Restore anytime from Settings → Recycle Bin.`}
        confirmLabel="Move to Bin"
      />
    </div>
  );
}
