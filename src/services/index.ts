import type { Services } from '@/types/services';

import { ServiceError } from './errors';

/**
 * Composition root: the only file that picks concrete service implementations.
 * Step 14 replaces these placeholders with the Expo implementations in `services/expo/`.
 */
function notImplemented(name: string): never {
  throw new ServiceError('not-implemented', `${name} is not implemented yet`);
}

export const services: Services = {
  imageProcessor: {
    normalize: async () => notImplemented('imageProcessor.normalize'),
  },
  fileStore: {
    writeBase64: async () => notImplemented('fileStore.writeBase64'),
    remove: async () => notImplemented('fileStore.remove'),
  },
  imageSaver: {
    requestPermission: async () => notImplemented('imageSaver.requestPermission'),
    save: async () => notImplemented('imageSaver.save'),
  },
};
