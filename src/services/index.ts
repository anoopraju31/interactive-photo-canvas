import type { Services } from '@/types/services';

import { expoFileStore } from './expo/file-store';
import { expoImageProcessor } from './expo/image-processor';
import { expoImageSaver } from './expo/image-saver';
import { createSkiaImageExporter } from './skia/image-exporter';

/**
 * Composition root: the only file that picks concrete service implementations.
 * Swap an implementation here (e.g. a different camera or storage library) without touching callers.
 */
export const services: Services = {
  imageProcessor: expoImageProcessor,
  fileStore: expoFileStore,
  imageSaver: expoImageSaver,
  imageExporter: createSkiaImageExporter(expoFileStore),
};
