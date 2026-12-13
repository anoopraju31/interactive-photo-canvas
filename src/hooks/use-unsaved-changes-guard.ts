import { usePreventRemove } from 'expo-router';
import { useCallback, useState } from 'react';

/**
 * Asks before leaving the editor with unsaved edits (FR-13): Android back, iOS swipe, header back.
 * While `hasEdits`, leaving is blocked and `isAsking` turns on; `confirm` continues the blocked
 * navigation, `cancel` stays.
 *
 * The app's own exits (export, discard) call `allowLeave()` just before navigating, so they are
 * not asked twice.
 */
export function useUnsavedChangesGuard(hasEdits: boolean) {
  const [allowed, setAllowed] = useState(false);
  const [blocked, setBlocked] = useState<(() => void) | null>(null);

  const disablePrevention = usePreventRemove(hasEdits && !allowed, ({ repeat }) => {
    // Function state must be wrapped, or React would call it as an updater.
    setBlocked(() => repeat);
  });

  const allowLeave = useCallback(() => {
    setAllowed(true);
    disablePrevention();
  }, [disablePrevention]);

  const confirm = useCallback(() => {
    const repeat = blocked;
    setBlocked(null);
    allowLeave();
    repeat?.();
  }, [blocked, allowLeave]);

  const cancel = useCallback(() => setBlocked(null), []);

  return { isAsking: blocked !== null, confirm, cancel, allowLeave };
}
