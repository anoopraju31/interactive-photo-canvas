import { Pressable, View } from 'react-native';

import { BRUSH_SIZES } from '@/constants/brush-sizes';

export type BrushSizesProps = {
  value: number;
  onChange: (width: number) => void;
};

/** Dot size previews each brush; the selected one is lime on a raised pill (DESIGN.md §2 roles). */
export function BrushSizes({ value, onChange }: BrushSizesProps) {
  return (
    <View
      className="flex-row items-center"
      accessibilityRole="radiogroup"
      accessibilityLabel="Brush size"
    >
      {BRUSH_SIZES.map((size) => {
        const selected = size.value === value;
        return (
          <Pressable
            key={size.id}
            onPress={() => onChange(size.value)}
            accessibilityRole="radio"
            accessibilityLabel={`${size.label} brush`}
            accessibilityState={{ selected }}
            className={`h-11 w-11 items-center justify-center rounded-full active:scale-[0.97] ${selected ? 'bg-ink-800' : ''}`}
          >
            <View
              style={{ width: size.value, height: size.value }}
              className={`rounded-full ${selected ? 'bg-lime' : 'bg-ink-200'}`}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
