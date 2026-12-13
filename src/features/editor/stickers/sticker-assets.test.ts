import { loadData } from '@shopify/react-native-skia';

import { getSticker } from '@/constants/stickers';

import { loadStickerAsset } from './sticker-assets';

// Decoding is out of scope here: `loadData` (fetch + decode) is replaced.
jest.mock('@shopify/react-native-skia', () => ({ Skia: {}, loadData: jest.fn() }));

const mockLoadData = loadData as jest.Mock;

// The cache lives for the whole module, so each test uses a different sticker.
describe('loadStickerAsset', () => {
  beforeEach(() => mockLoadData.mockReset());

  it('decodes each sticker once and reuses it', async () => {
    const wow = getSticker('wow')!;
    const svg = { __typename__: 'SVG' };
    mockLoadData.mockResolvedValue(svg);

    const [first, second] = await Promise.all([loadStickerAsset(wow), loadStickerAsset(wow)]);
    const third = await loadStickerAsset(wow);

    expect(first).toEqual({ format: 'svg', svg });
    expect(second).toBe(first);
    expect(third).toBe(first);
    expect(mockLoadData).toHaveBeenCalledTimes(1);
  });

  it('returns null and retries next time when decoding fails', async () => {
    const yes = getSticker('yes')!;
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    mockLoadData.mockRejectedValueOnce(new Error('bad file')).mockResolvedValueOnce(null);

    expect(await loadStickerAsset(yes)).toBeNull();
    expect(await loadStickerAsset(yes)).toBeNull();
    expect(mockLoadData).toHaveBeenCalledTimes(2);
    expect(console.warn).toHaveBeenCalledWith('Could not load sticker "yes"');
  });
});
