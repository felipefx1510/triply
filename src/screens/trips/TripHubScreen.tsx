import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { EmptyState, ScreenContainer } from '@/components';
import { useTrips } from '@/hooks';
import { TripTopTabs } from '@/navigation/TripTopTabs';
import { AppStackScreenProps } from '@/navigation/types';
import { colors, radii, spacing, typography } from '@/theme';
import { formatDateRange } from '@/utils';

export function TripHubScreen({
  navigation,
  route,
}: AppStackScreenProps<'TripHub'>) {
  const { getTripById } = useTrips();
  const trip = getTripById(route.params.tripId);

  if (!trip) {
    return (
      <ScreenContainer padded edges={['top', 'bottom']}>
        <EmptyState
          icon="alert-circle"
          title="Viagem indisponível"
          description="Não foi possível encontrar os dados desta viagem."
          actionLabel="Voltar"
          onActionPress={() => navigation.goBack()}
          style={styles.notFound}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
        >
          <Feather name="arrow-left" size={20} color={colors.primary} />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {trip.name}
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {formatDateRange(trip.startDate, trip.endDate)}
          </Text>
        </View>

        <Pressable
          onPress={() => navigation.navigate('EditTrip', { tripId: trip.id })}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Editar viagem"
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
        >
          <Feather name="edit-2" size={18} color={colors.primary} />
        </Pressable>
      </View>

      <View style={styles.tabsContainer}>
        <TripTopTabs
          tripId={trip.id}
          initialTab={route.params.initialTab}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  notFound: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    backgroundColor: colors.surface,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    ...typography.h2,
    color: colors.text,
  },
  headerSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  tabsContainer: {
    flex: 1,
  },
});
