import { Feather } from '@expo/vector-icons';
import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radii, shadows, spacing, typography } from '@/theme';
import { Activity } from '@/types';

export interface ActivityItemProps {
  activity: Activity;
  isLast?: boolean;
  onRemove?: () => void;
}

export const ActivityItem = memo(function ActivityItem({
  activity,
  isLast = false,
  onRemove,
}: ActivityItemProps) {
  return (
    <View style={styles.row}>
      <View style={styles.timelineCol}>
        <View style={styles.timePill}>
          <Text style={styles.timeText}>{activity.time}</Text>
        </View>
        <View style={styles.dot} />
        {!isLast ? <View style={styles.line} /> : null}
      </View>

      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{activity.title}</Text>
          {onRemove ? (
            <Pressable
              onPress={onRemove}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={`Remover atividade ${activity.title}`}
              style={({ pressed }) => [styles.removeButton, pressed && styles.pressed]}
            >
              <Feather name="trash-2" size={15} color={colors.danger} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.locationRow}>
          <Feather name="map-pin" size={12} color={colors.primary} />
          <Text style={styles.location}>{activity.location}</Text>
        </View>

        {activity.description ? (
          <Text style={styles.description}>{activity.description}</Text>
        ) : null}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  timelineCol: {
    width: 54,
    alignItems: 'center',
  },
  timePill: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.sm,
    marginBottom: spacing.xs + 2,
  },
  timeText: {
    ...typography.caption,
    color: colors.primary,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
  },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: colors.border,
    marginVertical: 4,
    minHeight: 24,
  },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    gap: 5,
    ...shadows.soft,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: {
    ...typography.h3,
    fontSize: 15,
    color: colors.text,
    flex: 1,
  },
  removeButton: {
    width: 28,
    height: 28,
    borderRadius: radii.sm,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  location: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
  },
  description: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
