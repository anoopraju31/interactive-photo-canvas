import { useState } from 'react';
import { View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { IconButton, type IconName } from '@/components/ui/icon-button';
import { useEditorStore } from '@/store/editor';
import { selectHasEdits } from '@/store/editor/selectors';
import type { ToolId } from '@/types/editor';

const TOOL_BUTTONS: { tool: ToolId; icon: IconName; label: string }[] = [
  { tool: 'pen', icon: 'edit-2', label: 'Pen' },
  { tool: 'sticker', icon: 'smile', label: 'Stickers' },
  { tool: 'select', icon: 'mouse-pointer', label: 'Select' },
];

/** Tools that are not usable yet. Stickers open the sticker sheet from Step 23. */
const UNAVAILABLE_TOOLS: ToolId[] = ['sticker'];

/**
 * Toolbar pill: tool switching and clear all (DESIGN.md §6.3). Reads tool state from the store
 * itself, as a self-contained unit (CONVENTIONS.md §6).
 */
export function Toolbar() {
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
      {TOOL_BUTTONS.map(({ tool, icon, label }) => (
        <IconButton
          key={tool}
          icon={icon}
          accessibilityLabel={label}
          active={activeTool === tool}
          disabled={UNAVAILABLE_TOOLS.includes(tool)}
          onPress={() => setTool(tool)}
        />
      ))}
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
