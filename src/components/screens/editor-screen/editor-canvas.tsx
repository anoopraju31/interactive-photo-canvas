import { Canvas, Image, useImage, type SkImage } from '@shopify/react-native-skia';
import { View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';

import { CanvasElementView } from '@/features/editor/renderers';
import { tools, type Tool } from '@/features/editor/tools';
import type { CanvasElement, Size, ToolId } from '@/types/editor';

export type EditorCanvasProps = {
  photoUri: string;
  /** Canvas size in points, already fitted to the photo's aspect ratio. */
  size: Size;
  elements: CanvasElement[];
  selectedId: string | null;
  activeTool: ToolId;
};

/**
 * The editing surface (ARCHITECTURE.md §9): photo, elements in draw order, then the active tool's
 * overlay (e.g. the live stroke). Input goes to the active tool's gesture only.
 */
export function EditorCanvas({
  photoUri,
  size,
  elements,
  selectedId,
  activeTool,
}: EditorCanvasProps) {
  const image = useImage(photoUri, (error) => console.warn('Could not load photo', error));

  return (
    <View
      style={{ width: size.width, height: size.height }}
      className="overflow-hidden rounded-md bg-ink-900"
      accessible
      accessibilityRole="image"
      accessibilityLabel="Photo being edited"
    >
      {/* Keyed by tool: switching tools remounts the surface, so each tool can use its own hooks. */}
      <ToolSurface
        key={activeTool}
        tool={tools[activeTool]}
        size={size}
        image={image}
        elements={elements}
        selectedId={selectedId}
      />
    </View>
  );
}

type ToolSurfaceProps = {
  tool: Tool;
  size: Size;
  image: SkImage | null;
  elements: CanvasElement[];
  selectedId: string | null;
};

function ToolSurface({ tool, size, image, elements, selectedId }: ToolSurfaceProps) {
  const { gesture, overlay } = tool.useTool({ canvasSize: size });

  return (
    <GestureDetector gesture={gesture}>
      <Canvas style={{ width: size.width, height: size.height }} testID="editor-canvas">
        {image ? (
          <Image image={image} x={0} y={0} width={size.width} height={size.height} fit="contain" />
        ) : null}
        {elements.map((element) => (
          <CanvasElementView
            key={element.id}
            element={element}
            isSelected={element.id === selectedId}
            canvasSize={size}
          />
        ))}
        {overlay}
      </Canvas>
    </GestureDetector>
  );
}
