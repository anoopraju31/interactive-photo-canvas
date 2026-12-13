import Feather from '@expo/vector-icons/Feather';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import type { IconName } from '@/components/ui/icon-button';
import { palette } from '@/constants/palette';
import type { CameraPermissionStatus } from '@/hooks/use-camera-permission';

export type PermissionGateProps = {
  status: CameraPermissionStatus;
  onRequest: () => void;
  onOpenSettings: () => void;
  icon: IconName;
  title: string;
  /** Why the app needs access. */
  message: string;
  /** Shown instead of `message` when access can only be turned on in Settings. */
  blockedMessage: string;
  /** Label for the button that shows the system prompt, e.g. "Allow camera". */
  requestLabel: string;
  /** Rendered once access is granted. */
  children: ReactNode;
};

/**
 * Shows `children` only when a permission is granted; otherwise explains why it is needed and
 * offers the system prompt or Settings (FR-1, FR-2, DESIGN.md §6.1).
 */
export function PermissionGate({
  status,
  onRequest,
  onOpenSettings,
  icon,
  title,
  message,
  blockedMessage,
  requestLabel,
  children,
}: PermissionGateProps) {
  if (status === 'granted') {
    return <>{children}</>;
  }

  if (status === 'loading') {
    // Same background as the app, so there is no flash while the status loads.
    return <View className="flex-1 bg-ink-950" testID="permission-gate-loading" />;
  }

  const blocked = status === 'blocked';

  return (
    <SafeAreaView className="flex-1 bg-ink-950">
      <View className="flex-1 items-center justify-center gap-4 px-8">
        <View className="mb-2 h-20 w-20 items-center justify-center rounded-full bg-ink-800">
          <Feather name={icon} size={36} color={palette.lime} />
        </View>
        <Text accessibilityRole="header" className="text-center font-title text-title text-white">
          {title}
        </Text>
        <Text className="text-center font-body text-body text-ink-200">
          {blocked ? blockedMessage : message}
        </Text>
        <View className="mt-4 gap-3 self-stretch">
          {blocked ? (
            <Button label="Open settings" onPress={onOpenSettings} fullWidth />
          ) : (
            <Button label={requestLabel} onPress={onRequest} fullWidth />
          )}
          {status === 'denied' ? (
            <Button label="Open settings" variant="secondary" onPress={onOpenSettings} fullWidth />
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}
