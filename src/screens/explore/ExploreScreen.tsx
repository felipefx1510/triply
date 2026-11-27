import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components';
import { MainTabScreenProps } from '@/navigation/types';
import { colors, spacing, typography } from '@/theme';

export function ExploreScreen({ route }: MainTabScreenProps<'Explore'>) {
  return (
    <ScreenContainer padded>
      <View style={styles.center}>
        <Text style={styles.title}>Explorar destinos</Text>
        <Text style={styles.subtitle}>
          {route.params?.query
            ? `Busca: ${route.params.query}`
            : 'Tela em preparação (Fase 5).'}
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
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
