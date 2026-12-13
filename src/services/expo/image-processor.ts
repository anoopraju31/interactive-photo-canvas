import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { PHOTO_JPEG_QUALITY, PHOTO_MAX_EDGE } from '@/constants/canvas';
import type { ImageProcessor } from '@/types/services';

import { ServiceError } from '../errors';

/**
 * Normalizes a captured photo with expo-image-manipulator.
 * Decoding with `maxWidth`/`maxHeight` downsamples while loading, so the full-size camera image
 * never sits in memory, and rendering bakes the EXIF orientation into the pixels.
 */
export const expoImageProcessor: ImageProcessor = {
  async normalize(uri) {
    const context = ImageManipulator.manipulate(uri, {
      maxWidth: PHOTO_MAX_EDGE,
      maxHeight: PHOTO_MAX_EDGE,
    });
    let image: Awaited<ReturnType<typeof context.renderAsync>> | undefined;

    try {
      image = await context.renderAsync();
      const result = await image.saveAsync({
        format: SaveFormat.JPEG,
        compress: PHOTO_JPEG_QUALITY,
      });
      return { uri: result.uri, width: result.width, height: result.height };
    } catch (cause) {
      throw new ServiceError('process-failed', 'Could not process the photo', { cause });
    } finally {
      // Free native image memory right away instead of waiting for garbage collection.
      image?.release();
      context.release();
    }
  },
};
