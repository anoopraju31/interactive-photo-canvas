import { Image, ImageSVG } from '@shopify/react-native-skia';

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
    return <ImageSVG svg={asset.svg} x={x} y={y} width={width} height={height} />;
  }
  return <Image image={asset.image} x={x} y={y} width={width} height={height} fit="contain" />;
}
