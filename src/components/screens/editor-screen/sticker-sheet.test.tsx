import { render, screen, userEvent } from '@testing-library/react-native';

import { STICKERS } from '@/constants/stickers';

import { StickerSheet } from './sticker-sheet';

// Skia cannot decode SVG in Jest; thumbnails are checked on device.
jest.mock('@/features/editor/stickers', () => ({ StickerGraphic: () => null }));

describe('StickerSheet', () => {
  it('lists every sticker by name', async () => {
    await render(<StickerSheet visible onClose={jest.fn()} onPick={jest.fn()} />);

    expect(screen.getByRole('header', { name: 'Stickers' })).toBeOnTheScreen();
    for (const sticker of STICKERS) {
      expect(screen.getByRole('button', { name: `${sticker.label} sticker` })).toBeOnTheScreen();
    }
  });

  it('reports the picked sticker', async () => {
    const onPick = jest.fn();
    await render(<StickerSheet visible onClose={jest.fn()} onPick={onPick} />);

    await userEvent.press(screen.getByRole('button', { name: 'Wow sticker' }));

    expect(onPick).toHaveBeenCalledWith('wow');
  });
});
