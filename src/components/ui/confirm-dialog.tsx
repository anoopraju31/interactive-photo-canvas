import { Modal, Pressable, Text, View } from 'react-native';

import { Button } from './button';

export type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** Use `danger` for destructive actions such as Discard or Clear. */
  confirmVariant?: 'primary' | 'danger';
  onConfirm: () => void;
  /** Also called for a backdrop tap and the Android back button. */
  onCancel: () => void;
};

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  confirmVariant = 'primary',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View className="flex-1 items-center justify-center px-6">
        <Pressable
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel={cancelLabel}
          className="absolute inset-0 bg-ink-950/70"
          testID="confirm-dialog-backdrop"
        />
        <View
          accessibilityViewIsModal
          className="w-full max-w-sm gap-4 rounded-lg border-2 border-ink-700 bg-ink-900 p-6"
        >
          <Text accessibilityRole="header" className="font-title text-title text-white">
            {title}
          </Text>
          {message ? <Text className="font-body text-body text-ink-200">{message}</Text> : null}
          <View className="flex-row justify-end gap-3 pt-2">
            <Button label={cancelLabel} variant="secondary" onPress={onCancel} />
            <Button label={confirmLabel} variant={confirmVariant} onPress={onConfirm} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
