import { Asset, requestPermissionsAsync } from 'expo-media-library';

import { expoImageSaver } from './image-saver';

jest.mock('expo-media-library', () => ({
  Asset: { create: jest.fn() },
  requestPermissionsAsync: jest.fn(),
}));

const requestPermissions = jest.mocked(requestPermissionsAsync);
const createAsset = jest.mocked(Asset.create);

describe('expoImageSaver.requestPermission', () => {
  it('requests write-only photo access and returns whether it was granted', async () => {
    requestPermissions.mockResolvedValue({ granted: true } as Awaited<
      ReturnType<typeof requestPermissionsAsync>
    >);

    await expect(expoImageSaver.requestPermission()).resolves.toBe(true);
    expect(requestPermissions).toHaveBeenCalledWith(true, ['photo']);
  });

  it('returns false when access is denied', async () => {
    requestPermissions.mockResolvedValue({ granted: false } as Awaited<
      ReturnType<typeof requestPermissionsAsync>
    >);

    await expect(expoImageSaver.requestPermission()).resolves.toBe(false);
  });

  it('wraps request failures in a permission-denied ServiceError', async () => {
    requestPermissions.mockRejectedValue(new Error('no activity'));

    await expect(expoImageSaver.requestPermission()).rejects.toMatchObject({
      code: 'permission-denied',
    });
  });
});

describe('expoImageSaver.save', () => {
  it('creates a library asset from the file', async () => {
    createAsset.mockResolvedValue({} as Awaited<ReturnType<typeof Asset.create>>);

    await expoImageSaver.save('file:///cache/export.png');

    expect(createAsset).toHaveBeenCalledWith('file:///cache/export.png');
  });

  it('wraps failures in a save-failed ServiceError', async () => {
    createAsset.mockRejectedValue(new Error('denied'));

    await expect(expoImageSaver.save('file:///cache/export.png')).rejects.toMatchObject({
      code: 'save-failed',
    });
  });
});
