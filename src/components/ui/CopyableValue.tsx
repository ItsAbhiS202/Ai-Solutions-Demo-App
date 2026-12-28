import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useErpStore, notify } from '@/store';
import { cn } from '@/utils/cn';

export interface CopyableValueProps {
  value: string | number;
  label?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Click-to-copy micro-interaction activated in Accountant Mode.
 */
export function CopyableValue({ value, label, children, className }: CopyableValueProps) {
  const accountantMode = useErpStore((s) => s.preferences.accountantMode);
  const [copied, setCopied] = useState(false);

  if (!accountantMode) {
    return <span className={className}>{children}</span>;
  }

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const raw = String(value).trim();
    try {
      await navigator.clipboard.writeText(raw);
    } catch {
      const el = document.createElement('textarea');
      el.value = raw;
      el.style.position = 'fixed';
      el.style.left = '-9999px';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    notify.success('Copied to clipboard', label ? `${label}: ${raw}` : raw);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <button
      type="button"
      onClick={(e) => void handleCopy(e)}
      title={`Click to copy${label ? ` ${label}` : ''}`}
      className={cn(
        'group inline-flex items-center gap-1 rounded-md border border-dashed border-accent-500/60 bg-accent-50/70 px-1.5 py-0.5 text-left transition-colors hover:bg-accent-100',
        className
      )}
    >
      <span>{children}</span>
      {copied ? (
        <Check className="h-3 w-3 shrink-0 text-success-solid" />
      ) : (
        <Copy className="h-3 w-3 shrink-0 text-accent-600 opacity-75 group-hover:opacity-100 dark:text-accent-500" />
      )}
    </button>
  );
}
