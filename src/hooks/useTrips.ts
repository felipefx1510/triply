import { useContext } from 'react';

import { TripsContext, TripsContextData } from '@/contexts/TripsContext';

export function useTrips(): TripsContextData {
  const context = useContext(TripsContext);
  if (!context) {
    throw new Error('useTrips deve ser utilizado dentro de um TripsProvider.');
  }
  return context;
}
