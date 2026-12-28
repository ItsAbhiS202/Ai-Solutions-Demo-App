import { motion, AnimatePresence } from 'framer-motion';
import {
  Calculator,
  Keyboard,
  Lock,
  Menu,
  Moon,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
} from 'lucide-react';
import { NAV_BY_ID } from '@/config/navigation';
import { useErpStore, notify } from '@/store';
import { resolveIsDark } from '@/tokens/theme';
import { cn } from '@/utils/cn';

export interface TopbarProps {
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
  onOpenQuickAdd: () => void;
  onOpenShortcuts: () => void;
  onResetDemo: () => void;
  resetting: boolean;
}

export function Topbar({
  onOpenMobileMenu,
  onOpenSearch,
  onOpenQuickAdd,
  onOpenShortcuts,
  onResetDemo,
  resetting,
}: TopbarProps) {
  const activeTab = useErpStore((s) => s.activeTab);
  const prefs = useErpStore((s) => s.preferences);
  const updatePreferences = useErpStore((s) => s.updatePreferences);

  const currentNav = NAV_BY_ID.get(activeTab);
  const isDark = resolveIsDark(prefs.themeMode);

  const handleToggleTheme = () => {
    const next = isDark ? 'light' : 'dark';
    updatePreferences({ themeMode: next });
  };

  const handleToggleAccountant = () => {
    const next = !prefs.accountantMode;
    updatePreferences({ accountantMode: next });
    notify.info(
      next ? 'Accountant Mode active' : 'Accountant Mode off',
      next ? 'Click any highlighted number to copy it.' : 'Figures returned to standard view.'
    );
  };

  return (
    <header className="no-print sticky top-0 z-[var(--z-sticky)] border-b border-border-default bg-[var(--bg-glass)] backdrop-blur-md">
      <div className="flex h-[68px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Trigger + Breadcrumb Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-default bg-elevated text-heading hover:bg-sunken lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-base font-bold text-heading sm:text-lg">
                {currentNav?.label ?? 'Workspace'}
              </h1>
              <span className="hidden rounded-full border border-accent-200 bg-accent-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent-700 dark:text-accent-500 sm:inline-flex">
                Local Demo
              </span>
            </div>
            <p className="hidden truncate text-xs text-muted md:block">
              {currentNav?.description}
            </p>
          </div>
        </div>

        {/* Right: Search Pill + Power Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Command Search Trigger */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="group flex h-10 items-center gap-2.5 rounded-xl border border-border-default bg-elevated px-3 text-sm text-muted transition-all hover:border-border-strong hover:text-heading sm:w-52 lg:w-64"
            aria-label="Open command search"
          >
            <Search className="h-4 w-4 shrink-0 text-muted group-hover:text-accent-600 dark:group-hover:text-accent-500" />
            <span className="hidden flex-1 truncate text-left text-xs sm:inline">
              Search anything...
            </span>
            <kbd className="hidden rounded-md border border-border-default bg-sunken px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted sm:inline">
              Ctrl K
            </kbd>
          </button>

          {/* Offline Smart Quick-Add */}
          <button
            type="button"
            onClick={onOpenQuickAdd}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-accent-600 px-3 text-xs font-semibold text-accent-contrast shadow-sm transition-all hover:bg-accent-700 active:scale-[0.98] sm:px-3.5"
            aria-label="Open Smart Quick-Add"
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span className="hidden md:inline">Quick Add</span>
          </button>

          {/* Accountant Mode Toggle */}
          <button
            type="button"
            onClick={handleToggleAccountant}
            title="Accountant Mode — click any value to copy (Alt+A)"
            aria-label="Toggle Accountant Mode"
            className={cn(
              'hidden h-10 w-10 items-center justify-center rounded-xl border transition-colors sm:inline-flex',
              prefs.accountantMode
                ? 'border-accent-500 bg-accent-50 text-accent-700 dark:text-accent-500'
                : 'border-border-default bg-elevated text-body hover:bg-sunken hover:text-heading'
            )}
          >
            <Calculator className="h-4 w-4" />
          </button>

          {/* Privacy Lock Toggle */}
          <button
            type="button"
            onClick={() => updatePreferences({ privacyLocked: true })}
            title="Privacy Lock — blur workspace (Alt+L)"
            aria-label="Lock workspace preview"
            className="hidden h-10 w-10 items-center justify-center rounded-xl border border-border-default bg-elevated text-body transition-colors hover:bg-sunken hover:text-heading md:inline-flex"
          >
            <Lock className="h-4 w-4" />
          </button>

          {/* Keyboard Shortcuts */}
          <button
            type="button"
            onClick={onOpenShortcuts}
            title="Keyboard shortcuts (?)"
            aria-label="Open keyboard shortcuts"
            className="hidden h-10 w-10 items-center justify-center rounded-xl border border-border-default bg-elevated text-body transition-colors hover:bg-sunken hover:text-heading xl:inline-flex"
          >
            <Keyboard className="h-4 w-4" />
          </button>

          {/* Reset Demo */}
          <button
            type="button"
            onClick={onResetDemo}
            disabled={resetting}
            title="Reset browser demo data"
            aria-label="Reset demo data"
            className="hidden h-10 w-10 items-center justify-center rounded-xl border border-border-default bg-elevated text-body transition-colors hover:bg-sunken hover:text-heading sm:inline-flex disabled:opacity-50"
          >
            <RefreshCw className={cn('h-4 w-4', resetting && 'animate-spin')} />
          </button>

          {/* Animated Theme Toggle */}
          <button
            type="button"
            onClick={handleToggleTheme}
            title={isDark ? 'Switch to Light Mode (Alt+T)' : 'Switch to Dark Mode (Alt+T)'}
            aria-label="Toggle Light or Dark theme"
            className="relative inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-border-default bg-elevated text-heading transition-colors hover:bg-sunken"
          >
            <AnimatePresence mode="wait" initial={false}>
              {isDark ? (
                <motion.span
                  key="sun"
                  initial={{ rotate: -60, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 60, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                  className="inline-flex"
                >
                  <Sun className="h-4 w-4 text-warning-solid" />
                </motion.span>
              ) : (
                <motion.span
                  key="moon"
                  initial={{ rotate: 60, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: -60, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                  className="inline-flex"
                >
                  <Moon className="h-4 w-4" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>
    </header>
  );
}
