import { Link } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PermissionGate } from '@/components/shared/permission-gate';
import { useCameraPermission } from '@/hooks/use-camera-permission';

export function CameraScreen() {
  const { status, request, openSettings } = useCameraPermission();

  return (
    <PermissionGate
      status={status}
      onRequest={request}
      onOpenSettings={openSettings}
      icon="camera"
      title="Camera access needed"
      message="We use the camera to take your photo."
      blockedMessage="Camera access is turned off. Turn it on in Settings to take a photo."
      requestLabel="Allow camera"
    >
      {/* Placeholder. The live preview and shutter arrive in Step 17. */}
      <SafeAreaView className="flex-1 bg-ink-950">
        <View className="flex-1 items-center justify-center gap-4 px-6">
          <Text className="font-display text-display text-white">Camera</Text>
          <Link href="/editor" className="font-bold text-label text-lime">
            Open editor
          </Link>
        </View>
      </SafeAreaView>
    </PermissionGate>
  );
}
