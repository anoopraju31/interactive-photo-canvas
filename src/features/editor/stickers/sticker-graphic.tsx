import { Group, Image, ImageSVG } from '@shopify/react-native-skia';

import type { Rect } from '@/types/editor';
import type { StickerDefinition } from '@/types/sticker';

import { useStickerAsset } from './sticker-assets';

export type StickerGraphicProps = {
  sticker: StickerDefinition;
  /** Where to draw, with the sticker's aspect ratio. */
  rect: Rect;
};

/** Draws a sticker as Skia nodes (canvas and sheet thumbnails). Nothing while it loads. */
export function StickerGraphic({ sticker, rect }: StickerGraphicProps) {
  const asset = useStickerAsset(sticker);
  if (!asset) return null;

  const { x, y, width, height } = rect;
  if (asset.format === 'svg') {
    // `ImageSVG`'s width/height only set the container: an SVG with its own width/height attributes
    // (as Figma exports) is drawn at its natural size. Scale it to the rect explicitly.
    const scale = sticker.width > 0 ? width / sticker.width : 1;
    return (
      <Group transform={[{ translateX: x }, { translateY: y }, { scale }]}>
        <ImageSVG svg={asset.svg} x={0} y={0} width={sticker.width} height={sticker.height} />
      </Group>
    );
  }
  return <Image image={asset.image} x={x} y={y} width={width} height={height} fit="contain" />;
}
