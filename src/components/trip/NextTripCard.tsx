import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { getDestinationById, LOGIN_HERO_IMAGE } from '@/data';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import { Trip } from '@/types';
import { formatCountdownLabel, formatDateRange, getTripDurationDays } from '@/utils';

export interface NextTripCardProps {
  trip: Trip;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

export function NextTripCard({ trip, onPress, style }: NextTripCardProps) {
  const destination = getDestinationById(trip.destinationId);
  const countdownLabel = formatCountdownLabel(trip.startDate, trip.endDate);
  const durationDays = getTripDurationDays(trip.startDate, trip.endDate);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}
    >
      <Image
        source={destination?.image ?? LOGIN_HERO_IMAGE}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={250}
      />

      <LinearGradient
        colors={['rgba(16,43,53,0.22)', 'rgba(16,43,53,0.45)', 'rgba(16,43,53,0.92)']}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.topRow}>
        <View style={styles.countdownBadge}>
          <Feather name="clock" size={12} color={colors.primary} />
          <Text style={styles.countdownText}>{countdownLabel}</Text>
        </View>

        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>
            {durationDays} {durationDays === 1 ? 'dia' : 'dias'}
          </Text>
        </View>
      </View>

      <View style={styles.bottomContent}>
        <Text style={styles.eyebrow}>PRÓXIMA VIAGEM</Text>
        <Text style={styles.tripName} numberOfLines={1}>
          {trip.name}
        </Text>

        <View style={styles.locationRow}>
          <Feather name="map-pin" size={13} color={colors.primarySoft} />
          <Text style={styles.locationText} numberOfLines={1}>
            {destination ? `${destination.name} • ${destination.location}` : trip.destinationId}
          </Text>
        </View>

        <View style={styles.footerRow}>
          <View style={styles.metaPills}>
            <View style={styles.metaChip}>
              <Feather name="calendar" size={12} color={colors.white} />
              <Text style={styles.metaChipText}>
                {formatDateRange(trip.startDate, trip.endDate)}
              </Text>
            </View>
            <View style={styles.metaChip}>
              <Feather name="users" size={12} color={colors.white} />
              <Text style={styles.metaChipText}>{trip.travelers}</Text>
            </View>
          </View>

          <View style={styles.arrowCircle}>
            <Feather name="arrow-right" size={16} color={colors.primary} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 224,
    borderRadius: radii.xxl,
    overflow: 'hidden',
    padding: spacing.lg,
    justifyContent: 'space-between',
    backgroundColor: colors.primary,
    ...shadows.strong,
  },
  pressed: {
    opacity: 0.95,
    transform: [{ scale: 0.99 }],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  countdownBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.full,
  },
  countdownText: {
    ...typography.caption,
    color: colors.primary,
  },
  durationBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: radii.full,
  },
  durationText: {
    ...typography.caption,
    color: colors.white,
  },
  bottomContent: {
    gap: 4,
  },
  eyebrow: {
    ...typography.caption,
    fontSize: 10,
    letterSpacing: 1.1,
    color: colors.primarySoft,
  },
  tripName: {
    ...typography.h1,
    color: colors.white,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: spacing.xs,
  },
  locationText: {
    ...typography.bodySmall,
    color: colors.primarySoft,
    flex: 1,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  metaPills: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: radii.full,
  },
  metaChipText: {
    ...typography.caption,
    color: colors.white,
  },
  arrowCircle: {
    width: 34,
    height: 34,
    borderRadius: radii.full,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
