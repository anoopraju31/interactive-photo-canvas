import { Path } from '@shopify/react-native-skia';
import { useMemo } from 'react';

import type { StrokeElement } from '@/types/editor';
import { svgToPath } from '@/utils/path';

import type { ElementRendererProps } from './types';

/** Draws a committed pen stroke. The SVG string is parsed once per change. */
export function StrokeRenderer({ element }: ElementRendererProps<StrokeElement>) {
  const path = useMemo(() => svgToPath(element.svgPath), [element.svgPath]);
  if (!path) return null;

  return (
    <Path
      path={path}
      color={element.color}
      style="stroke"
      strokeWidth={element.width}
      strokeCap="round"
      strokeJoin="round"
    />
  );
}
