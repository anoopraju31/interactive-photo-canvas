import type { CanvasElement } from '@/types/editor';

import { StrokeRenderer } from './stroke-renderer';
import type { ElementRenderer, ElementRendererProps, RendererRegistry } from './types';

/** Placeholder until the sticker renderer is added in Step 23. */
function NotYetRendered() {
  return null;
}

/** Registry: element.type → renderer. Add a new element type by adding a renderer here. */
export const renderers: RendererRegistry = {
  stroke: StrokeRenderer,
  sticker: NotYetRendered,
};

/** Draws any canvas element with the renderer registered for its type. */
export function CanvasElementView({ element, isSelected }: ElementRendererProps<CanvasElement>) {
  // TypeScript cannot correlate `element.type` with the registry entry, so narrow by hand.
  const Renderer = renderers[element.type] as ElementRenderer<CanvasElement>;
  return <Renderer element={element} isSelected={isSelected} />;
}
