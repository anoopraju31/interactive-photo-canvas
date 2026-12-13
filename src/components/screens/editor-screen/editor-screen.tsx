import { Redirect } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';

import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { placeSticker } from '@/features/editor/tools/sticker';
import { useCanvasLayout } from '@/hooks/use-canvas-layout';
import { useDiscard } from '@/hooks/use-discard';
import { useExportImage } from '@/hooks/use-export-image';
import { useUnsavedChangesGuard } from '@/hooks/use-unsaved-changes-guard';
import { useEditorStore } from '@/store/editor';
import { selectCanUndo, selectHasEdits } from '@/store/editor/selectors';

import { BrushSizes } from './brush-sizes';
import { ColorSwatches } from './color-swatches';
import { EditorCanvas } from './editor-canvas';
import { EditorTopBar } from './editor-top-bar';
import { StickerSheet } from './sticker-sheet';
import { Toolbar } from './toolbar';

export function EditorScreen() {
  const {
    photo,
    elements,
    selectedId,
    activeTool,
    color,
    strokeWidth,
    canUndo,
    hasEdits,
    setColor,
    setStrokeWidth,
    undo,
    removeElement,
  } = useEditorStore(
    useShallow((s) => ({
      photo: s.photo,
      elements: s.elements,
      selectedId: s.selectedId,
      activeTool: s.activeTool,
      color: s.color,
      strokeWidth: s.strokeWidth,
      canUndo: selectCanUndo(s),
      hasEdits: selectHasEdits(s),
      setColor: s.setColor,
      setStrokeWidth: s.setStrokeWidth,
      undo: s.undo,
      removeElement: s.removeElement,
    })),
  );
  const { onLayout, canvasSize } = useCanvasLayout(photo);
  const [stickersOpen, setStickersOpen] = useState(false);
  const guard = useUnsavedChangesGuard(hasEdits);
  const discard = useDiscard(guard.allowLeave);
  const { exportImage, isExporting } = useExportImage(canvasSize, guard.allowLeave);

  // No photo (e.g. the app was restored on this route): start again from the camera.
  if (!photo) {
    return <Redirect href="/" />;
  }

  return (
    <SafeAreaView className="flex-1 bg-ink-950">
      <EditorTopBar
        canUndo={canUndo}
        onUndo={undo}
        // No leaving mid-save: the export finishes, then returns to the camera itself.
        onDiscard={isExporting ? undefined : discard.requestDiscard}
        onExport={canvasSize ? exportImage : undefined}
        isExporting={isExporting}
      />
      <View className="flex-1 items-center justify-center px-4 py-2" onLayout={onLayout}>
        {canvasSize ? (
          <EditorCanvas
            photoUri={photo.uri}
            size={canvasSize}
            elements={elements}
            selectedId={selectedId}
            activeTool={activeTool}
            onDelete={removeElement}
          />
        ) : null}
      </View>
      <View className="gap-2 pb-2">
        {/* Fixed height so the canvas does not jump when the pen controls hide.
            Narrow padding: 8 × 44 pt targets must fit a 375 pt wide phone. */}
        <View className="h-11 flex-row items-center justify-between px-2">
          {activeTool === 'pen' ? (
            <>
              <ColorSwatches value={color} onChange={setColor} />
              <BrushSizes value={strokeWidth} onChange={setStrokeWidth} />
            </>
          ) : null}
        </View>
        <Toolbar onOpenStickers={() => setStickersOpen(true)} stickersOpen={stickersOpen} />
      </View>
      <StickerSheet
        visible={stickersOpen}
        onClose={() => setStickersOpen(false)}
        onPick={(stickerId) => {
          setStickersOpen(false);
          if (canvasSize) placeSticker(stickerId, canvasSize);
        }}
      />
      {/* One dialog for the Discard button and for back / swipe with unsaved edits. */}
      <ConfirmDialog
        visible={discard.isConfirming || guard.isAsking}
        title="Discard this photo?"
        message="Your drawing and stickers will be lost."
        cancelLabel="Keep editing"
        confirmLabel="Discard"
        confirmVariant="danger"
        onConfirm={discard.isConfirming ? discard.confirm : guard.confirm}
        onCancel={discard.isConfirming ? discard.cancel : guard.cancel}
      />
    </SafeAreaView>
  );
}
