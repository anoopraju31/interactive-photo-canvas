import { File, Paths } from 'expo-file-system';

import type { FileStore } from '@/types/services';
import { createId } from '@/utils/id';

import { ServiceError } from '../errors';

/** Temp files in the app cache directory, via the expo-file-system `File` API. */
export const expoFileStore: FileStore = {
  async writeBase64(data, ext) {
    try {
      const file = new File(Paths.cache, `${createId()}.${ext}`);
      file.create();
      await file.write(data, { encoding: 'base64' });
      return file.uri;
    } catch (cause) {
      throw new ServiceError('file-failed', 'Could not write the file', { cause });
    }
  },

  async remove(uri) {
    try {
      const file = new File(uri);
      if (file.exists) {
        file.delete();
      }
    } catch (cause) {
      throw new ServiceError('file-failed', 'Could not delete the file', { cause });
    }
  },
};
