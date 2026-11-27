import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, ScreenContainer } from '@/components';
import { AuthStackScreenProps } from '@/navigation/types';
import { colors, spacing, typography } from '@/theme';

export function LoginScreen({ navigation }: AuthStackScreenProps<'Login'>) {
  return (
    <ScreenContainer padded>
      <View style={styles.center}>
        <Text style={styles.title}>Login — Triply</Text>
        <Text style={styles.subtitle}>Tela em preparação (Fase 4).</Text>
        <Button
          title="Ir para Cadastro"
          onPress={() => navigation.navigate('Register')}
          fullWidth
        />
        <Button
          title="Recuperar senha"
          variant="ghost"
          onPress={() => navigation.navigate('ForgotPassword')}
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
