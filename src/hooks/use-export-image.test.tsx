import type { SkImage } from '@shopify/react-native-skia';
import { act, renderHook } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';

import { ServicesProvider } from '@/components/shared/services-provider';
import { renderEditedPhoto } from '@/features/editor/export/render-edited-photo';
import { ServiceError } from '@/services/errors';
import { createMockServices } from '@/services/__mocks__/create-mock-services';
import { useEditorStore } from '@/store/editor';
import { makeSticker, resetEditorStore } from '@/store/editor/test-helpers';
import { useToastStore } from '@/store/toast';

import {
  EXPORT_ERROR_MESSAGE,
  EXPORT_PERMISSION_MESSAGE,
  EXPORT_SUCCESS_MESSAGE,
  useExportImage,
} from './use-export-image';

jest.mock('expo-router', () => ({ useRouter: jest.fn() }));
jest.mock('@/features/editor/export/render-edited-photo', () => ({
  renderEditedPhoto: jest.fn(),
}));

const dismissTo = jest.fn();
jest.mocked(useRouter).mockReturnValue({ dismissTo } as unknown as ReturnType<typeof useRouter>);
const mockRender = jest.mocked(renderEditedPhoto);
const IMAGE = { __typename__: 'Image' } as unknown as SkImage;
const CANVAS = { width: 300, height: 400 };
const PHOTO = { uri: 'file:///photo.jpg', width: 1536, height: 2048 };

async function setup() {
  const services = createMockServices();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ServicesProvider services={services}>{children}</ServicesProvider>
  );
  const allowLeave = jest.fn();
  const { result } = await renderHook(() => useExportImage(CANVAS, allowLeave), { wrapper });
  return { services, result, allowLeave };
}

const toast = () => useToastStore.getState().toast;

describe('useExportImage', () => {
  beforeEach(() => {
    resetEditorStore();
    useEditorStore.setState({ photo: PHOTO, elements: [makeSticker('a')] });
    useToastStore.setState({ toast: null });
    dismissTo.mockClear();
    mockRender.mockReset().mockResolvedValue(IMAGE);
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('renders, saves to the gallery, confirms and returns to the camera', async () => {
    const { services, result, allowLeave } = await setup();

    await act(() => result.current.exportImage());

    expect(allowLeave).toHaveBeenCalled();
    expect(mockRender).toHaveBeenCalledWith(
      expect.objectContaining({ photo: PHOTO, elements: [makeSticker('a')], canvasSize: CANVAS }),
    );
    expect(services.imageExporter.export).toHaveBeenCalledWith(IMAGE);
    expect(services.imageSaver.save).toHaveBeenCalledWith('file:///tmp/export.png');
    expect(toast()).toMatchObject({ message: EXPORT_SUCCESS_MESSAGE, variant: 'success' });
    expect(dismissTo).toHaveBeenCalledWith('/');
    expect(services.fileStore.remove).toHaveBeenCalledWith('file:///tmp/export.png');
    expect(result.current.isExporting).toBe(false);
  });

  it('stops with a hint when photo access is denied', async () => {
    const { services, result } = await setup();
    services.imageSaver.requestPermission.mockResolvedValue(false);

    await act(() => result.current.exportImage());

    expect(mockRender).not.toHaveBeenCalled();
    expect(toast()).toMatchObject({ message: EXPORT_PERMISSION_MESSAGE, variant: 'error' });
    expect(dismissTo).not.toHaveBeenCalled();
  });

  it('keeps the editor and deletes the temp file when saving fails', async () => {
    const { services, result, allowLeave } = await setup();
    services.imageSaver.save.mockRejectedValue(new ServiceError('save-failed', 'nope'));

    await act(() => result.current.exportImage());

    expect(toast()).toMatchObject({ message: `${EXPORT_ERROR_MESSAGE} (save)`, variant: 'error' });
    expect(dismissTo).not.toHaveBeenCalled();
    expect(allowLeave).not.toHaveBeenCalled();
    expect(useEditorStore.getState().elements).toHaveLength(1);
    expect(services.fileStore.remove).toHaveBeenCalledWith('file:///tmp/export.png');
    expect(result.current.isExporting).toBe(false);
  });

  it('shows an error when rendering fails', async () => {
    const { services, result } = await setup();
    mockRender.mockRejectedValue(new Error('decode failed'));

    await act(() => result.current.exportImage());

    expect(toast()).toMatchObject({ message: `${EXPORT_ERROR_MESSAGE} (render)` });
    expect(services.imageExporter.export).not.toHaveBeenCalled();
    expect(services.fileStore.remove).not.toHaveBeenCalled();
  });
});
