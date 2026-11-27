import * as Network from 'expo-network';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

export interface NetworkStatusInfo {
  isConnected: boolean;
  isInternetReachable: boolean;
  isOffline: boolean;
  type: Network.NetworkStateType;
  typeLabel: string;
  ipAddress: string | null;
  isAirplaneMode: boolean | null;
  isLoading: boolean;
  refresh: () => Promise<void>;
}

const NETWORK_TYPE_LABELS: Record<Network.NetworkStateType, string> = {
  [Network.NetworkStateType.WIFI]: 'Wi-Fi',
  [Network.NetworkStateType.CELLULAR]: 'Dados móveis',
  [Network.NetworkStateType.ETHERNET]: 'Ethernet',
  [Network.NetworkStateType.BLUETOOTH]: 'Bluetooth',
  [Network.NetworkStateType.VPN]: 'VPN',
  [Network.NetworkStateType.WIMAX]: 'WiMAX',
  [Network.NetworkStateType.OTHER]: 'Outra rede',
  [Network.NetworkStateType.NONE]: 'Sem conexão',
  [Network.NetworkStateType.UNKNOWN]: 'Desconhecida',
};

export function useNetworkStatus(): NetworkStatusInfo {
  const networkState = Network.useNetworkState();
  const [ipAddress, setIpAddress] = useState<string | null>(null);
  const [isAirplaneMode, setIsAirplaneMode] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const [ip, airplane] = await Promise.all([
        Network.getIpAddressAsync().catch(() => null),
        Platform.OS === 'android'
          ? Network.isAirplaneModeEnabledAsync().catch(() => null)
          : Promise.resolve(null),
      ]);
      setIpAddress(ip && ip !== '0.0.0.0' ? ip : null);
      setIsAirplaneMode(airplane);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [networkState.type, networkState.isConnected, refresh]);

  return useMemo(() => {
    const isConnected = networkState.isConnected !== false;
    const isInternetReachable = networkState.isInternetReachable !== false;
    const isOffline =
      networkState.isConnected === false ||
      networkState.isInternetReachable === false;
    const type = networkState.type ?? Network.NetworkStateType.UNKNOWN;

    return {
      isConnected,
      isInternetReachable,
      isOffline,
      type,
      typeLabel: NETWORK_TYPE_LABELS[type] ?? 'Desconhecida',
      ipAddress,
      isAirplaneMode,
      isLoading,
      refresh,
    };
  }, [networkState, ipAddress, isAirplaneMode, isLoading, refresh]);
}
