import type { Photo } from './photo';

/**
 * Service contracts (ARCHITECTURE.md §7). Hooks and screens depend on these interfaces;
 * concrete implementations are chosen once in `services/index.ts`.
 *
 * `ImageExporter` (canvas snapshot → file) is added in Phase 1 Step 25, when Skia is installed.
 */

/** Prepares a captured photo for editing. */
export interface ImageProcessor {
  /** Fixes EXIF orientation and resizes to `PHOTO_MAX_EDGE`. Returns a new temp file. */
  normalize(uri: string): Promise<Photo>;
}

/** Temp file handling. */
export interface FileStore {
  /** Writes base64 data to a new temp file and returns its URI. */
  writeBase64(data: string, ext: 'png' | 'jpg'): Promise<string>;
  /** Deletes a file. Does nothing if it does not exist. */
  remove(uri: string): Promise<void>;
}

/** Saves images to the device photo library. */
export interface ImageSaver {
  /** Asks for photo library write access. Resolves `false` if denied. */
  requestPermission(): Promise<boolean>;
  save(uri: string): Promise<void>;
}

export type Services = {
  imageProcessor: ImageProcessor;
  fileStore: FileStore;
  imageSaver: ImageSaver;
};

/** Why a service call failed. Hooks map these to user-facing toasts. */
export type ServiceErrorCode =
  'not-implemented' | 'permission-denied' | 'process-failed' | 'file-failed' | 'save-failed';
