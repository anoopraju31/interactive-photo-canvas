import { Path, Skia } from '@shopify/react-native-skia';
import { useCallback } from 'react';
import { usePanGesture } from 'react-native-gesture-handler';
import { useDerivedValue, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useEditorStore } from '@/store/editor';
import { svgLineTo, svgMoveTo, svgToPath } from '@/utils/path';

import { buildStroke, clampToCanvas } from './stroke';
import type { ToolContext, ToolHandle } from './types';

/**
 * Freehand pen (ARCHITECTURE.md §8 Draw). While the finger moves, the stroke lives in a shared
 * value on the UI thread (never in the store); on release it is committed with `addElement`,
 * which records history.
 */
export function usePenTool({ canvasSize }: ToolContext): ToolHandle {
  const color = useEditorStore((s) => s.color);
  const strokeWidth = useEditorStore((s) => s.strokeWidth);
  const addElement = useEditorStore((s) => s.addElement);

  /** SVG path of the stroke in progress; `''` when not drawing. */
  const liveSvg = useSharedValue('');
  // Re-parsed only when the string changes, i.e. once per touch move.
  const livePath = useDerivedValue(() => svgToPath(liveSvg.get()) ?? Skia.Path.Make());

  const commit = useCallback(
    (svg: string) => {
      const stroke = buildStroke(svg, color, strokeWidth);
      if (stroke) addElement(stroke);
      // Clear after the store update so the stroke does not flicker off for a frame.
      liveSvg.set('');
    },
    [addElement, color, strokeWidth, liveSvg],
  );

  const { width, height } = canvasSize;

  const gesture = usePanGesture({
    minDistance: 0,
    maxPointers: 1,
    onBegin: (event) => {
      liveSvg.set(svgMoveTo(clampToCanvas(event.x, width), clampToCanvas(event.y, height)));
    },
    onUpdate: (event) => {
      liveSvg.set(
        liveSvg.get() + svgLineTo(clampToCanvas(event.x, width), clampToCanvas(event.y, height)),
      );
    },
    onFinalize: (event) => {
      const svg = liveSvg.get();
      if (event.canceled || svg === '') {
        liveSvg.set('');
        return;
      }
      scheduleOnRN(commit, svg);
    },
  });

  const overlay = (
    <Path
      path={livePath}
      color={color}
      style="stroke"
      strokeWidth={strokeWidth}
      strokeCap="round"
      strokeJoin="round"
    />
  );

  return { gesture, overlay };
}
