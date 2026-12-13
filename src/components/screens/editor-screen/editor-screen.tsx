import { Redirect } from 'expo-router';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';

import { useCanvasLayout } from '@/hooks/use-canvas-layout';
import { useEditorStore } from '@/store/editor';

import { EditorCanvas } from './editor-canvas';

export function EditorScreen() {
  const { photo, elements, selectedId, activeTool } = useEditorStore(
    useShallow((s) => ({
      photo: s.photo,
      elements: s.elements,
      selectedId: s.selectedId,
      activeTool: s.activeTool,
    })),
  );
  const { onLayout, canvasSize } = useCanvasLayout(photo);

  // No photo (e.g. the app was restored on this route): start again from the camera.
  if (!photo) {
    return <Redirect href="/" />;
  }

  return (
    <SafeAreaView className="flex-1 bg-ink-950">
      {/* Top bar and toolbar arrive in Step 21. */}
      <View className="flex-1 items-center justify-center p-4" onLayout={onLayout}>
        {canvasSize ? (
          <EditorCanvas
            photoUri={photo.uri}
            size={canvasSize}
            elements={elements}
            selectedId={selectedId}
            activeTool={activeTool}
          />
        ) : null}
      </View>
    </SafeAreaView>
  );
}
