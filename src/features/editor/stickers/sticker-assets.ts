import { Skia, loadData, type SkImage, type SkSVG } from '@shopify/react-native-skia';
import { useEffect, useState } from 'react';

import type { StickerDefinition } from '@/types/sticker';

/** A decoded sticker, ready to draw. */
export type StickerAsset = { format: 'svg'; svg: SkSVG } | { format: 'png'; image: SkImage };

const loaded = new Map<string, StickerAsset>();
const pending = new Map<string, Promise<StickerAsset | null>>();

function decode(sticker: StickerDefinition): Promise<StickerAsset | null> {
  if (sticker.format === 'svg') {
    return loadData(sticker.source, (data) => Skia.SVG.MakeFromData(data)).then((svg) =>
      svg ? { format: 'svg', svg } : null,
    );
  }
  return loadData(sticker.source, (data) => Skia.Image.MakeImageFromEncoded(data)).then((image) =>
    image ? { format: 'png', image } : null,
  );
}

/**
 * Loads and decodes a sticker once per app session. The canvas remounts its elements when the tool
 * changes, and the sheet shows every sticker, so without this cache stickers would reload and
 * flicker.
 */
export function loadStickerAsset(sticker: StickerDefinition): Promise<StickerAsset | null> {
  const ready = loaded.get(sticker.id);
  if (ready) return Promise.resolve(ready);

  let promise = pending.get(sticker.id);
  if (!promise) {
    promise = decode(sticker)
      .catch(() => null)
      .then((asset) => {
        pending.delete(sticker.id);
        if (asset) loaded.set(sticker.id, asset);
        else console.warn(`Could not load sticker "${sticker.id}"`);
        return asset;
      });
    pending.set(sticker.id, promise);
  }
  return promise;
}

/** The decoded sticker, or `null` while it loads (instantly available once cached). */
export function useStickerAsset(sticker: StickerDefinition): StickerAsset | null {
  const [asset, setAsset] = useState<StickerAsset | null>(() => loaded.get(sticker.id) ?? null);

  useEffect(() => {
    if (asset) return;
    let active = true;
    loadStickerAsset(sticker).then((result) => {
      if (active) setAsset(result);
    });
    return () => {
      active = false;
    };
  }, [sticker, asset]);

  return asset;
}
