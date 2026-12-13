import type { Photo } from '@/types/photo';
import type { SkImage } from '@shopify/react-native-skia';

import type { FileStore, ImageExporter, ImageProcessor, ImageSaver } from '@/types/services';

export type MockServices = {
  imageProcessor: jest.Mocked<ImageProcessor>;
  fileStore: jest.Mocked<FileStore>;
  imageSaver: jest.Mocked<ImageSaver>;
  imageExporter: jest.Mocked<ImageExporter>;
};

/**
 * Test doubles for every service, with happy-path defaults.
 * Override per test: `services.imageSaver.save.mockRejectedValue(...)`.
 */
export function createMockServices(): MockServices {
  return {
    imageProcessor: {
      normalize: jest.fn<Promise<Photo>, [string]>(async (uri) => ({
        uri: `${uri}#normalized`,
        width: 1536,
        height: 2048,
      })),
    },
    fileStore: {
      writeBase64: jest.fn<Promise<string>, [string, 'png' | 'jpg']>(
        async (_data, ext) => `file:///tmp/mock.${ext}`,
      ),
      remove: jest.fn<Promise<void>, [string]>(async () => {}),
    },
    imageSaver: {
      requestPermission: jest.fn<Promise<boolean>, []>(async () => true),
      save: jest.fn<Promise<void>, [string]>(async () => {}),
    },
    imageExporter: {
      export: jest.fn<Promise<string>, [SkImage]>(async () => 'file:///tmp/export.png'),
    },
  };
}
