import { Feather } from '@expo/vector-icons';
import React, { ComponentProps } from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { colors, radii, spacing, typography } from '@/theme';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export interface TripInfoItemProps {
  icon: FeatherIconName;
  label: string;
  value: string;
  helper?: string;
  style?: StyleProp<ViewStyle>;
}

export function TripInfoItem({ icon, label, value, helper, style }: TripInfoItemProps) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.iconBadge}>
        <Feather name={icon} size={17} color={colors.primary} />
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value} numberOfLines={2}>
        {value}
      </Text>
      {helper ? (
        <Text style={styles.helper} numberOfLines={1}>
          {helper}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md + 2,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  value: {
    ...typography.h3,
    color: colors.text,
  },
  helper: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
