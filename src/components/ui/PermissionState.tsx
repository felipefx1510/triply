import { Feather } from '@expo/vector-icons';
import React, { ComponentProps } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing, typography } from '@/theme';

import { Button } from './Button';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export interface PermissionStateProps {
  icon: FeatherIconName;
  title: string;
  description: string;
  canAskAgain?: boolean;
  onRequestPermission: () => void;
  onSecondaryAction?: () => void;
  secondaryLabel?: string;
  dark?: boolean;
}

export function PermissionState({
  icon,
  title,
  description,
  canAskAgain = true,
  onRequestPermission,
  onSecondaryAction,
  secondaryLabel,
  dark = false,
}: PermissionStateProps) {
  return (
    <View style={styles.container}>
      <View style={[styles.iconCircle, dark && styles.iconCircleDark]}>
        <Feather
          name={icon}
          size={28}
          color={dark ? colors.primarySoft : colors.primary}
        />
      </View>

      <Text style={[styles.title, dark && styles.titleDark]}>{title}</Text>
      <Text style={[styles.description, dark && styles.descriptionDark]}>
        {description}
      </Text>

      <View style={styles.actions}>
        {canAskAgain ? (
          <Button
            title="Permitir acesso"
            leftIcon="shield"
            onPress={onRequestPermission}
            variant={dark ? 'secondary' : 'primary'}
            fullWidth
          />
        ) : (
          <Button
            title="Abrir configurações do aparelho"
            leftIcon="settings"
            onPress={() => {
              Linking.openSettings().catch(() => {});
            }}
            variant={dark ? 'secondary' : 'primary'}
            fullWidth
          />
        )}

        {onSecondaryAction && secondaryLabel ? (
          <Button
            title={secondaryLabel}
            variant="ghost"
            onPress={onSecondaryAction}
            fullWidth
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.sm + 2,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: radii.full,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  iconCircleDark: {
    backgroundColor: 'rgba(214,233,223,0.16)',
  },
  title: {
    ...typography.h2,
    color: colors.text,
    textAlign: 'center',
  },
  titleDark: {
    color: colors.white,
  },
  description: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 300,
  },
  descriptionDark: {
    color: colors.primarySoft,
  },
  actions: {
    width: '100%',
    maxWidth: 280,
    marginTop: spacing.md,
    gap: spacing.sm,
  },
});
