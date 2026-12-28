export type ThemeMode = 'light' | 'dark' | 'system';
export type AccentPalette = 'indigo' | 'teal' | 'emerald' | 'violet';

export interface AccentOption {
  id: AccentPalette;
  label: string;
  description: string;
  swatchLight: string;
  swatchDark: string;
}

export const ACCENT_OPTIONS: readonly AccentOption[] = [
  {
    id: 'indigo',
    label: 'Electric Indigo',
    description: 'Crisp modern workspace blue-indigo',
    swatchLight: '#4f46e5',
    swatchDark: '#818cf8',
  },
  {
    id: 'teal',
    label: 'Ocean Teal',
    description: 'Calm operational clarity',
    swatchLight: '#0d9488',
    swatchDark: '#2dd4bf',
  },
  {
    id: 'emerald',
    label: 'Signal Emerald',
    description: 'Focused finance and growth tone',
    swatchLight: '#059669',
    swatchDark: '#34d399',
  },
  {
    id: 'violet',
    label: 'Royal Violet',
    description: 'Elevated executive presentation',
    swatchLight: '#7c3aed',
    swatchDark: '#a78bfa',
  },
] as const;

export const THEME_MODES: readonly { id: ThemeMode; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'System' },
] as const;

export function resolveIsDark(mode: ThemeMode): boolean {
  if (mode === 'dark') return true;
  if (mode === 'light') return false;
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function applyThemeToDocument(mode: ThemeMode, accent: AccentPalette): boolean {
  if (typeof document === 'undefined') return false;
  const isDark = resolveIsDark(mode);
  const root = document.documentElement;
  root.classList.toggle('dark', isDark);
  root.setAttribute('data-accent', accent);
  root.style.colorScheme = isDark ? 'dark' : 'light';
  return isDark;
}

/**
 * Single source of truth mirroring the CSS custom property names in src/index.css.
 */
export const TOKEN_KEYS = {
  surfaces: [
    '--bg-base',
    '--bg-elevated',
    '--bg-sunken',
    '--bg-subtle',
    '--bg-glass',
    '--bg-overlay',
  ],
  text: ['--text-heading', '--text-body', '--text-muted', '--text-inverse'],
  borders: ['--border-default', '--border-subtle', '--border-strong'],
  accent: [
    '--accent-50',
    '--accent-100',
    '--accent-200',
    '--accent-500',
    '--accent-600',
    '--accent-700',
    '--accent-ring',
    '--accent-contrast',
  ],
  status: [
    '--status-success-bg',
    '--status-success-text',
    '--status-success-border',
    '--status-success-solid',
    '--status-warning-bg',
    '--status-warning-text',
    '--status-warning-border',
    '--status-warning-solid',
    '--status-danger-bg',
    '--status-danger-text',
    '--status-danger-border',
    '--status-danger-solid',
    '--status-info-bg',
    '--status-info-text',
    '--status-info-border',
    '--status-info-solid',
  ],
} as const;
