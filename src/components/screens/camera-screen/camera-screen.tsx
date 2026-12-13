import { CameraView } from 'expo-camera';
import { useFocusEffect, useIsFocused } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PermissionGate } from '@/components/shared/permission-gate';
import { useCameraPermission } from '@/hooks/use-camera-permission';
import { useCapturePhoto } from '@/hooks/use-capture-photo';
import { useResetEditorOnFocus } from '@/hooks/use-reset-editor-on-focus';
import { useToast } from '@/hooks/use-toast';

import { ShutterButton } from './shutter-button';

export const CAMERA_ERROR_MESSAGE = "Couldn't start the camera. Close the app and try again.";

export function CameraScreen() {
  const { status, request, openSettings } = useCameraPermission();
  const cameraRef = useRef<CameraView>(null);
  const [isReady, setIsReady] = useState(false);
  const { capture, isCapturing } = useCapturePhoto(cameraRef);
  const toast = useToast();
  // Unmount the camera while the editor is on top: `active` only pauses it on iOS.
  const isFocused = useIsFocused();

  // The camera remounts on return, so wait for its new onCameraReady before enabling the shutter.
  useFocusEffect(useCallback(() => () => setIsReady(false), []));
  useResetEditorOnFocus();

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
      <View className="flex-1 bg-ink-950">
        {isFocused ? (
          <CameraView
            ref={cameraRef}
            facing="back"
            mode="picture"
            animateShutter
            onCameraReady={() => setIsReady(true)}
            onMountError={(event) => {
              console.warn('Camera failed to start', event.message);
              toast.error(CAMERA_ERROR_MESSAGE);
            }}
            style={{ flex: 1 }}
          />
        ) : null}
        <SafeAreaView
          edges={['bottom']}
          className="absolute bottom-0 left-0 right-0 items-center pb-8"
        >
          <ShutterButton onPress={capture} disabled={!isFocused || !isReady} busy={isCapturing} />
        </SafeAreaView>
      </View>
    </PermissionGate>
  );
}
