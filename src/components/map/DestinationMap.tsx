import React, { useEffect, useMemo, useRef } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';

import { colors } from '@/theme';

import { DestinationMapProps } from './types';

const DEFAULT_REGION: Region = {
  latitude: -15.7939,
  longitude: -47.8828,
  latitudeDelta: 34,
  longitudeDelta: 34,
};

export function DestinationMap({
  destinations,
  selectedDestination,
  userCoords,
  focusCoords,
  onSelectDestination,
}: DestinationMapProps) {
  const mapRef = useRef<MapView>(null);

  const initialRegion = useMemo<Region>(() => {
    if (selectedDestination) {
      return {
        latitude: selectedDestination.coordinates.latitude,
        longitude: selectedDestination.coordinates.longitude,
        latitudeDelta: 3,
        longitudeDelta: 3,
      };
    }
    return DEFAULT_REGION;
  }, [selectedDestination]);

  useEffect(() => {
    if (focusCoords && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: focusCoords.latitude,
          longitude: focusCoords.longitude,
          latitudeDelta: 2,
          longitudeDelta: 2,
        },
        500,
      );
    }
  }, [focusCoords]);

  return (
    <MapView
      ref={mapRef}
      style={StyleSheet.absoluteFill}
      initialRegion={initialRegion}
      showsUserLocation={Boolean(userCoords)}
      showsMyLocationButton={false}
    >
      {destinations.map((destination) => (
        <Marker
          key={destination.id}
          coordinate={destination.coordinates}
          title={destination.name}
          description={destination.location}
          pinColor={
            selectedDestination?.id === destination.id
              ? colors.primary
              : colors.warning
          }
          onPress={() => onSelectDestination(destination)}
        />
      ))}
    </MapView>
  );
}
