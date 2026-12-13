import { Canvas } from '@shopify/react-native-skia';
import { Pressable, ScrollView, View } from 'react-native';

import { BottomSheet } from '@/components/ui/bottom-sheet';
import { STICKERS } from '@/constants/stickers';
import { StickerGraphic } from '@/features/editor/stickers';
import type { StickerDefinition } from '@/types/sticker';
import { fitContain } from '@/utils/geometry';

export type StickerSheetProps = {
  visible: boolean;
  onClose: () => void;
  onPick: (stickerId: string) => void;
};

const THUMBNAIL_SIZE = 80;
const THUMBNAIL_BOX = { width: THUMBNAIL_SIZE, height: THUMBNAIL_SIZE };

/** Sticker library in a 3-column grid (DESIGN.md §6.4). Tapping one picks it. */
export function StickerSheet({ visible, onClose, onPick }: StickerSheetProps) {
  return (
    <BottomSheet visible={visible} title="Stickers" onClose={onClose}>
      <ScrollView className="max-h-96" contentContainerClassName="flex-row flex-wrap">
        {STICKERS.map((sticker) => (
          <View key={sticker.id} className="w-1/3 p-1">
            <Pressable
              onPress={() => onPick(sticker.id)}
              accessibilityRole="button"
              accessibilityLabel={`${sticker.label} sticker`}
              className="aspect-square items-center justify-center rounded-md bg-ink-800 active:scale-[0.97]"
            >
              <StickerThumbnail sticker={sticker} />
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </BottomSheet>
  );
}

function StickerThumbnail({ sticker }: { sticker: StickerDefinition }) {
  return (
    <Canvas style={THUMBNAIL_BOX} pointerEvents="none">
      <StickerGraphic sticker={sticker} rect={fitContain(sticker, THUMBNAIL_BOX)} />
    </Canvas>
  );
}
