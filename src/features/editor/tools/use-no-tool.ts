import { usePanGesture } from 'react-native-gesture-handler';

import type { ToolHandle } from './types';

/** For tools without canvas input yet (sticker: Step 23, select: Step 24). */
export function useNoTool(): ToolHandle {
  const gesture = usePanGesture({ enabled: false });
  return { gesture };
}
