import { useState } from 'react';
import { View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { IconButton } from '@/components/ui/icon-button';
import { useEditorStore } from '@/store/editor';
import { selectHasEdits } from '@/store/editor/selectors';

export type ToolbarProps = {
  /** Opens the sticker sheet. Picking a sticker places it and switches to select. */
  onOpenStickers: () => void;
  /** The sheet is open: the Stickers button shows as active. */
  stickersOpen: boolean;
};

/**
 * Toolbar pill: Pen · Stickers · Select | Clear all (DESIGN.md §6.3). Reads tool state from the
 * store itself, as a self-contained unit (CONVENTIONS.md §6).
 */
export function Toolbar({ onOpenStickers, stickersOpen }: ToolbarProps) {
  const { activeTool, setTool, hasEdits, clearElements } = useEditorStore(
    useShallow((s) => ({
      activeTool: s.activeTool,
      setTool: s.setTool,
      hasEdits: selectHasEdits(s),
      clearElements: s.clearElements,
    })),
  );
  const [confirmingClear, setConfirmingClear] = useState(false);

  return (
    <View className="flex-row items-center gap-1 self-center rounded-full bg-ink-900 p-1.5">
      <IconButton
        icon="edit-2"
        accessibilityLabel="Pen"
        active={!stickersOpen && activeTool === 'pen'}
        onPress={() => setTool('pen')}
      />
      <IconButton
        icon="smile"
        accessibilityLabel="Stickers"
        active={stickersOpen}
        onPress={onOpenStickers}
      />
      <IconButton
        icon="mouse-pointer"
        accessibilityLabel="Select"
        active={!stickersOpen && activeTool === 'select'}
        onPress={() => setTool('select')}
      />
      <View className="mx-1 h-6 w-px bg-ink-700" />
      <IconButton
        icon="trash-2"
        accessibilityLabel="Clear all"
        disabled={!hasEdits}
        onPress={() => setConfirmingClear(true)}
      />
      <ConfirmDialog
        visible={confirmingClear}
        title="Clear everything?"
        message="This removes all drawings and stickers. You can undo it."
        confirmLabel="Clear"
        confirmVariant="danger"
        onConfirm={() => {
          clearElements();
          setConfirmingClear(false);
        }}
        onCancel={() => setConfirmingClear(false)}
      />
    </View>
  );
}
