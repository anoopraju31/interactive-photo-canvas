import { Group } from '@shopify/react-native-skia';
import { useCallback, useState } from 'react';
import {
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import { useDerivedValue, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { SELECTION_PADDING } from '@/constants/canvas';
import { getSticker } from '@/constants/stickers';
import { SelectionOutline, selectionRRect } from '@/features/editor/renderers/selection-outline';
import { StickerGraphic } from '@/features/editor/stickers';
import { useEditorStore } from '@/store/editor';
import type { Point } from '@/types/editor';
import { padRect, stickerRect } from '@/utils/geometry';

import {
  NO_LIVE,
  applyLive,
  createSelectSession,
  type GestureEnd,
  type Live,
  type Placement,
  type Transforming,
} from './select';
import type { ToolContext, ToolHandle } from './types';

/**
 * Select tool: tap to select or deselect, drag to move, pinch to resize (ARCHITECTURE.md §8).
 *
 * While a sticker is moved or resized, its preview is drawn by this tool's overlay and moved on
 * the UI thread from shared values; the original is hidden and the store is untouched. On release
 * the result is committed once (one undo step). Taps run on the JS thread.
 */
export function useSelectTool({ canvasSize }: ToolContext): ToolHandle {
  const [session] = useState(createSelectSession);
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeElement = useEditorStore((s) => s.elements.find((el) => el.id === activeId));
  const active = activeElement?.type === 'sticker' ? activeElement : null;
  const sticker = active ? getSticker(active.stickerId) : undefined;

  /** Placement before the live values; drag translation and pinch factor of running gestures. */
  const base = useSharedValue<Placement>({ x: 0, y: 0, scale: 1 });
  const drag = useSharedValue<Point>({ x: 0, y: 0 });
  const pinch = useSharedValue(NO_LIVE.scale);

  const begin = useCallback(
    (state: Transforming | null) => {
      if (!state) return;
      base.set(state.base);
      setActiveId(state.id);
    },
    [base],
  );

  const end = useCallback(
    (result: GestureEnd | null, reset: 'drag' | 'pinch') => {
      if (!result) return;
      // Set together: Reanimated applies writes from one JS task in the same frame.
      base.set(result.base);
      if (result.finished || reset === 'drag') drag.set({ x: 0, y: 0 });
      if (result.finished || reset === 'pinch') pinch.set(NO_LIVE.scale);
      // The store already has the final placement: the preview hands over in the same render.
      if (result.finished) setActiveId(null);
    },
    [base, drag, pinch],
  );

  const startDrag = (x: number, y: number) => begin(session.startDrag({ x, y }, canvasSize));
  const startPinch = (x: number, y: number) => begin(session.startPinch({ x, y }, canvasSize));
  const endDrag = (live: Live) => end(session.endDrag(live, canvasSize), 'drag');
  const endPinch = (live: Live) => end(session.endPinch(live, canvasSize), 'pinch');

  const tap = useTapGesture({
    runOnJS: true,
    onActivate: (event) => session.tap({ x: event.x, y: event.y }, canvasSize),
  });

  const pan = usePanGesture({
    maxPointers: 2,
    onActivate: (event) => {
      drag.set({ x: event.translationX, y: event.translationY });
      // Activation comes after a few points of movement; hit-test the touch-down point.
      scheduleOnRN(startDrag, event.x - event.translationX, event.y - event.translationY);
    },
    onUpdate: (event) => {
      drag.set({ x: event.translationX, y: event.translationY });
    },
    onDeactivate: (event) => {
      scheduleOnRN(endDrag, { dx: event.translationX, dy: event.translationY, scale: pinch.get() });
    },
  });

  const pinchGesture = usePinchGesture({
    onActivate: (event) => {
      pinch.set(event.scale);
      scheduleOnRN(startPinch, event.focalX, event.focalY);
    },
    onUpdate: (event) => {
      pinch.set(event.scale);
    },
    onDeactivate: (event) => {
      const { x, y } = drag.get();
      scheduleOnRN(endPinch, { dx: x, dy: y, scale: event.scale });
    },
  });

  const livePlacement = useDerivedValue(() => {
    const { x, y } = drag.get();
    return applyLive(base.get(), { dx: x, dy: y, scale: pinch.get() }, canvasSize);
  });

  // The sticker is drawn at its stored placement and moved by a transform, so React does not
  // re-render it while it moves.
  const transform = useDerivedValue(() => {
    const now = livePlacement.get();
    const from = active ?? now;
    return [
      { translateX: now.x },
      { translateY: now.y },
      { scale: now.scale / from.scale },
      { translateX: -from.x },
      { translateY: -from.y },
    ];
  });

  // The outline is computed, not scaled, so its line width and dashes stay the same.
  const outline = useDerivedValue(() => {
    const natural = sticker ?? { width: 0, height: 0 };
    return selectionRRect(
      padRect(stickerRect(livePlacement.get(), natural, canvasSize.width), SELECTION_PADDING),
    );
  });

  const overlay =
    active && sticker ? (
      <>
        <Group transform={transform}>
          <StickerGraphic sticker={sticker} rect={stickerRect(active, sticker, canvasSize.width)} />
        </Group>
        <SelectionOutline rrect={outline} />
      </>
    ) : null;

  return {
    gesture: useSimultaneousGestures(tap, pan, pinchGesture),
    overlay,
    hiddenElementId: active?.id ?? null,
  };
}
