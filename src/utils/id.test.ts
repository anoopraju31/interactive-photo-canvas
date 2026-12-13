import { createId } from './id';

describe('createId', () => {
  it('returns a non-empty string', () => {
    expect(createId()).toMatch(/^[a-z0-9]+-[a-z0-9]+-[a-z0-9]{5}$/);
  });

  it('returns unique ids across many calls', () => {
    const ids = new Set(Array.from({ length: 10_000 }, () => createId()));
    expect(ids.size).toBe(10_000);
  });

  it('stays unique when time and randomness repeat', () => {
    jest.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000);
    jest.spyOn(Math, 'random').mockReturnValue(0.5);

    expect(createId()).not.toBe(createId());

    jest.restoreAllMocks();
  });
});
