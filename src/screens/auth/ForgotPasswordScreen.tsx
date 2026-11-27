import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, ScreenContainer } from '@/components';
import { AuthStackScreenProps } from '@/navigation/types';
import { colors, spacing, typography } from '@/theme';

export function ForgotPasswordScreen({
  navigation,
}: AuthStackScreenProps<'ForgotPassword'>) {
  return (
    <ScreenContainer padded>
      <View style={styles.center}>
        <Text style={styles.title}>Recuperar senha</Text>
        <Text style={styles.subtitle}>Tela em preparação (Fase 4).</Text>
        <Button
          title="Voltar para Login"
          variant="outline"
          onPress={() => navigation.goBack()}
          fullWidth
        />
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
