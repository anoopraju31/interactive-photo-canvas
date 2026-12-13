import { useToastStore } from '@/store/toast';

/** Shows short feedback messages (DESIGN.md §6.5). Each call replaces the current toast. */
export function useToast() {
  const show = useToastStore((s) => s.show);

  return {
    show,
    success: (message: string) => show(message, 'success'),
    error: (message: string) => show(message, 'error'),
  };
}
