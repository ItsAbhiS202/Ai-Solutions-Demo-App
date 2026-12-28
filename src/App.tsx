import { useEffect } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { GatewayHome } from '@/components/modules/gateway/GatewayHome';
import { DaybookPage } from '@/components/modules/daybook/DaybookPage';
import { SalesPage } from '@/components/modules/sales/SalesPage';
import { ServiceOrdersPage } from '@/components/modules/serviceOrders/ServiceOrdersPage';
import { InventoryPage } from '@/components/modules/inventory/InventoryPage';
import { AccountsPage } from '@/components/modules/accounts/AccountsPage';
import { InquiriesPage } from '@/components/modules/inquiries/InquiriesPage';
import { ModulePlaceholder } from '@/components/modules/shared/ModulePlaceholder';
import { useErpStore } from '@/store';

export default function App() {
  const hydrate = useErpStore((s) => s.hydrate);
  const activeTab = useErpStore((s) => s.activeTab);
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
            return <DaybookPage />;
          case 'sales':
            return <SalesPage />;
          case 'orders':
            return <ServiceOrdersPage />;
          case 'inventory':
            return <InventoryPage />;
          case 'accounts':
            return <AccountsPage />;
          case 'inquiries':
            return <InquiriesPage />;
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
