import { useEffect } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { GatewayHome } from '@/components/modules/gateway/GatewayHome';
import { ModulePlaceholder } from '@/components/modules/shared/ModulePlaceholder';
import { useErpStore } from '@/store';

export default function App() {
  const hydrate = useErpStore((s) => s.hydrate);
  const activeTab = useErpStore((s) => s.activeTab);
  const salesCount = useErpStore((s) => s.sales.length);
  const ordersCount = useErpStore((s) => s.serviceOrders.length);
  const productsCount = useErpStore((s) => s.products.length);
  const accountsCount = useErpStore((s) => s.accounts.length);
  const inquiriesCount = useErpStore((s) => s.inquiries.length);
  const daybookCount = useErpStore((s) => s.daybook.length);
  const logsCount = useErpStore((s) => s.activityLogs.length);
  const binCount = useErpStore((s) => s.recycleBin.length);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <AppShell>
      {({ openSearch, openQuickAdd }) => {
        switch (activeTab) {
          case 'gateway':
            return (
              <GatewayHome
                onOpenSearch={openSearch}
                onOpenQuickAdd={openQuickAdd}
              />
            );
          case 'daybook':
            return (
              <ModulePlaceholder
                tab="daybook"
                phaseLabel="Phase 3"
                recordCount={daybookCount}
                unitLabel="journal entries"
                onOpenQuickAdd={openQuickAdd}
              />
            );
          case 'sales':
            return (
              <ModulePlaceholder
                tab="sales"
                phaseLabel="Phase 3"
                recordCount={salesCount}
                unitLabel="invoices"
                onOpenQuickAdd={openQuickAdd}
              />
            );
          case 'orders':
            return (
              <ModulePlaceholder
                tab="orders"
                phaseLabel="Phase 3"
                recordCount={ordersCount}
                unitLabel="service orders"
                onOpenQuickAdd={openQuickAdd}
              />
            );
          case 'inventory':
            return (
              <ModulePlaceholder
                tab="inventory"
                phaseLabel="Phase 4"
                recordCount={productsCount}
                unitLabel="catalog SKUs"
                onOpenQuickAdd={openQuickAdd}
              />
            );
          case 'accounts':
            return (
              <ModulePlaceholder
                tab="accounts"
                phaseLabel="Phase 4"
                recordCount={accountsCount}
                unitLabel="accounts"
                onOpenQuickAdd={openQuickAdd}
              />
            );
          case 'inquiries':
            return (
              <ModulePlaceholder
                tab="inquiries"
                phaseLabel="Phase 4"
                recordCount={inquiriesCount}
                unitLabel="leads"
                onOpenQuickAdd={openQuickAdd}
              />
            );
          case 'dashboard':
            return (
              <ModulePlaceholder
                tab="dashboard"
                phaseLabel="Phase 5"
                recordCount={logsCount}
                unitLabel="tracked events"
                onOpenQuickAdd={openQuickAdd}
              />
            );
          case 'settings':
            return (
              <ModulePlaceholder
                tab="settings"
                phaseLabel="Phase 5"
                recordCount={binCount}
                unitLabel="items in Recycle Bin"
                onOpenQuickAdd={openQuickAdd}
              />
            );
          default:
            return (
              <GatewayHome
                onOpenSearch={openSearch}
                onOpenQuickAdd={openQuickAdd}
              />
            );
        }
      }}
    </AppShell>
  );
}
