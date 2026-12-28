import { useEffect, useRef } from 'react';
import { NAV_ITEMS } from '@/config/navigation';
import type { ErpTab } from '@/types/erp';

export interface ShortcutHandlers {
  onOpenSearch: () => void;
  onOpenQuickAdd: () => void;
  onOpenShortcuts: () => void;
  onToggleTheme: () => void;
  onToggleAccountant: () => void;
  onTogglePrivacy: () => void;
  onNavigate: (tab: ErpTab) => void;
}

export interface ShortcutGroup {
  title: string;
  items: { keys: string[]; label: string }[];
}

export const SHORTCUT_GROUPS: readonly ShortcutGroup[] = [
  {
    title: 'Power Tools',
    items: [
      { keys: ['Ctrl', 'K'], label: 'Open global command search' },
      { keys: ['Ctrl', 'J'], label: 'Open offline Smart Quick-Add' },
      { keys: ['?'], label: 'Show keyboard shortcuts guide' },
    ],
  },
  {
    title: 'Workspace Modes',
    items: [
      { keys: ['Alt', 'T'], label: 'Toggle Light / Dark theme' },
      { keys: ['Alt', 'A'], label: 'Toggle Accountant click-to-copy mode' },
      { keys: ['Alt', 'L'], label: 'Toggle Privacy Lock blur shield' },
    ],
  },
  {
    title: 'Module Navigation',
    items: NAV_ITEMS.map((item) => ({
      keys: ['Alt', item.shortcutDigit],
      label: `Open ${item.label}`,
    })),
  },
] as const;

function isTypingElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers): void {
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const h = handlersRef.current;
      const key = e.key.toLowerCase();

      if ((e.ctrlKey || e.metaKey) && key === 'k') {
        e.preventDefault();
        h.onOpenSearch();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && key === 'j') {
        e.preventDefault();
        h.onOpenQuickAdd();
        return;
      }

      if (isTypingElement(e.target)) return;

      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        h.onOpenShortcuts();
        return;
      }

      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        if (key === 't') {
          e.preventDefault();
          h.onToggleTheme();
          return;
        }
        if (key === 'a') {
          e.preventDefault();
          h.onToggleAccountant();
          return;
        }
        if (key === 'l') {
          e.preventDefault();
          h.onTogglePrivacy();
          return;
        }
        const matched = NAV_ITEMS.find((item) => item.shortcutDigit === e.key);
        if (matched) {
          e.preventDefault();
          h.onNavigate(matched.id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
