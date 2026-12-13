const expoPreset = require('jest-expo/jest-preset');

// jest-expo compiles only some node_modules; Skia's Jest mock is an ES module, so add it.
const [nodeModulesPattern, ...otherIgnorePatterns] = expoPreset.transformIgnorePatterns;
const transformIgnorePatterns = [
  nodeModulesPattern.replace('(?!(', '(?!(@shopify/react-native-skia|'),
  ...otherIgnorePatterns,
];

/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['react-native-gesture-handler/jestSetup', '@shopify/react-native-skia/jestSetup.js'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  resolver: '<rootDir>/jest.resolver.js',
  transformIgnorePatterns,
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testPathIgnorePatterns: ['/node_modules/', '/.expo/', '/android/', '/ios/'],
  clearMocks: true,
  // Coverage runs and slow machines can push the first render in a suite past Jest's 5 s default.
  testTimeout: 15000,
};
