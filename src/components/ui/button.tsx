import { ActivityIndicator, Pressable, Text } from 'react-native';

import { palette } from '@/constants/palette';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  /** Shows a spinner in place of the label and blocks presses. */
  loading?: boolean;
  /** Stretch to the parent's width. */
  fullWidth?: boolean;
  accessibilityHint?: string;
  testID?: string;
};

const containerClasses: Record<ButtonVariant, string> = {
  primary: 'bg-grape',
  secondary: 'border-2 border-ink-700',
  ghost: '',
  danger: 'bg-danger',
};

const labelClasses: Record<ButtonVariant, string> = {
  primary: 'text-white',
  secondary: 'text-white',
  ghost: 'text-white',
  danger: 'text-ink-950',
};

const spinnerColors: Record<ButtonVariant, string> = {
  primary: palette.white,
  secondary: palette.white,
  ghost: palette.white,
  danger: palette.ink[950],
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  fullWidth = false,
  accessibilityHint,
  testID,
}: ButtonProps) {
  const inactive = disabled || loading;
  const filled = variant === 'primary' || variant === 'danger';

  const container = [
    'min-h-11 flex-row items-center justify-center rounded-full px-5 active:scale-[0.97]',
    inactive && filled ? 'bg-ink-800' : containerClasses[variant],
    fullWidth ? 'self-stretch' : 'self-start',
  ].join(' ');

  const text = ['font-bold text-label', disabled ? 'text-ink-400' : labelClasses[variant]].join(
    ' ',
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      className={container}
      testID={testID}
    >
      {loading ? (
        <ActivityIndicator color={spinnerColors[variant]} />
      ) : (
        <Text className={text}>{label}</Text>
      )}
    </Pressable>
  );
}
