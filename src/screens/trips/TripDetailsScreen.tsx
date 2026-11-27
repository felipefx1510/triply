import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, ScreenContainer } from '@/components';
import { AppStackScreenProps } from '@/navigation/types';
import { colors, spacing, typography } from '@/theme';

export function TripDetailsScreen({
  navigation,
  route,
}: AppStackScreenProps<'TripDetails'>) {
  return (
    <ScreenContainer padded>
      <View style={styles.center}>
        <Text style={styles.title}>Detalhes da viagem</Text>
        <Text style={styles.subtitle}>ID: {route.params.tripId}</Text>
        <Button
          title="Ver roteiro"
          onPress={() =>
            navigation.navigate('Itinerary', { tripId: route.params.tripId })
          }
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  title: {
    ...typography.h1,
    color: colors.primary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
