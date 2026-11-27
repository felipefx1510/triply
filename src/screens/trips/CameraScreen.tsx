import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { EmptyState, ScreenContainer } from '@/components';
import { AppStackScreenProps } from '@/navigation/types';
import { colors, radii, spacing, typography } from '@/theme';

export function CameraScreen({ navigation }: AppStackScreenProps<'Camera'>) {
  return (
    <ScreenContainer padded edges={['top', 'bottom']} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Câmera</Text>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Fechar câmera"
          style={styles.closeButton}
        >
          <Feather name="x" size={20} color={colors.white} />
        </Pressable>
      </View>

      <EmptyState
        icon="camera"
        title="Câmera nativa em preparação"
        description="Na Fase 4 a captura em tela cheia com expo-camera e flash será ativada aqui."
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
    backgroundColor: colors.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
  },
  title: {
    ...typography.h1,
    color: colors.white,
  },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
  },
});
