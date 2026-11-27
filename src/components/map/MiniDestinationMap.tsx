import React from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import { colors } from '@/theme';

import { MiniDestinationMapProps } from './types';

export function MiniDestinationMap({ coordinates }: MiniDestinationMapProps) {
  return (
    <MapView
      style={styles.miniMap}
      initialRegion={{
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        latitudeDelta: 0.45,
        longitudeDelta: 0.45,
      }}
      scrollEnabled={false}
      zoomEnabled={false}
      rotateEnabled={false}
      pitchEnabled={false}
      pointerEvents="none"
    >
      <Marker coordinate={coordinates} pinColor={colors.primary} />
    </MapView>
  );
}

const styles = StyleSheet.create({
  miniMap: {
    width: '100%',
    height: 150,
  },
});
