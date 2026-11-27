import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { EmptyState, ScreenContainer } from '@/components';
import { AppStackScreenProps } from '@/navigation/types';
import { colors, radii, spacing, typography } from '@/theme';

export function SettingsScreen({ navigation }: AppStackScreenProps<'Settings'>) {
  return (
    <ScreenContainer padded edges={['top', 'bottom']} style={styles.container}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          style={styles.backButton}
        >
          <Feather name="arrow-left" size={20} color={colors.primary} />
        </Pressable>
        <Text style={styles.title}>Configurações</Text>
      </View>

      <EmptyState
        icon="sliders"
        title="Configurações e conectividade"
        description="Na Fase 4 esta tela exibirá status de Wi-Fi/rede, lembretes de viagem e opções de armazenamento."
        actionLabel="Voltar"
        onActionPress={() => navigation.goBack()}
        style={styles.center}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...typography.h1,
    color: colors.text,
  },
  center: {
    flex: 1,
  },
});
