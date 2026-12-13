import { palette } from './palette';

/** Pen presets (DESIGN.md §2). `label` is used for accessibility. */
export const PEN_COLORS = [
  { id: 'white', label: 'White', value: palette.white },
  { id: 'ink', label: 'Black', value: palette.ink[950] },
  { id: 'bubblegum', label: 'Pink', value: palette.bubblegum },
  { id: 'lime', label: 'Lime', value: palette.lime },
  { id: 'sky', label: 'Blue', value: palette.sky },
] as const;

export type PenColor = (typeof PEN_COLORS)[number];

export const DEFAULT_PEN_COLOR: string = PEN_COLORS[0].value;

/** Colours used inside the Skia canvas, which cannot use className. */
export const CANVAS_COLORS = {
  background: palette.ink[950],
  selection: palette.bubblegum,
} as const;
