import { create } from 'zustand';

import type { ToastMessage, ToastVariant } from '@/types/toast';
import { createId } from '@/utils/id';

export type ToastStore = {
  /** The toast on screen. A new toast replaces the current one. */
  toast: ToastMessage | null;
  show: (message: string, variant?: ToastVariant) => string;
  /** Hides the toast with this id. Ignored if a newer toast has replaced it. */
  hide: (id: string) => void;
};

export const useToastStore = create<ToastStore>()((set) => ({
  toast: null,
  show: (message, variant = 'info') => {
    const id = createId();
    set({ toast: { id, message, variant } });
    return id;
  },
  hide: (id) => set((state) => (state.toast?.id === id ? { toast: null } : state)),
}));
