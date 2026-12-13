import Feather from '@expo/vector-icons/Feather';
import { Pressable, View } from 'react-native';

import { palette } from '@/constants/palette';
import type { Rect, Size } from '@/types/editor';
import { clamp } from '@/utils/geometry';

const TARGET = 44;

export type SelectionDeleteButtonProps = {
  /** Selection rect in canvas coordinates; the button sits on its top-right corner. */
  selection: Rect;
  canvasSize: Size;
  onPress: () => void;
};

/**
 * Small round danger button at the selection's top-right (DESIGN.md §6.6). A 28 pt circle in a
 * 44 pt touch target, kept inside the canvas so it is never clipped.
 */
export function SelectionDeleteButton({
  selection,
  canvasSize,
  onPress,
}: SelectionDeleteButtonProps) {
  const half = TARGET / 2;
  const left = clamp(selection.x + selection.width, half, canvasSize.width - half) - half;
  const top = clamp(selection.y, half, canvasSize.height - half) - half;

  return (
    <View style={{ position: 'absolute', left, top }} testID="selection-delete-button">
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel="Delete sticker"
        className="h-11 w-11 items-center justify-center active:scale-[0.97]"
      >
        <View className="h-7 w-7 items-center justify-center rounded-full border-2 border-ink-950 bg-danger">
          <Feather name="x" size={16} color={palette.white} />
        </View>
      </Pressable>
    </View>
  );
}
