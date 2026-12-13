import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import { useEditorStore } from '@/store/editor';

import { useServices } from './use-services';

/**
 * Coming back to the camera ends the editing session, however it ended (export, discard or back):
 * the photo's temp file is deleted (NFR-3) and the editor is reset. Done here rather than before
 * leaving the editor, so the editor keeps its content while it animates out.
 */
export function useResetEditorOnFocus() {
  const { fileStore } = useServices();

  useFocusEffect(
    useCallback(() => {
      const { photo, reset } = useEditorStore.getState();
      if (!photo) return;
      fileStore.remove(photo.uri).catch((error: unknown) => {
        console.warn('Could not delete temp file', photo.uri, error);
      });
      reset();
    }, [fileStore]),
  );
}
