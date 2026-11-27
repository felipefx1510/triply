import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { memo } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { colors, radii, shadows, spacing, typography } from '@/theme';
import { Destination } from '@/types';
import { formatCurrencyCompact } from '@/utils';

export const DESTINATION_CARD_FEATURED_WIDTH = 215;

export interface DestinationCardProps {
  destination: Destination;
  onPress: () => void;
  variant?: 'featured' | 'full';
  style?: StyleProp<ViewStyle>;
}

const CATEGORY_LABELS: Record<Destination['category'], string> = {
  praia: 'Praia',
  montanha: 'Montanha',
  cidade: 'Cidade',
  cultura: 'Cultura',
  internacional: 'Internacional',
};

export const DestinationCard = memo(function DestinationCard({
  destination,
  onPress,
  variant = 'full',
  style,
}: DestinationCardProps) {
  if (variant === 'featured') {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.featuredCard,
          pressed && styles.pressed,
          style,
        ]}
      >
        <Image
          source={destination.image}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={220}
        />

        <LinearGradient
          colors={['rgba(16,43,53,0.05)', 'rgba(16,43,53,0.2)', 'rgba(16,43,53,0.85)']}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.topBadgeRow}>
          <View style={styles.ratingPill}>
            <Feather name="star" size={12} color="#F4B740" />
            <Text style={styles.ratingPillText}>{destination.rating.toFixed(1)}</Text>
          </View>
        </View>

        <View style={styles.featuredContent}>
          <Text style={styles.featuredName} numberOfLines={1}>
            {destination.name}
          </Text>
          <View style={styles.locationRow}>
            <Feather name="map-pin" size={12} color={colors.primarySoft} />
            <Text style={styles.featuredLocation} numberOfLines={1}>
              {destination.location}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.fullCard, pressed && styles.pressed, style]}
    >
      <View style={styles.fullImageWrapper}>
        <Image
          source={destination.image}
          style={styles.fullImage}
          contentFit="cover"
          transition={220}
        />
        <LinearGradient
          colors={['rgba(16,43,53,0.25)', 'transparent', 'rgba(16,43,53,0.45)']}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.fullTopRow}>
          <View style={styles.categoryPill}>
            <Text style={styles.categoryPillText}>
              {CATEGORY_LABELS[destination.category]}
            </Text>
          </View>
          <View style={styles.ratingPill}>
            <Feather name="star" size={12} color="#F4B740" />
            <Text style={styles.ratingPillText}>{destination.rating.toFixed(1)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.fullBody}>
        <View style={styles.fullTitleRow}>
          <View style={styles.fullTitleCol}>
            <Text style={styles.fullName}>{destination.name}</Text>
            <View style={styles.locationRow}>
              <Feather name="map-pin" size={13} color={colors.textSecondary} />
              <Text style={styles.fullLocation}>{destination.location}</Text>
            </View>
          </View>
          <View style={styles.planTag}>
            <Text style={styles.planTagText}>Detalhes</Text>
            <Feather name="arrow-up-right" size={13} color={colors.primary} />
          </View>
        </View>

        <Text style={styles.description} numberOfLines={2}>
          {destination.description}
        </Text>

        <View style={styles.metaFooter}>
          <View style={styles.metaItem}>
            <Feather name="sun" size={13} color={colors.primary} />
            <Text style={styles.metaText}>{destination.bestSeason}</Text>
          </View>
          <View style={styles.metaItem}>
            <Feather name="credit-card" size={13} color={colors.primary} />
            <Text style={styles.metaText}>
              ~{formatCurrencyCompact(destination.averageDailyCost)}/dia
            </Text>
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
  featuredCard: {
    width: DESTINATION_CARD_FEATURED_WIDTH,
    height: 250,
    borderRadius: radii.xl,
    overflow: 'hidden',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.primary,
    ...shadows.medium,
  },
  topBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: radii.full,
  },
  ratingPillText: {
    ...typography.caption,
    color: colors.text,
  },
  featuredContent: {
    gap: 4,
  },
  featuredName: {
    ...typography.h2,
    color: colors.white,
  },
  featuredLocation: {
    ...typography.caption,
    color: colors.primarySoft,
    flex: 1,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  fullCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.soft,
  },
  fullImageWrapper: {
    height: 185,
    width: '100%',
    backgroundColor: colors.primary,
  },
  fullImage: {
    width: '100%',
    height: '100%',
  },
  fullTopRow: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryPill: {
    backgroundColor: 'rgba(16,43,53,0.78)',
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.full,
  },
  categoryPillText: {
    ...typography.caption,
    color: colors.white,
  },
  fullBody: {
    padding: spacing.lg,
    gap: spacing.sm + 2,
  },
  fullTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  fullTitleCol: {
    flex: 1,
    gap: 2,
  },
  fullName: {
    ...typography.h2,
    color: colors.text,
  },
  fullLocation: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  planTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 6,
    borderRadius: radii.full,
  },
  planTagText: {
    ...typography.caption,
    color: colors.primary,
  },
  description: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  metaFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    ...typography.caption,
    color: colors.text,
  },
});
