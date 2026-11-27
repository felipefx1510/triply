import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { EmptyState, ScreenContainer } from '@/components';
import { AppStackScreenProps } from '@/navigation/types';
import { colors, radii, spacing, typography } from '@/theme';

export function EditProfileScreen({
  navigation,
}: AppStackScreenProps<'EditProfile'>) {
  return (
    <ScreenContainer padded edges={['top', 'bottom']} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Editar perfil</Text>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Fechar"
          style={styles.closeButton}
        >
          <Feather name="x" size={20} color={colors.primary} />
        </Pressable>
      </View>

      <EmptyState
        icon="user"
        title="Edição de perfil e foto"
        description="Na Fase 4 você poderá alterar nome, e-mail e foto via câmera ou galeria."
        actionLabel="Fechar"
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
    justifyContent: 'space-between',
    paddingTop: spacing.md,
  },
  title: {
    ...typography.h1,
    color: colors.text,
  },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
  },
});
