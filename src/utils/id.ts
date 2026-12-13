let counter = 0;

/**
 * Returns a short id that is unique within the app session, e.g. `m4x9k2-1-3fz8a`.
 * Ids only need to be unique among canvas elements, so no crypto source is required.
 */
export function createId(): string {
  counter = (counter + 1) % Number.MAX_SAFE_INTEGER;
  const time = Date.now().toString(36);
  const random = Math.floor(Math.random() * 36 ** 5)
    .toString(36)
    .padStart(5, '0');
  return `${time}-${counter.toString(36)}-${random}`;
}
