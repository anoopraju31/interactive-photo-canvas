import { useCallback, useMemo, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';

import type { Size } from '@/types/editor';
import { fitContain } from '@/utils/geometry';

/**
 * Sizes the canvas to the photo: the largest rectangle with the photo's aspect ratio that fits the
 * available space. Canvas coordinates are therefore photo-display coordinates, strokes cannot land
 * outside the photo, and a snapshot of the canvas is exactly the edited photo.
 *
 * Attach `onLayout` to the view that holds the canvas. `canvasSize` is `null` until it is measured.
 */
export function useCanvasLayout(photo: Size | null) {
  const [container, setContainer] = useState<Size | null>(null);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setContainer((current) =>
      current?.width === width && current?.height === height ? current : { width, height },
    );
  }, []);

  const canvasSize = useMemo<Size | null>(() => {
    if (!photo || !container) return null;
    const { width, height } = fitContain(photo, container);
    if (width === 0 || height === 0) return null;
    // Whole points avoid a blurry half-pixel edge on the canvas.
    return { width: Math.floor(width), height: Math.floor(height) };
  }, [photo, container]);

  return { onLayout, canvasSize };
}
