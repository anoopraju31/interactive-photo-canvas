import type { ReactNode } from 'react';
import type { ComposedGesture, PanGesture } from 'react-native-gesture-handler';

import type { Size, ToolId } from '@/types/editor';

export type ToolContext = {
  canvasSize: Size;
};

/** A single pan, or several gestures composed together (e.g. tap + drag + pinch for select). */
export type ToolGesture = PanGesture | ComposedGesture;

export type ToolHandle = {
  gesture: ToolGesture;
  /** Skia nodes drawn above the elements while the tool is active, e.g. the live stroke. */
  overlay?: ReactNode;
  /** An element the canvas must not draw because the overlay draws it, e.g. a sticker being moved. */
  hiddenElementId?: string | null;
};

/**
 * A canvas tool (ARCHITECTURE.md §6). Only the active tool's gesture is attached, so tools never
 * compete for touches. `useTool` is a hook: the canvas remounts its tool surface when the active
 * tool changes, so each tool can use its own hooks.
 */
export interface Tool {
  id: ToolId;
  useTool(ctx: ToolContext): ToolHandle;
}
