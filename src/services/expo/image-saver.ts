import { Asset, requestPermissionsAsync } from 'expo-media-library';

import type { ImageSaver } from '@/types/services';

import { ServiceError } from '../errors';

/**
 * Saves to the photo library with the expo-media-library `Asset` API.
 * Asks for write-only photo access: the app never reads the user's library.
 */
export const expoImageSaver: ImageSaver = {
  async requestPermission() {
    try {
      const response = await requestPermissionsAsync(true, ['photo']);
      return response.granted;
    } catch (cause) {
      throw new ServiceError('permission-denied', 'Could not request photo library access', {
        cause,
      });
    }
  },

  async save(uri) {
    try {
      await Asset.create(uri);
    } catch (cause) {
      throw new ServiceError('save-failed', 'Could not save the photo', { cause });
    }
  },
};
