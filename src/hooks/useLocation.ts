import * as Location from 'expo-location';
import { useCallback, useEffect, useState } from 'react';

import { Coordinates } from '@/types';

export interface UseLocationResult {
  coords: Coordinates | null;
  cityLabel: string | null;
  permissionStatus: Location.PermissionStatus | null;
  canAskAgain: boolean;
  isLoading: boolean;
  error: string | null;
  requestLocation: () => Promise<Coordinates | null>;
}

export function useLocation(autoFetchIfGranted = true): UseLocationResult {
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [cityLabel, setCityLabel] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] =
    useState<Location.PermissionStatus | null>(null);
  const [canAskAgain, setCanAskAgain] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPosition = useCallback(async (): Promise<Coordinates | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const lastKnown = await Location.getLastKnownPositionAsync({
        maxAge: 1000 * 60 * 5,
      });

      const position =
        lastKnown ??
        (await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        }));

      const nextCoords: Coordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      setCoords(nextCoords);

      try {
        const places = await Location.reverseGeocodeAsync(nextCoords);
        const first = places[0];
        if (first) {
          const city = first.city ?? first.subregion ?? first.region;
          const region = first.region;
          if (city && region && city !== region) {
            setCityLabel(`${city}, ${region}`);
          } else if (city) {
            setCityLabel(city);
          }
        }
      } catch {
        // Reverse geocoding opcional (pode falhar offline)
      }

      return nextCoords;
    } catch {
      setError('Não foi possível obter sua localização atual.');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const requestLocation = useCallback(async (): Promise<Coordinates | null> => {
    setError(null);
    try {
      const response = await Location.requestForegroundPermissionsAsync();
      setPermissionStatus(response.status);
      setCanAskAgain(response.canAskAgain);

      if (!response.granted) {
        setError('Permissão de localização não concedida.');
        return null;
      }

      return await fetchPosition();
    } catch {
      setError('Erro ao solicitar permissão de localização.');
      return null;
    }
  }, [fetchPosition]);

  useEffect(() => {
    let active = true;

    async function checkExistingPermission() {
      try {
        const current = await Location.getForegroundPermissionsAsync();
        if (!active) {
          return;
        }
        setPermissionStatus(current.status);
        setCanAskAgain(current.canAskAgain);

        if (current.granted && autoFetchIfGranted) {
          await fetchPosition();
        }
      } catch {
        // Ignora caso localização não esteja disponível
      }
    }

    checkExistingPermission();

    return () => {
      active = false;
    };
  }, [autoFetchIfGranted, fetchPosition]);

  return {
    coords,
    cityLabel,
    permissionStatus,
    canAskAgain,
    isLoading,
    error,
    requestLocation,
  };
}
