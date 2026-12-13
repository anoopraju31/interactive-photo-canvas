import { ServiceError, isServiceError } from './errors';

describe('ServiceError', () => {
  it('carries a code, message and cause', () => {
    const cause = new Error('disk full');
    const error = new ServiceError('file-failed', 'Could not write file', { cause });

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('ServiceError');
    expect(error.code).toBe('file-failed');
    expect(error.message).toBe('Could not write file');
    expect(error.cause).toBe(cause);
  });

  it('is recognised by isServiceError', () => {
    expect(isServiceError(new ServiceError('save-failed', 'x'))).toBe(true);
    expect(isServiceError(new Error('x'))).toBe(false);
    expect(isServiceError('x')).toBe(false);
  });
});
