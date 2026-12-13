import { usePanGesture } from 'react-native-gesture-handler';

import type { ToolHandle } from './types';

/** For tools without canvas input: `sticker` (the Stickers button opens the sheet instead). */
export function useNoTool(): ToolHandle {
  const gesture = usePanGesture({ enabled: false });
  return { gesture };
}
