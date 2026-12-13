import { buildStroke, clampToCanvas } from './stroke';

describe('buildStroke', () => {
  it('builds a stroke element with the current colour and width', () => {
    expect(buildStroke('M0 0 L10 10', '#FF4D9D', 16)).toMatchObject({
      type: 'stroke',
      svgPath: 'M0 0 L10 10',
      color: '#FF4D9D',
      width: 16,
      id: expect.any(String),
      createdAt: expect.any(Number),
    });
  });

  it('turns a tap into a dot', () => {
    expect(buildStroke('M5 5', '#FFFFFF', 8)?.svgPath).toBe('M5 5 L5.1 5');
  });

  it('returns null when nothing was drawn', () => {
    expect(buildStroke('', '#FFFFFF', 8)).toBeNull();
  });
});

describe('clampToCanvas', () => {
  it.each([
    [-5, 100, 0],
    [50, 100, 50],
    [150, 100, 100],
  ])('clamps %d to [0, %d] as %d', (value, max, expected) => {
    expect(clampToCanvas(value, max)).toBe(expected);
  });
});
