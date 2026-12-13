import { useState } from 'react';
import {
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';

import { createSelectSession } from './select';
import type { ToolContext, ToolHandle } from './types';

/**
 * Select tool: tap to select or deselect, drag to move, pinch to resize (ARCHITECTURE.md §8).
 * Callbacks run on the JS thread (`runOnJS`) because they update the store; the canvas re-renders
 * the moved sticker each frame.
 */
export function useSelectTool({ canvasSize }: ToolContext): ToolHandle {
  const [session] = useState(createSelectSession);

  const tap = useTapGesture({
    runOnJS: true,
    onActivate: (event) => session.tap({ x: event.x, y: event.y }, canvasSize),
  });

  const pan = usePanGesture({
    runOnJS: true,
    maxPointers: 2,
    // Activation comes after a few points of movement; start from the touch-down point.
    onActivate: (event) =>
      session.startDrag(
        { x: event.x - event.translationX, y: event.y - event.translationY },
        canvasSize,
      ),
    onUpdate: (event) => session.drag(event.translationX, event.translationY, canvasSize),
    onDeactivate: () => session.endDrag(),
  });

  const pinch = usePinchGesture({
    runOnJS: true,
    onActivate: (event) => session.startPinch({ x: event.focalX, y: event.focalY }, canvasSize),
    onUpdate: (event) => session.pinch(event.scale),
    onDeactivate: () => session.endPinch(),
  });

  return { gesture: useSimultaneousGestures(tap, pan, pinch) };
}
