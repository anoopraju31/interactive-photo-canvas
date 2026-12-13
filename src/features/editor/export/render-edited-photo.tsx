import { Group, Image, Skia, drawAsImage, type SkImage } from '@shopify/react-native-skia';

import { getSticker } from '@/constants/stickers';
import { CanvasElementView } from '@/features/editor/renderers';
import { loadStickerAsset } from '@/features/editor/stickers';
import type { CanvasElement, Size } from '@/types/editor';
import type { Photo } from '@/types/photo';

export type RenderEditedPhotoInput = {
  photo: Photo;
  elements: readonly CanvasElement[];
  /** The on-screen canvas size the elements were placed in. */
  canvasSize: Size;
  /** Device pixels per point: the export is the canvas at screen resolution. */
  pixelRatio: number;
};

/**
 * Draws the photo and its elements offscreen, exactly as on screen but without selection UI or the
 * live stroke (acceptance criterion 5). Resolution: the canvas at screen density (Phase 1
 * decision), never more than the photo itself.
 */
export async function renderEditedPhoto({
  photo,
  elements,
  canvasSize,
  pixelRatio,
}: RenderEditedPhotoInput): Promise<SkImage> {
  const data = await Skia.Data.fromURI(photo.uri);
  const image = Skia.Image.MakeImageFromEncoded(data);
  if (!image) throw new Error('Could not decode the photo');

  // Offscreen drawing renders once, so stickers must be decoded before it starts.
  await Promise.all(
    elements.map((element) => {
      const sticker = element.type === 'sticker' ? getSticker(element.stickerId) : undefined;
      return sticker ? loadStickerAsset(sticker) : null;
    }),
  );

  const scale = Math.min(pixelRatio, photo.width / canvasSize.width);
  const size = {
    width: Math.round(canvasSize.width * scale),
    height: Math.round(canvasSize.height * scale),
  };

  const snapshot = await drawAsImage(
    <Group transform={[{ scale }]}>
      <Image
        image={image}
        x={0}
        y={0}
        width={canvasSize.width}
        height={canvasSize.height}
        fit="contain"
      />
      {elements.map((element) => (
        <CanvasElementView
          key={element.id}
          element={element}
          isSelected={false}
          canvasSize={canvasSize}
        />
      ))}
    </Group>,
    size,
  );
  if (!snapshot) throw new Error('Could not draw the edited photo');
  return snapshot;
}
