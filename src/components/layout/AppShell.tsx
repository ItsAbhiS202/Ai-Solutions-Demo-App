import { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { MobileNavDrawer } from './MobileNavDrawer';
import { GlobalSearchModal } from './GlobalSearchModal';
import { SmartQuickAddModal } from './SmartQuickAddModal';
import { PrivacyLockOverlay } from './PrivacyLockOverlay';
import { ShortcutsModal } from './ShortcutsModal';
import { ToastContainer } from '@/components/ui';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useErpStore, notify } from '@/store';
import { resolveIsDark } from '@/tokens/theme';

export interface AppShellProps {
  children: (helpers: {
    openSearch: () => void;
    openQuickAdd: () => void;
  }) => React.ReactNode;
}

const EASE_PRO = [0.22, 1, 0.36, 1] as const;

export function AppShell({ children }: AppShellProps) {
  const activeTab = useErpStore((s) => s.activeTab);
  const setActiveTab = useErpStore((s) => s.setActiveTab);
  const prefs = useErpStore((s) => s.preferences);
  const updatePreferences = useErpStore((s) => s.updatePreferences);
  const resetDemoData = useErpStore((s) => s.resetDemoData);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const openSearch = useCallback(() => setSearchOpen(true), []);
  const openQuickAdd = useCallback(() => setQuickAddOpen(true), []);

  const handleResetDemo = useCallback(async () => {
    setResetting(true);
    await resetDemoData();
    setResetting(false);
    notify.success('Demo data reset', 'Fresh niche-neutral sample records restored.');
  }, [resetDemoData]);

  useKeyboardShortcuts({
    onOpenSearch: openSearch,
    onOpenQuickAdd: openQuickAdd,
    onOpenShortcuts: () => setShortcutsOpen(true),
    onToggleTheme: () => {
      const next = resolveIsDark(prefs.themeMode) ? 'light' : 'dark';
      updatePreferences({ themeMode: next });
    },
    onToggleAccountant: () => {
      const next = !prefs.accountantMode;
      updatePreferences({ accountantMode: next });
      notify.info(
        next ? 'Accountant Mode active' : 'Accountant Mode off',
        next ? 'Click any highlighted value to copy.' : undefined
      );
    },
    onTogglePrivacy: () =>
      updatePreferences({ privacyLocked: !prefs.privacyLocked }),
    onNavigate: setActiveTab,
  });

  return (
    <div className="app-canvas-bg flex min-h-[100dvh] w-full">
      {/* Desktop Sticky Sidebar */}
      <div className="no-print hidden lg:block lg:sticky lg:top-0 lg:h-[100dvh] shrink-0">
        <Sidebar
          collapsed={prefs.sidebarCollapsed}
          onToggleCollapse={() =>
            updatePreferences({ sidebarCollapsed: !prefs.sidebarCollapsed })
          }
        />
      </div>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          onOpenSearch={openSearch}
          onOpenQuickAdd={openQuickAdd}
          onOpenShortcuts={() => setShortcutsOpen(true)}
          onResetDemo={() => void handleResetDemo()}
          resetting={resetting}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASE_PRO }}
            >
              {children({ openSearch, openQuickAdd })}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Overlays & Power Tools */}
      <MobileNavDrawer open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <SmartQuickAddModal open={quickAddOpen} onClose={() => setQuickAddOpen(false)} />
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <PrivacyLockOverlay />
      <ToastContainer />
    </div>
  );
}
