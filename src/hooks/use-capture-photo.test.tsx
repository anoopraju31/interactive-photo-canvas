import { act, renderHook } from '@testing-library/react-native';
import type { CameraView } from 'expo-camera';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';

import { ServicesProvider } from '@/components/shared/services-provider';
import { createMockServices, type MockServices } from '@/services/__mocks__/create-mock-services';
import { useEditorStore } from '@/store/editor';
import { makeStroke, resetEditorStore } from '@/store/editor/test-helpers';
import { useToastStore } from '@/store/toast';

import { CAPTURE_ERROR_MESSAGE, useCapturePhoto } from './use-capture-photo';

jest.mock('expo-router', () => ({ useRouter: jest.fn() }));

const push = jest.fn();
jest.mocked(useRouter).mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>);

function setup(camera: Partial<CameraView> | null = { takePictureAsync: jest.fn() }) {
  const services = createMockServices();
  const cameraRef = { current: camera as CameraView | null };
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ServicesProvider services={services}>{children}</ServicesProvider>
  );
  return { services, cameraRef, wrapper };
}

function mockPicture(camera: Partial<CameraView>, uri = 'file:///raw.jpg') {
  jest
    .mocked(camera.takePictureAsync as jest.Mock)
    .mockResolvedValue({ uri, width: 4000, height: 3000, format: 'jpg' });
}

async function capture(
  services: MockServices,
  cameraRef: { current: CameraView | null },
  wrapper: ReturnType<typeof setup>['wrapper'],
) {
  const { result } = await renderHook(() => useCapturePhoto(cameraRef), { wrapper });
  await act(() => result.current.capture());
  return { result, services };
}

describe('useCapturePhoto', () => {
  beforeEach(() => {
    resetEditorStore();
    useToastStore.setState({ toast: null });
    push.mockClear();
  });

  it('normalizes the picture, starts a new document and opens the editor', async () => {
    const { services, cameraRef, wrapper } = setup();
    mockPicture(cameraRef.current!);
    useEditorStore.getState().addElement(makeStroke('old'));

    await capture(services, cameraRef, wrapper);

    expect(services.imageProcessor.normalize).toHaveBeenCalledWith('file:///raw.jpg');
    expect(useEditorStore.getState().photo).toEqual({
      uri: 'file:///raw.jpg#normalized',
      width: 1536,
      height: 2048,
    });
    expect(useEditorStore.getState().elements).toEqual([]);
    expect(useEditorStore.getState().past).toEqual([]);
    expect(push).toHaveBeenCalledWith('/editor');
  });

  it('takes the picture without skipping processing (keeps orientation)', async () => {
    const { services, cameraRef, wrapper } = setup();
    mockPicture(cameraRef.current!);

    await capture(services, cameraRef, wrapper);

    const options = jest.mocked(cameraRef.current!.takePictureAsync as jest.Mock).mock.calls[0][0];
    expect(options.skipProcessing).toBeFalsy();
  });

  it('deletes the raw capture and the previous photo', async () => {
    const { services, cameraRef, wrapper } = setup();
    mockPicture(cameraRef.current!);
    useEditorStore.getState().setPhoto({ uri: 'file:///previous.jpg', width: 1, height: 1 });

    await capture(services, cameraRef, wrapper);

    expect(services.fileStore.remove).toHaveBeenCalledWith('file:///raw.jpg');
    expect(services.fileStore.remove).toHaveBeenCalledWith('file:///previous.jpg');
  });

  it('shows an error toast and stays on the camera when processing fails', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { services, cameraRef, wrapper } = setup();
    mockPicture(cameraRef.current!);
    services.imageProcessor.normalize.mockRejectedValue(new Error('decode failed'));

    const { result } = await capture(services, cameraRef, wrapper);

    expect(useToastStore.getState().toast).toMatchObject({
      message: CAPTURE_ERROR_MESSAGE,
      variant: 'error',
    });
    expect(push).not.toHaveBeenCalled();
    expect(useEditorStore.getState().photo).toBeNull();
    expect(result.current.isCapturing).toBe(false);
  });

  it('does nothing without a camera', async () => {
    const { services, cameraRef, wrapper } = setup(null);

    await capture(services, cameraRef, wrapper);

    expect(services.imageProcessor.normalize).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it('ignores a second press while capturing', async () => {
    const { services, cameraRef, wrapper } = setup();
    let finish: (value: unknown) => void = () => {};
    jest
      .mocked(cameraRef.current!.takePictureAsync as jest.Mock)
      .mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const { result } = await renderHook(() => useCapturePhoto(cameraRef), { wrapper });

    let first: Promise<void> = Promise.resolve();
    await act(async () => {
      first = result.current.capture();
    });
    expect(result.current.isCapturing).toBe(true);
    await act(() => result.current.capture());
    await act(async () => {
      finish({ uri: 'file:///raw.jpg', width: 1, height: 1, format: 'jpg' });
      await first;
    });

    expect(cameraRef.current!.takePictureAsync).toHaveBeenCalledTimes(1);
    expect(services.imageProcessor.normalize).toHaveBeenCalledTimes(1);
  });
});
