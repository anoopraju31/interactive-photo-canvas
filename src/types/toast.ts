export type ToastVariant = 'success' | 'error' | 'info';

export type ToastMessage = {
  id: string;
  message: string;
  variant: ToastVariant;
};
