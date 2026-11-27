import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { memo } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { getDestinationById, LOGIN_HERO_IMAGE } from '@/data';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import { Trip } from '@/types';
import {
  formatCountdownLabel,
  formatCurrencyCompact,
  formatDateRange,
  getTripDurationDays,
} from '@/utils';

export const TRIP_CARD_HORIZONTAL_WIDTH = 245;

export interface TripCardProps {
  trip: Trip;
  onPress: () => void;
  variant?: 'horizontal' | 'vertical';
  style?: StyleProp<ViewStyle>;
}

export const TripCard = memo(function TripCard({
  trip,
  onPress,
  variant = 'vertical',
  style,
}: TripCardProps) {
  const destination = getDestinationById(trip.destinationId);
  const durationDays = getTripDurationDays(trip.startDate, trip.endDate);
  const statusLabel = formatCountdownLabel(trip.startDate, trip.endDate);
  const totalActivities = trip.itinerary.reduce(
    (sum, day) => sum + day.activities.length,
    0,
  );

  if (variant === 'horizontal') {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.horizontalCard,
          pressed && styles.pressed,
          style,
        ]}
      >
        <View style={styles.horizontalImageBox}>
          <Image
            source={destination?.image ?? LOGIN_HERO_IMAGE}
            style={styles.fullImage}
            contentFit="cover"
            transition={200}
          />
          <View style={styles.statusOverlayBadge}>
            <Text style={styles.statusOverlayText}>{statusLabel}</Text>
          </View>
        </View>

        <View style={styles.horizontalBody}>
          <Text style={styles.tripTitle} numberOfLines={1}>
            {trip.name}
          </Text>
          <View style={styles.metaRow}>
            <Feather name="map-pin" size={12} color={colors.textSecondary} />
            <Text style={styles.metaSecondary} numberOfLines={1}>
              {destination?.name ?? trip.destinationId}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Feather name="calendar" size={12} color={colors.primary} />
            <Text style={styles.metaPrimary} numberOfLines={1}>
              {formatDateRange(trip.startDate, trip.endDate)}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.verticalCard, pressed && styles.pressed, style]}
    >
      <Image
        source={destination?.image ?? LOGIN_HERO_IMAGE}
        style={styles.verticalImage}
        contentFit="cover"
        transition={200}
      />

      <View style={styles.verticalBody}>
        <View style={styles.verticalTopRow}>
          <View style={styles.softBadge}>
            <Text style={styles.softBadgeText}>{statusLabel}</Text>
          </View>
          <Text style={styles.budgetText}>{formatCurrencyCompact(trip.budget)}</Text>
        </View>

        <Text style={styles.tripTitle} numberOfLines={1}>
          {trip.name}
        </Text>

        <View style={styles.metaRow}>
          <Feather name="map-pin" size={13} color={colors.textSecondary} />
          <Text style={styles.metaSecondary} numberOfLines={1}>
            {destination ? `${destination.name} • ${destination.country}` : trip.destinationId}
          </Text>
        </View>

        <View style={styles.verticalFooter}>
          <View style={styles.metaRow}>
            <Feather name="calendar" size={12} color={colors.primary} />
            <Text style={styles.metaPrimary}>
              {formatDateRange(trip.startDate, trip.endDate)}
            </Text>
          </View>

          <View style={styles.statsInline}>
            <View style={styles.statBadge}>
              <Feather name="users" size={11} color={colors.textSecondary} />
              <Text style={styles.statText}>{trip.travelers}</Text>
            </View>
            <View style={styles.statBadge}>
              <Feather name="clock" size={11} color={colors.textSecondary} />
              <Text style={styles.statText}>{durationDays}d</Text>
            </View>
            <View style={styles.statBadge}>
              <Feather name="list" size={11} color={colors.textSecondary} />
              <Text style={styles.statText}>{totalActivities}</Text>
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.99 }],
  },
  fullImage: {
    width: '100%',
    height: '100%',
  },
  horizontalCard: {
    width: TRIP_CARD_HORIZONTAL_WIDTH,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.soft,
  },
  horizontalImageBox: {
    height: 122,
    width: '100%',
    backgroundColor: colors.primary,
  },
  statusOverlayBadge: {
    position: 'absolute',
    top: spacing.sm + 2,
    left: spacing.sm + 2,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  statusOverlayText: {
    ...typography.caption,
    fontSize: 11,
    color: colors.primary,
  },
  horizontalBody: {
    padding: spacing.md,
    gap: 4,
  },
  verticalCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.soft,
  },
  verticalImage: {
    width: '100%',
    height: 148,
    backgroundColor: colors.primary,
  },
  verticalBody: {
    padding: spacing.lg,
    gap: spacing.xs + 2,
  },
  verticalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  softBadge: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  softBadgeText: {
    ...typography.caption,
    fontSize: 11,
    color: colors.primary,
  },
  budgetText: {
    ...typography.h3,
    color: colors.primary,
  },
  tripTitle: {
    ...typography.h3,
    color: colors.text,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaSecondary: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    flex: 1,
  },
  metaPrimary: {
    ...typography.caption,
    color: colors.primary,
  },
  verticalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    marginTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  statsInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  statText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
