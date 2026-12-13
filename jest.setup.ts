import mockSafeAreaContext from 'react-native-safe-area-context/jest/mock';

// Global test setup. RNTL matchers load automatically on import.

// Fixed safe-area insets so components using useSafeAreaInsets render without a provider.
jest.mock('react-native-safe-area-context', () => mockSafeAreaContext);

// Worklets and Reanimated load native modules on import; use the mocks they ship for Jest.
// jest.resolver.js fixes a Reanimated file that would otherwise crash while loading the mock.
jest.mock('react-native-worklets', () => jest.requireActual('react-native-worklets/src/mock'));
jest.mock('react-native-reanimated', () => jest.requireActual('react-native-reanimated/mock'));
