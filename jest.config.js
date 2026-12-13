/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testPathIgnorePatterns: ['/node_modules/', '/.expo/', '/android/', '/ios/'],
  clearMocks: true,
  // Coverage runs and slow machines can push the first render in a suite past Jest's 5 s default.
  testTimeout: 15000,
};
