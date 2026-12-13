import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';

export type EditorTopBarProps = {
  canUndo: boolean;
  onUndo: () => void;
  /** Omit until discard is available (Step 26): the button is shown disabled. */
  onDiscard?: () => void;
  /** Omit until export is available (Step 25): the button is shown disabled. */
  onExport?: () => void;
  isExporting?: boolean;
};

/** Discard · Undo · Export (DESIGN.md §6.3). */
export function EditorTopBar({
  canUndo,
  onUndo,
  onDiscard,
  onExport,
  isExporting = false,
}: EditorTopBarProps) {
  return (
    <View className="flex-row items-center justify-between px-2 py-1">
      <Button label="Discard" variant="ghost" onPress={onDiscard ?? noop} disabled={!onDiscard} />
      <IconButton
        icon="rotate-ccw"
        accessibilityLabel="Undo"
        onPress={onUndo}
        disabled={!canUndo}
      />
      <Button
        label="Export"
        onPress={onExport ?? noop}
        disabled={!onExport}
        loading={isExporting}
      />
    </View>
  );
}

function noop() {}
