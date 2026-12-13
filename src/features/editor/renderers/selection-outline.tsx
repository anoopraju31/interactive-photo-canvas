import { DashPathEffect, RoundedRect } from '@shopify/react-native-skia';

import { SELECTION_DASH, SELECTION_STROKE_WIDTH } from '@/constants/canvas';
import { palette } from '@/constants/palette';
import type { Rect } from '@/types/editor';

/** Dashed bubblegum outline around the selected sticker (DESIGN.md §6.6). */
export function SelectionOutline({ rect }: { rect: Rect }) {
  return (
    <RoundedRect
      x={rect.x}
      y={rect.y}
      width={rect.width}
      height={rect.height}
      r={6}
      style="stroke"
      strokeWidth={SELECTION_STROKE_WIDTH}
      color={palette.bubblegum}
    >
      <DashPathEffect intervals={[...SELECTION_DASH]} />
    </RoundedRect>
  );
}
