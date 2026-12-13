import { ImageManipulator } from 'expo-image-manipulator';

import { PHOTO_MAX_EDGE } from '@/constants/canvas';

import { ServiceError } from '../errors';
import { expoImageProcessor } from './image-processor';

jest.mock('expo-image-manipulator', () => ({
  ImageManipulator: { manipulate: jest.fn() },
  SaveFormat: { JPEG: 'jpeg', PNG: 'png' },
}));

const manipulate = jest.mocked(ImageManipulator.manipulate);

function mockManipulator(saveAsync: jest.Mock) {
  const image = { saveAsync, release: jest.fn() };
  const context = { renderAsync: jest.fn(async () => image), release: jest.fn() };
  manipulate.mockReturnValue(context as unknown as ReturnType<typeof manipulate>);
  return { context, image };
}

describe('expoImageProcessor.normalize', () => {
  it('downsamples to the max edge and saves a JPEG', async () => {
    const saveAsync = jest.fn(async () => ({ uri: 'file:///out.jpg', width: 1536, height: 2048 }));
    mockManipulator(saveAsync);

    const photo = await expoImageProcessor.normalize('file:///in.jpg');

    expect(manipulate).toHaveBeenCalledWith('file:///in.jpg', {
      maxWidth: PHOTO_MAX_EDGE,
      maxHeight: PHOTO_MAX_EDGE,
    });
    expect(saveAsync).toHaveBeenCalledWith({ format: 'jpeg', compress: expect.any(Number) });
    expect(photo).toEqual({ uri: 'file:///out.jpg', width: 1536, height: 2048 });
  });

  it('releases native objects after success', async () => {
    const { context, image } = mockManipulator(
      jest.fn(async () => ({ uri: 'file:///out.jpg', width: 1, height: 1 })),
    );

    await expoImageProcessor.normalize('file:///in.jpg');

    expect(image.release).toHaveBeenCalled();
    expect(context.release).toHaveBeenCalled();
  });

  it('wraps failures in a process-failed ServiceError and still releases', async () => {
    const cause = new Error('decode failed');
    const { context, image } = mockManipulator(
      jest.fn(async () => {
        throw cause;
      }),
    );

    const error = await expoImageProcessor.normalize('file:///in.jpg').catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ServiceError);
    expect(error).toMatchObject({ code: 'process-failed', cause });
    expect(image.release).toHaveBeenCalled();
    expect(context.release).toHaveBeenCalled();
  });
});
