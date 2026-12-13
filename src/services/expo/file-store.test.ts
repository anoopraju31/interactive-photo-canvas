import { File } from 'expo-file-system';

import { ServiceError } from '../errors';
import { expoFileStore } from './file-store';

type FakeFile = {
  uri: string;
  exists: boolean;
  create: jest.Mock;
  write: jest.Mock;
  delete: jest.Mock;
};

/** The mocked `File` constructor, as Jest sees it. */
type FileImpl = (...args: ConstructorParameters<typeof File>) => File;

const created: FakeFile[] = [];

jest.mock('expo-file-system', () => ({
  Paths: { cache: { uri: 'file:///cache/' } },
  File: jest.fn(),
}));

const MockFile = jest.mocked(File);

beforeEach(() => {
  created.length = 0;
  MockFile.mockImplementation(((...parts: ({ uri: string } | string)[]) => {
    const uri = parts.map((p) => (typeof p === 'string' ? p : p.uri)).join('');
    const file: FakeFile = {
      uri,
      exists: true,
      create: jest.fn(),
      write: jest.fn(async () => {}),
      delete: jest.fn(),
    };
    created.push(file);
    return file;
  }) as unknown as FileImpl);
});

describe('expoFileStore.writeBase64', () => {
  it('writes base64 data to a new cache file and returns its uri', async () => {
    const uri = await expoFileStore.writeBase64('aGVsbG8=', 'png');

    const [file] = created;
    expect(uri).toMatch(/^file:\/\/\/cache\/.+\.png$/);
    expect(file.create).toHaveBeenCalled();
    expect(file.write).toHaveBeenCalledWith('aGVsbG8=', { encoding: 'base64' });
  });

  it('uses a new file name each time', async () => {
    const a = await expoFileStore.writeBase64('x', 'jpg');
    const b = await expoFileStore.writeBase64('x', 'jpg');

    expect(a).not.toBe(b);
  });

  it('wraps failures in a file-failed ServiceError', async () => {
    MockFile.mockImplementationOnce((() => {
      throw new Error('disk full');
    }) as unknown as FileImpl);

    await expect(expoFileStore.writeBase64('x', 'png')).rejects.toMatchObject({
      code: 'file-failed',
    });
  });
});

describe('expoFileStore.remove', () => {
  it('deletes an existing file', async () => {
    await expoFileStore.remove('file:///cache/a.jpg');

    expect(created[0].delete).toHaveBeenCalled();
  });

  it('does nothing when the file does not exist', async () => {
    MockFile.mockImplementationOnce(((uri: string) => {
      const file = { uri, exists: false, delete: jest.fn() };
      created.push(file as unknown as FakeFile);
      return file;
    }) as unknown as FileImpl);

    await expoFileStore.remove('file:///cache/missing.jpg');

    expect(created[0].delete).not.toHaveBeenCalled();
  });

  it('wraps failures in a file-failed ServiceError', async () => {
    MockFile.mockImplementationOnce(((uri: string) => ({
      uri,
      exists: true,
      delete: jest.fn(() => {
        throw new Error('locked');
      }),
    })) as unknown as FileImpl);

    const error = await expoFileStore.remove('file:///cache/a.jpg').catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ServiceError);
    expect(error).toMatchObject({ code: 'file-failed' });
  });
});
