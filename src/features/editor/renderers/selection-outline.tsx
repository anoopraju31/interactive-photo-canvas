import { DashPathEffect, RoundedRect, type SkRRect } from '@shopify/react-native-skia';
import type { SharedValue } from 'react-native-reanimated';

import { SELECTION_DASH, SELECTION_STROKE_WIDTH } from '@/constants/canvas';
import { palette } from '@/constants/palette';
import type { Rect } from '@/types/editor';

const CORNER_RADIUS = 6;

/** The outline's rounded rect for a selection rect. A worklet, for the select tool's live outline. */
export function selectionRRect(rect: Rect): SkRRect {
  'worklet';
  return { rect, rx: CORNER_RADIUS, ry: CORNER_RADIUS };
}

/**
 * Dashed bubblegum outline around the selected sticker (DESIGN.md §6.6). `rrect` can be a shared
 * value, so the select tool can move it on the UI thread.
 */
export function SelectionOutline({ rrect }: { rrect: SkRRect | SharedValue<SkRRect> }) {
  return (
    <RoundedRect
      rect={rrect}
      style="stroke"
      strokeWidth={SELECTION_STROKE_WIDTH}
      color={palette.bubblegum}
    >
      <DashPathEffect intervals={[...SELECTION_DASH]} />
    </RoundedRect>
  );
}
