import { renderHook } from '@testing-library/react-native';
import { useFocusEffect } from 'expo-router';
import type { ReactNode } from 'react';

import { ServicesProvider } from '@/components/shared/services-provider';
import { createMockServices } from '@/services/__mocks__/create-mock-services';
import { useEditorStore } from '@/store/editor';
import { makeStroke, resetEditorStore } from '@/store/editor/test-helpers';

import { useResetEditorOnFocus } from './use-reset-editor-on-focus';

// Run the focus callback once, as if the screen just gained focus.
jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));
jest.mocked(useFocusEffect).mockImplementation((effect) => {
  effect();
});

async function focusCamera() {
  const services = createMockServices();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ServicesProvider services={services}>{children}</ServicesProvider>
  );
  await renderHook(() => useResetEditorOnFocus(), { wrapper });
  return services;
}

describe('useResetEditorOnFocus', () => {
  beforeEach(resetEditorStore);

  it('deletes the photo temp file and resets the editor', async () => {
    useEditorStore.setState({ photo: { uri: 'file:///photo.jpg', width: 3, height: 4 } });
    useEditorStore.getState().addElement(makeStroke('a'));

    const services = await focusCamera();

    expect(services.fileStore.remove).toHaveBeenCalledWith('file:///photo.jpg');
    expect(useEditorStore.getState()).toMatchObject({ photo: null, elements: [], past: [] });
  });

  it('does nothing when there is no editing session', async () => {
    const services = await focusCamera();

    expect(services.fileStore.remove).not.toHaveBeenCalled();
  });
});
