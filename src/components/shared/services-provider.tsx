import type { ReactNode } from 'react';

import { ServicesContext } from '@/hooks/use-services';
import type { Services } from '@/types/services';

export type ServicesProviderProps = {
  services: Services;
  children: ReactNode;
};

/** Supplies services to `useServices()`. The app passes the real ones; tests pass mocks. */
export function ServicesProvider({ services, children }: ServicesProviderProps) {
  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
}
