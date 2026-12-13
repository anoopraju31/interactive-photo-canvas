import { renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { useServices } from '@/hooks/use-services';
import { createMockServices } from '@/services/__mocks__/create-mock-services';

import { ServicesProvider } from './services-provider';

describe('ServicesProvider / useServices', () => {
  it('provides the given services', async () => {
    const services = createMockServices();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ServicesProvider services={services}>{children}</ServicesProvider>
    );

    const { result } = await renderHook(() => useServices(), { wrapper });

    expect(result.current).toBe(services);
  });

  it('throws a clear error without a provider', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    await expect(renderHook(() => useServices())).rejects.toThrow(
      'useServices must be used inside <ServicesProvider>',
    );

    jest.restoreAllMocks();
  });
});
