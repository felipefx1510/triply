import React from 'react';
import { StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components';
import { useTrips } from '@/hooks';
import { TripTopTabScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';

export function TripPhotosScreen({
  navigation,
  route,
}: TripTopTabScreenProps<'PhotosTab'>) {
  const { getTripById } = useTrips();
  const trip = getTripById(route.params.tripId);

  return (
    <View style={styles.container}>
      <EmptyState
        icon="camera"
        title={
          trip && trip.photos.length > 0
            ? `${trip.photos.length} fotos registradas`
            : 'Diário de fotos'
        }
        description="A grade de fotos com câmera nativa e geotag por GPS será conectada na Fase 4."
        actionLabel="Abrir câmera"
        onActionPress={() =>
          navigation.navigate('Camera', {
            mode: 'trip',
            tripId: route.params.tripId,
          })
        }
        style={styles.center}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  center: {
    flex: 1,
  },
});
