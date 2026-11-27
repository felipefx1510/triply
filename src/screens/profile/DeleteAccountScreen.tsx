import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, Card, ScreenContainer } from '@/components';
import { useAuth } from '@/hooks';
import { AppStackScreenProps } from '@/navigation/types';
import { colors, radii, spacing, typography } from '@/theme';
import { haptics } from '@/utils';

const CONFIRMATION_WORD = 'EXCLUIR';

const DELETED_ITEMS = [
  'Sua conta de acesso e credenciais no Supabase Auth',
  'Seu perfil e foto de avatar armazenada na nuvem',
  'Todas as viagens, roteiros, atividades, gastos e checklists',
  'Todas as fotos do diário de viagem no Supabase Storage',
];

export function DeleteAccountScreen({
  navigation,
}: AppStackScreenProps<'DeleteAccount'>) {
  const { user, deleteAccount } = useAuth();
  const [confirmationText, setConfirmationText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const isConfirmed =
    confirmationText.trim().toUpperCase() === CONFIRMATION_WORD;

  const handleConfirmDelete = () => {
    if (!isConfirmed || isDeleting) {
      return;
    }

    Alert.alert(
      'Confirmar exclusão definitiva',
      'Esta ação não pode ser desfeita. Todos os seus dados serão removidos permanentemente.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir definitivamente',
          style: 'destructive',
          onPress: async () => {
            setIsDeleting(true);
            try {
              await deleteAccount();
              await haptics.warning();
            } catch (error) {
              setIsDeleting(false);
              Alert.alert(
                'Erro ao excluir conta',
                error instanceof Error
                  ? error.message
                  : 'Não foi possível concluir a exclusão. Tente novamente.',
              );
            }
          },
        },
      ],
    );
  };

  return (
    <ScreenContainer
      scroll
      keyboardAvoiding
      padded
      edges={['top', 'bottom']}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Excluir conta</Text>
          <Text style={styles.subtitle}>
            Direito à eliminação de dados (LGPD)
          </Text>
        </View>

        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Fechar"
          style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
        >
          <Feather name="x" size={20} color={colors.primary} />
        </Pressable>
      </View>

      <Card style={styles.warningCard}>
        <View style={styles.warningHeader}>
          <View style={styles.warningIcon}>
            <Feather name="alert-triangle" size={20} color={colors.danger} />
          </View>
          <View style={styles.flexOne}>
            <Text style={styles.warningTitle}>Ação irreversível</Text>
            <Text style={styles.warningSubtitle}>
              Conta: {user?.email ?? '—'}
            </Text>
          </View>
        </View>

        <Text style={styles.warningDescription}>
          Ao excluir sua conta, os seguintes dados serão removidos permanentemente
          dos servidores do Triply (Supabase):
        </Text>

        <View style={styles.bulletList}>
          {DELETED_ITEMS.map((item) => (
            <View key={item} style={styles.bulletRow}>
              <Feather name="trash-2" size={14} color={colors.danger} />
              <Text style={styles.bulletText}>{item}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Card style={styles.confirmCard}>
        <Text style={styles.confirmLabel}>
          Para confirmar, digite{' '}
          <Text style={styles.confirmKeyword}>{CONFIRMATION_WORD}</Text> abaixo:
        </Text>

        <TextInput
          value={confirmationText}
          onChangeText={setConfirmationText}
          placeholder={`Digite ${CONFIRMATION_WORD}`}
          placeholderTextColor={colors.textSecondary}
          autoCapitalize="characters"
          autoCorrect={false}
          style={styles.input}
        />
      </Card>

      <View style={styles.actions}>
        <Button
          title="Excluir minha conta permanentemente"
          variant="danger"
          leftIcon="trash-2"
          onPress={handleConfirmDelete}
          disabled={!isConfirmed}
          loading={isDeleting}
          fullWidth
          size="lg"
        />
        <Button
          title="Cancelar e voltar"
          variant="outline"
          onPress={() => navigation.goBack()}
          disabled={isDeleting}
          fullWidth
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
  },
  title: {
    ...typography.h1,
    color: colors.text,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
  warningCard: {
    gap: spacing.md,
    borderColor: colors.dangerSoft,
    backgroundColor: colors.surface,
  },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  warningIcon: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flexOne: {
    flex: 1,
  },
  warningTitle: {
    ...typography.h3,
    color: colors.danger,
  },
  warningSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  warningDescription: {
    ...typography.bodySmall,
    color: colors.text,
  },
  bulletList: {
    gap: spacing.sm,
    backgroundColor: colors.background,
    padding: spacing.md,
    borderRadius: radii.md,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  bulletText: {
    ...typography.caption,
    color: colors.text,
    flex: 1,
  },
  confirmCard: {
    gap: spacing.sm + 2,
  },
  confirmLabel: {
    ...typography.bodySmall,
    color: colors.text,
  },
  confirmKeyword: {
    ...typography.bodyMedium,
    color: colors.danger,
  },
  input: {
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    ...typography.body,
    color: colors.text,
  },
  actions: {
    gap: spacing.sm + 2,
  },
});
