/** Pen stroke widths in canvas points (FR-6: three sizes). */
export const BRUSH_SIZES = [
  { id: 'small', label: 'Small', value: 4 },
  { id: 'medium', label: 'Medium', value: 8 },
  { id: 'large', label: 'Large', value: 16 },
] as const;

export type BrushSize = (typeof BRUSH_SIZES)[number];

export const DEFAULT_BRUSH_SIZE: number = BRUSH_SIZES[1].value;
