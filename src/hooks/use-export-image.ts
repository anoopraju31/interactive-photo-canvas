import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { PixelRatio } from 'react-native';

import { renderEditedPhoto } from '@/features/editor/export/render-edited-photo';
import { useEditorStore } from '@/store/editor';
import type { Size } from '@/types/editor';

import { useServices } from './use-services';
import { useToast } from './use-toast';

export const EXPORT_SUCCESS_MESSAGE = 'Saved to gallery';
export const EXPORT_PERMISSION_MESSAGE = 'Allow photo access in Settings to save your photo.';
export const EXPORT_ERROR_MESSAGE = "Couldn't save the photo. Try again.";

/**
 * Export flow (ARCHITECTURE.md §8): photo access → render → PNG temp file → gallery → toast →
 * back to the camera, which resets the editor (`useResetEditorOnFocus`). On failure the editor
 * stays as it is so the user can try again.
 */
export function useExportImage(canvasSize: Size | null) {
  const { imageSaver, imageExporter, fileStore } = useServices();
  const toast = useToast();
  const router = useRouter();
  const [isExporting, setIsExporting] = useState(false);

  const exportImage = useCallback(async () => {
    const { photo, elements } = useEditorStore.getState();
    if (!photo || !canvasSize || isExporting) return;

    setIsExporting(true);
    let fileUri: string | null = null;
    try {
      const granted = await imageSaver.requestPermission();
      if (!granted) {
        toast.error(EXPORT_PERMISSION_MESSAGE);
        return;
      }

      const image = await renderEditedPhoto({
        photo,
        elements,
        canvasSize,
        pixelRatio: PixelRatio.get(),
      });
      fileUri = await imageExporter.export(image);
      await imageSaver.save(fileUri);

      toast.success(EXPORT_SUCCESS_MESSAGE);
      router.dismissTo('/');
    } catch (error) {
      console.warn('Export failed', error);
      toast.error(EXPORT_ERROR_MESSAGE);
    } finally {
      // The gallery keeps its own copy, so the temp file is never needed again (NFR-3).
      if (fileUri) {
        fileStore.remove(fileUri).catch((error: unknown) => {
          console.warn('Could not delete temp file', fileUri, error);
        });
      }
      setIsExporting(false);
    }
  }, [canvasSize, isExporting, imageSaver, imageExporter, fileStore, toast, router]);

  return { exportImage, isExporting };
}
