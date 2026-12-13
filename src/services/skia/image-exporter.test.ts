import type { SkImage } from '@shopify/react-native-skia';
import { ImageFormat } from '@shopify/react-native-skia';

import { createMockServices } from '../__mocks__/create-mock-services';
import { ServiceError } from '../errors';

import { createSkiaImageExporter } from './image-exporter';

function fakeImage(encode: () => string) {
  return { encodeToBase64: jest.fn(encode) } as unknown as SkImage;
}

describe('skia image exporter', () => {
  it('encodes PNG and writes it to a temp file', async () => {
    const { fileStore } = createMockServices();
    const image = fakeImage(() => 'BASE64');

    const uri = await createSkiaImageExporter(fileStore).export(image);

    expect(image.encodeToBase64).toHaveBeenCalledWith(ImageFormat.PNG);
    expect(fileStore.writeBase64).toHaveBeenCalledWith('BASE64', 'png');
    expect(uri).toBe('file:///tmp/mock.png');
  });

  it('fails with export-failed when encoding fails or returns nothing', async () => {
    const { fileStore } = createMockServices();
    const exporter = createSkiaImageExporter(fileStore);

    await expect(
      exporter.export(
        fakeImage(() => {
          throw new Error('boom');
        }),
      ),
    ).rejects.toMatchObject({ code: 'export-failed' });
    await expect(exporter.export(fakeImage(() => ''))).rejects.toMatchObject({
      code: 'export-failed',
    });
    expect(fileStore.writeBase64).not.toHaveBeenCalled();
  });

  it('passes on file store errors', async () => {
    const { fileStore } = createMockServices();
    fileStore.writeBase64.mockRejectedValue(new ServiceError('file-failed', 'disk full'));

    await expect(
      createSkiaImageExporter(fileStore).export(fakeImage(() => 'BASE64')),
    ).rejects.toMatchObject({ code: 'file-failed' });
  });
});
