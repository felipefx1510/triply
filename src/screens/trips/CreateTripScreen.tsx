import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, ScreenContainer } from '@/components';
import { AppStackScreenProps } from '@/navigation/types';
import { colors, spacing, typography } from '@/theme';

export function CreateTripScreen({
  navigation,
}: AppStackScreenProps<'CreateTrip'>) {
  return (
    <ScreenContainer padded>
      <View style={styles.center}>
        <Text style={styles.title}>Criar viagem</Text>
        <Text style={styles.subtitle}>Tela em preparação (Fase 6).</Text>
        <Button title="Voltar" variant="outline" onPress={() => navigation.goBack()} />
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
