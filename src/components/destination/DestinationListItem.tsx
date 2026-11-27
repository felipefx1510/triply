import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { memo } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { colors, radii, shadows, spacing, typography } from '@/theme';
import { Destination } from '@/types';

export const DESTINATION_LIST_ITEM_HEIGHT = 78;

export interface DestinationListItemProps {
  destination: Destination;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

export const DestinationListItem = memo(function DestinationListItem({
  destination,
  onPress,
  style,
}: DestinationListItemProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.pressed, style]}
    >
      <Image
        source={destination.image}
        style={styles.thumbnail}
        contentFit="cover"
        transition={180}
      />

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {destination.name}
        </Text>
        <View style={styles.locationRow}>
          <Feather name="map-pin" size={12} color={colors.textSecondary} />
          <Text style={styles.location} numberOfLines={1}>
            {destination.location}
          </Text>
        </View>
      </View>

      <View style={styles.right}>
        <View style={styles.ratingRow}>
          <Feather name="star" size={12} color="#F4B740" />
          <Text style={styles.rating}>{destination.rating.toFixed(1)}</Text>
        </View>
        <Feather name="chevron-right" size={18} color={colors.textSecondary} />
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  container: {
    height: DESTINATION_LIST_ITEM_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
    ...shadows.soft,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: radii.md,
  },
  content: {
    flex: 1,
    gap: 3,
  },
  name: {
    ...typography.h3,
    color: colors.text,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  location: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  rating: {
    ...typography.caption,
    color: colors.text,
  },
});
