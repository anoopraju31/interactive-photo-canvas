import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

import { useEditorStore } from '@/store/editor';
import { selectHasEdits } from '@/store/editor/selectors';

/**
 * Discard flow (FR-12): confirm when there are edits, then go back to the camera. The camera
 * deletes the photo's temp file and resets the editor when it regains focus
 * (`useResetEditorOnFocus`), so the editor keeps its content while it animates out.
 *
 * `allowLeave` comes from `useUnsavedChangesGuard`, so leaving is not asked about twice.
 */
export function useDiscard(allowLeave: () => void) {
  const router = useRouter();
  const hasEdits = useEditorStore(selectHasEdits);
  const [isConfirming, setIsConfirming] = useState(false);

  const leave = useCallback(() => {
    allowLeave();
    router.dismissTo('/');
  }, [allowLeave, router]);

  /** Discard button: nothing to lose without edits, so leave straight away. */
  const requestDiscard = useCallback(() => {
    if (hasEdits) setIsConfirming(true);
    else leave();
  }, [hasEdits, leave]);

  const confirm = useCallback(() => {
    setIsConfirming(false);
    leave();
  }, [leave]);

  const cancel = useCallback(() => setIsConfirming(false), []);

  return { requestDiscard, isConfirming, confirm, cancel };
}
