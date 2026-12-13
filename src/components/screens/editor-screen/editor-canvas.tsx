import { Canvas, Image, useImage } from '@shopify/react-native-skia';
import { View } from 'react-native';

import { CanvasElementView } from '@/features/editor/renderers';
import type { CanvasElement, Size } from '@/types/editor';

export type EditorCanvasProps = {
  photoUri: string;
  /** Canvas size in points, already fitted to the photo's aspect ratio. */
  size: Size;
  elements: CanvasElement[];
  selectedId: string | null;
};

/**
 * The editing surface (ARCHITECTURE.md §9): photo, then elements in draw order.
 * Later steps add the live stroke and the selection outline as further layers.
 */
export function EditorCanvas({ photoUri, size, elements, selectedId }: EditorCanvasProps) {
  const image = useImage(photoUri, (error) => console.warn('Could not load photo', error));

  return (
    <View
      style={{ width: size.width, height: size.height }}
      className="overflow-hidden rounded-md bg-ink-900"
      accessible
      accessibilityRole="image"
      accessibilityLabel="Photo being edited"
    >
      <Canvas style={{ width: size.width, height: size.height }} testID="editor-canvas">
        {image ? (
          <Image image={image} x={0} y={0} width={size.width} height={size.height} fit="contain" />
        ) : null}
        {elements.map((element) => (
          <CanvasElementView
            key={element.id}
            element={element}
            isSelected={element.id === selectedId}
          />
        ))}
      </Canvas>
    </View>
  );
}
