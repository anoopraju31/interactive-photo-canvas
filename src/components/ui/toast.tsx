import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ToastVariant } from '@/types/toast';

export type ToastProps = {
  message: string;
  variant: ToastVariant;
};

const containerClasses: Record<ToastVariant, string> = {
  success: 'bg-success',
  error: 'bg-danger',
  info: 'bg-sky',
};

const ENTER_DURATION_MS = 200;
const ENTER_OFFSET = -16;

/** A single toast pinned to the top of the screen. Fades and slides in (DESIGN.md §9). */
export function Toast({ message, variant }: ToastProps) {
  const insets = useSafeAreaInsets();
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: ENTER_DURATION_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [progress]);

  useEffect(() => {
    // Android uses the live region below; iOS needs an explicit announcement.
    if (Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibility(message);
    }
  }, [message]);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        top: insets.top + 8,
        opacity: progress,
        transform: [
          {
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [ENTER_OFFSET, 0],
            }),
          },
        ],
      }}
      className="absolute left-4 right-4 items-center"
    >
      <Animated.Text
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        className={`rounded-full px-5 py-3 text-center font-bold text-label text-ink-950 ${containerClasses[variant]}`}
      >
        {message}
      </Animated.Text>
    </Animated.View>
  );
}
