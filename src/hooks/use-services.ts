import { createContext, useContext } from 'react';

import type { Services } from '@/types/services';

/** Supplied by `ServicesProvider`. `null` means no provider is mounted. */
export const ServicesContext = createContext<Services | null>(null);

/** Returns the app's services. Must be used under `ServicesProvider`. */
export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (!services) {
    throw new Error('useServices must be used inside <ServicesProvider>');
  }
  return services;
}
