import { ImageFormat } from '@shopify/react-native-skia';

import type { FileStore, ImageExporter } from '@/types/services';

import { ServiceError, isServiceError } from '../errors';

/** Encodes with Skia (lossless PNG, Phase 1 decision) and writes the file through `fileStore`. */
export function createSkiaImageExporter(fileStore: FileStore): ImageExporter {
  return {
    async export(image) {
      let data: string;
      try {
        data = image.encodeToBase64(ImageFormat.PNG);
      } catch (cause) {
        throw new ServiceError('export-failed', 'Could not encode the image', { cause });
      }
      if (!data) throw new ServiceError('export-failed', 'Could not encode the image');

      try {
        return await fileStore.writeBase64(data, 'png');
      } catch (cause) {
        if (isServiceError(cause)) throw cause;
        throw new ServiceError('file-failed', 'Could not write the image', { cause });
      }
    },
  };
}
