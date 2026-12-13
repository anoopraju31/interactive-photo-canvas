import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import { Pressable } from 'react-native';

import { palette } from '@/constants/palette';

export type IconName = ComponentProps<typeof Feather>['name'];

export type IconButtonVariant = 'default' | 'primary' | 'danger';

export type IconButtonProps = {
  icon: IconName;
  /** Required: icon-only buttons need a screen reader label (DESIGN.md §10). */
  accessibilityLabel: string;
  onPress: () => void;
  variant?: IconButtonVariant;
  /** Active tool state: lime icon on a raised pill, so colour is not the only signal. */
  active?: boolean;
  disabled?: boolean;
  /** Icon size in points. The touch target stays at least 44 × 44. */
  iconSize?: number;
  testID?: string;
};

const containerClasses: Record<IconButtonVariant, string> = {
  default: '',
  primary: 'bg-grape',
  danger: 'bg-danger',
};

function iconColor(variant: IconButtonVariant, active: boolean, disabled: boolean): string {
  if (disabled) return palette.ink[400];
  if (variant === 'primary') return palette.white;
  if (variant === 'danger') return palette.ink[950];
  return active ? palette.lime : palette.white;
}

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  variant = 'default',
  active = false,
  disabled = false,
  iconSize = 22,
  testID,
}: IconButtonProps) {
  const container = [
    'h-11 w-11 items-center justify-center rounded-full active:scale-[0.97]',
    active && variant === 'default' ? 'bg-ink-800' : containerClasses[variant],
  ].join(' ');

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, selected: active }}
      hitSlop={4}
      className={container}
      testID={testID}
    >
      <Feather name={icon} size={iconSize} color={iconColor(variant, active, disabled)} />
    </Pressable>
  );
}
