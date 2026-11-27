import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing, typography } from '@/theme';
import { ItineraryDay } from '@/types';
import { formatDateShort } from '@/utils';

import { ActivityItem } from './ActivityItem';

export interface DaySectionProps {
  day: ItineraryDay;
  onAddActivity: () => void;
  onRemoveActivity: (activityId: string, activityTitle: string) => void;
}

export function DaySection({
  day,
  onAddActivity,
  onRemoveActivity,
}: DaySectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.dayBadge}>
            <Text style={styles.dayBadgeText}>Dia {day.dayNumber}</Text>
          </View>
          <View style={styles.titleBlock}>
            <Text style={styles.dayDate}>{formatDateShort(day.date)}</Text>
            <Text style={styles.dayTitle} numberOfLines={1}>
              {day.title}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={onAddActivity}
          style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
        >
          <Feather name="plus" size={14} color={colors.primary} />
          <Text style={styles.addButtonText}>Atividade</Text>
        </Pressable>
      </View>

      {day.activities.length === 0 ? (
        <Pressable
          onPress={onAddActivity}
          style={({ pressed }) => [styles.emptyBox, pressed && styles.pressed]}
        >
          <Feather name="calendar" size={16} color={colors.textSecondary} />
          <Text style={styles.emptyText}>
            Nenhuma atividade planejada — toque para adicionar
          </Text>
        </Pressable>
      ) : (
        <View style={styles.activitiesList}>
          {day.activities.map((activity, index) => (
            <ActivityItem
              key={activity.id}
              activity={activity}
              isLast={index === day.activities.length - 1}
              onRemove={() => onRemoveActivity(activity.id, activity.title)}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    flex: 1,
  },
  dayBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.md,
  },
  dayBadgeText: {
    ...typography.caption,
    color: colors.white,
  },
  titleBlock: {
    flex: 1,
  },
  dayDate: {
    ...typography.caption,
    color: colors.textSecondary,
    textTransform: 'capitalize',
  },
  dayTitle: {
    ...typography.h3,
    color: colors.text,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.full,
  },
  addButtonText: {
    ...typography.caption,
    color: colors.primary,
  },
  pressed: {
    opacity: 0.8,
  },
  emptyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    padding: spacing.lg,
  },
  emptyText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    flex: 1,
  },
  activitiesList: {
    paddingTop: spacing.xs,
  },
});
