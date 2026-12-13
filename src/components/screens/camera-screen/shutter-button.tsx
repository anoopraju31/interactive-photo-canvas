import { ActivityIndicator, Pressable, View } from 'react-native';

import { palette } from '@/constants/palette';

export type ShutterButtonProps = {
  onPress: () => void;
  disabled?: boolean;
  /** Shows a spinner while the photo is being taken and processed. */
  busy?: boolean;
};

/** Round shutter: white fill inside a grape ring (DESIGN.md §6.2). */
export function ShutterButton({ onPress, disabled = false, busy = false }: ShutterButtonProps) {
  const inactive = disabled || busy;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel="Take photo"
      accessibilityState={{ disabled: inactive, busy }}
      className="h-20 w-20 items-center justify-center rounded-full border-4 border-grape active:scale-[0.97]"
      testID="shutter-button"
    >
      <View
        className={`h-16 w-16 items-center justify-center rounded-full ${inactive ? 'bg-ink-400' : 'bg-white'}`}
      >
        {busy ? <ActivityIndicator color={palette.ink[950]} /> : null}
      </View>
    </Pressable>
  );
}
