import { DEFAULT_BRUSH_SIZE } from '@/constants/brush-sizes';
import { DEFAULT_PEN_COLOR } from '@/constants/colors';

import type { EditorSliceCreator, ToolSlice, ToolState } from './types';

export const initialToolState: ToolState = {
  activeTool: 'pen',
  color: DEFAULT_PEN_COLOR,
  strokeWidth: DEFAULT_BRUSH_SIZE,
};

export const createToolSlice: EditorSliceCreator<ToolSlice> = (set) => ({
  ...initialToolState,

  setTool: (tool) => set({ activeTool: tool, selectedId: null }, undefined, 'tool/setTool'),
  setColor: (color) => set({ color }, undefined, 'tool/setColor'),
  setStrokeWidth: (width) => set({ strokeWidth: width }, undefined, 'tool/setStrokeWidth'),
});
