import type { CameraView } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useCallback, useState, type RefObject } from 'react';

import { useEditorStore } from '@/store/editor';

import { useServices } from './use-services';
import { useToast } from './use-toast';

export const CAPTURE_ERROR_MESSAGE = "Couldn't take the photo. Try again.";

/**
 * Capture flow (ARCHITECTURE.md §8): take a picture → normalize → start a new editor document
 * → open the editor. Temp files from the raw capture and any previous photo are deleted.
 */
export function useCapturePhoto(cameraRef: RefObject<CameraView | null>) {
  const { imageProcessor, fileStore } = useServices();
  const toast = useToast();
  const router = useRouter();
  const reset = useEditorStore((s) => s.reset);
  const setPhoto = useEditorStore((s) => s.setPhoto);
  const [isCapturing, setIsCapturing] = useState(false);

  const removeQuietly = useCallback(
    (uri: string) =>
      fileStore.remove(uri).catch((error: unknown) => {
        console.warn('Could not delete temp file', uri, error);
      }),
    [fileStore],
  );

  const capture = useCallback(async () => {
    const camera = cameraRef.current;
    if (!camera || isCapturing) return;

    setIsCapturing(true);
    try {
      // skipProcessing stays off so the camera returns correctly oriented pixels.
      const picture = await camera.takePictureAsync({ quality: 1, exif: false });
      const photo = await imageProcessor.normalize(picture.uri);
      void removeQuietly(picture.uri);

      // A retake replaces the previous photo, so its temp file is no longer needed.
      const previous = useEditorStore.getState().photo;
      if (previous) void removeQuietly(previous.uri);

      reset();
      setPhoto(photo);
      router.push('/editor');
    } catch (error) {
      console.warn('Capture failed', error);
      toast.error(CAPTURE_ERROR_MESSAGE);
    } finally {
      setIsCapturing(false);
    }
  }, [cameraRef, isCapturing, imageProcessor, removeQuietly, reset, setPhoto, router, toast]);

  return { capture, isCapturing };
}
