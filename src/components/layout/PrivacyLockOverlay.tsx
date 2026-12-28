import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, Unlock } from 'lucide-react';
import { Button } from '@/components/ui';
import { useErpStore, notify } from '@/store';

export function PrivacyLockOverlay() {
  const locked = useErpStore((s) => s.preferences.privacyLocked);
  const expectedPin = useErpStore((s) => s.preferences.privacyPin);
  const businessName = useErpStore((s) => s.preferences.businessProfile.name);
  const updatePreferences = useErpStore((s) => s.updatePreferences);

  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === (expectedPin || '1234')) {
      setPin('');
      setError('');
      updatePreferences({ privacyLocked: false });
      notify.success('Workspace unlocked');
    } else {
      setError(`Incorrect PIN. Demo default is ${expectedPin || '1234'}.`);
    }
  };

  return (
    <AnimatePresence>
      {locked && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="no-print fixed inset-0 z-[var(--z-popover)] flex items-center justify-center bg-[var(--bg-base)]/82 p-4 backdrop-blur-xl"
        >
          <motion.form
            onSubmit={handleUnlock}
            initial={{ scale: 0.94, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className="w-full max-w-sm rounded-3xl border border-border-default bg-elevated p-7 text-center shadow-modal space-y-5"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-50 text-accent-600 dark:text-accent-500">
              <Lock className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-heading">Privacy Shield Active</h2>
              <p className="mt-1 text-xs text-muted">
                Enter your local demo PIN to reveal <span className="font-semibold text-heading">{businessName}</span>.
              </p>
            </div>
            <div className="space-y-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={8}
                autoFocus
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError('');
                }}
                placeholder="Enter PIN (default 1234)"
                className="h-11 w-full rounded-xl border border-border-default bg-subtle px-4 text-center font-mono text-lg tracking-[0.3em] text-heading focus:border-accent-500 focus:outline-none focus:ring-3 focus:ring-[var(--accent-ring)]"
              />
              {error && <p className="text-xs text-danger-text">{error}</p>}
            </div>
            <Button type="submit" className="w-full" leftIcon={<Unlock className="h-4 w-4" />}>
              Unlock Workspace
            </Button>
            <p className="text-[11px] text-muted">
              Client-side convenience lock only — editable anytime in Settings.
            </p>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
