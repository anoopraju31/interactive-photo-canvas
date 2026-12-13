import { useEffect } from 'react';

import { Toast } from '@/components/ui/toast';
import { useToastStore } from '@/store/toast';

/** How long a toast stays on screen (DESIGN.md §9). */
export const TOAST_DURATION_MS = 2500;

/** Renders the current toast from the toast store and hides it after a delay. Mount once. */
export function ToastHost() {
  const toast = useToastStore((s) => s.toast);
  const hide = useToastStore((s) => s.hide);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => hide(toast.id), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast, hide]);

  if (!toast) return null;

  return <Toast key={toast.id} message={toast.message} variant={toast.variant} />;
}
