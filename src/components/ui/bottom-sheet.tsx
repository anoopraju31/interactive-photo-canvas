import type { ReactNode } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import Animated, { Easing, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type BottomSheetProps = {
  visible: boolean;
  title: string;
  /** Called for a backdrop tap and the Android back button. */
  onClose: () => void;
  children: ReactNode;
};

/** ~250 ms ease-out slide up (DESIGN.md §9). */
const ENTERING = SlideInDown.duration(250).easing(Easing.out(Easing.cubic));

/**
 * Modal sheet from the bottom edge (DESIGN.md §6.4): ink-900, large top radius, dimmed backdrop.
 * The backdrop fades in while the sheet slides up; both fade out on close.
 */
export function BottomSheet({ visible, title, onClose, children }: BottomSheetProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end">
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close"
          className="absolute inset-0 bg-ink-950/70"
          testID="bottom-sheet-backdrop"
        />
        <Animated.View
          entering={ENTERING}
          accessibilityViewIsModal
          style={{ paddingBottom: Math.max(insets.bottom, 16) }}
          className="rounded-t-lg bg-ink-900 px-4 pt-2"
        >
          <View className="mb-3 h-1 w-10 self-center rounded-full bg-ink-700" />
          <Text accessibilityRole="header" className="mb-3 font-title text-title text-white">
            {title}
          </Text>
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}
