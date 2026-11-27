import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, ScreenContainer } from '@/components';
import { useAuth } from '@/hooks';
import { MainTabScreenProps } from '@/navigation/types';
import { colors, spacing, typography } from '@/theme';

export function ProfileScreen(_props: MainTabScreenProps<'Profile'>) {
  const { signOut } = useAuth();

  return (
    <ScreenContainer padded>
      <View style={styles.center}>
        <Text style={styles.title}>Perfil</Text>
        <Text style={styles.subtitle}>Tela em preparação (Fase 5).</Text>
        <Button title="Sair" variant="danger" onPress={signOut} />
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
