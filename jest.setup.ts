import mockSafeAreaContext from 'react-native-safe-area-context/jest/mock';

// Global test setup. RNTL matchers load automatically on import.

// Fixed safe-area insets so components using useSafeAreaInsets render without a provider.
jest.mock('react-native-safe-area-context', () => mockSafeAreaContext);
