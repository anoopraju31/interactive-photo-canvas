/// <reference types="node" />
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

import { STICKERS, getSticker } from './stickers';

const STICKER_DIR = join(__dirname, '..', 'assets', 'stickers');

describe('sticker manifest', () => {
  it('has unique ids and labels', () => {
    const ids = STICKERS.map((s) => s.id);
    const labels = STICKERS.map((s) => s.label);

    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it('lists every sticker file exactly once', () => {
    const files = readdirSync(STICKER_DIR).filter((f) => /\.(svg|png)$/.test(f));
    const listed = STICKERS.map((s) => `${s.id}.${s.format}`);

    expect(listed.sort()).toEqual(files.sort());
  });

  it.each(STICKERS.filter((s) => s.format === 'svg').map((s) => [s.id, s] as const))(
    '%s: size matches the SVG viewBox',
    (id, sticker) => {
      const svg = readFileSync(join(STICKER_DIR, `${id}.svg`), 'utf8');
      const viewBox = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg);

      expect(viewBox).not.toBeNull();
      expect([Number(viewBox![1]), Number(viewBox![2])]).toEqual([sticker.width, sticker.height]);
    },
  );

  it.each(STICKERS.filter((s) => s.format === 'svg').map((s) => [s.id] as const))(
    '%s: uses only SVG features Skia renders reliably',
    (id) => {
      const svg = readFileSync(join(STICKER_DIR, `${id}.svg`), 'utf8');

      // Text needs outlining, filters/masks/CSS are only partly supported (DESIGN.md §11).
      expect(svg).not.toMatch(/<(text|filter|mask|style|image|foreignObject)\b/);
      expect(svg).not.toMatch(/mix-blend-mode|class=/);
    },
  );

  it('finds stickers by id', () => {
    expect(getSticker('great-idea')).toMatchObject({ label: 'Great idea', format: 'svg' });
    expect(getSticker('missing')).toBeUndefined();
  });
});
