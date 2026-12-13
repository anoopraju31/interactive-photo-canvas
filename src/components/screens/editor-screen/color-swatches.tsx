import { Pressable, View } from 'react-native';

import { PEN_COLORS } from '@/constants/colors';

export type ColorSwatchesProps = {
  value: string;
  onChange: (color: string) => void;
};

/** Pen colour presets. The selected swatch gets a white ring with a 2 pt gap (DESIGN.md §6.3). */
export function ColorSwatches({ value, onChange }: ColorSwatchesProps) {
  return (
    <View
      className="flex-row items-center"
      accessibilityRole="radiogroup"
      accessibilityLabel="Pen colour"
    >
      {PEN_COLORS.map((color) => {
        const selected = color.value === value;
        return (
          <Pressable
            key={color.id}
            onPress={() => onChange(color.value)}
            accessibilityRole="radio"
            accessibilityLabel={color.label}
            accessibilityState={{ selected }}
            className="h-11 w-11 items-center justify-center active:scale-[0.97]"
          >
            <View
              className={`rounded-full border-2 p-0.5 ${selected ? 'border-white' : 'border-transparent'}`}
            >
              <View
                // Swatch colours come from the palette via PEN_COLORS (Skia needs raw values too).
                style={{ backgroundColor: color.value }}
                className="h-7 w-7 rounded-full border border-ink-700"
              />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
