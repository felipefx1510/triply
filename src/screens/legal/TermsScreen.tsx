import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card, ScreenContainer } from '@/components';
import { TERMS_SECTIONS, TERMS_UPDATED_AT, TERMS_VERSION } from '@/data';
import { useAuth } from '@/hooks';
import { colors, radii, spacing, typography } from '@/theme';
import { haptics } from '@/utils';

interface TermsScreenProps {
  requireAcceptance?: boolean;
}

function formatAcceptedDate(iso?: string): string | null {
  if (!iso) {
    return null;
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function TermsScreen({ requireAcceptance = false }: TermsScreenProps) {
  const navigation = useNavigation();
  const { user, acceptTerms, signOut } = useAuth();
  const [isAccepting, setIsAccepting] = useState(false);

  const acceptedLabel = formatAcceptedDate(user?.termsAcceptedAt);

  const handleAccept = async () => {
    setIsAccepting(true);
    try {
      await acceptTerms();
      await haptics.success();
    } catch (error) {
      Alert.alert(
        'Erro ao registrar aceite',
        error instanceof Error ? error.message : 'Tente novamente.',
      );
    } finally {
      setIsAccepting(false);
    }
  };

  return (
    <ScreenContainer
      scroll
      padded
      edges={['top', 'bottom']}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <View style={styles.headerText}>
          <View style={styles.badge}>
            <Feather name="shield" size={14} color={colors.primary} />
            <Text style={styles.badgeText}>LGPD • Versão {TERMS_VERSION}</Text>
          </View>
          <Text style={styles.title}>Termos e Privacidade</Text>
          <Text style={styles.subtitle}>
            Atualizado em {TERMS_UPDATED_AT}
            {acceptedLabel ? ` • Aceito em ${acceptedLabel}` : ''}
          </Text>
        </View>

        {!requireAcceptance && navigation.canGoBack() ? (
          <Pressable
            onPress={() => navigation.goBack()}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Fechar"
            style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
          >
            <Feather name="x" size={20} color={colors.primary} />
          </Pressable>
        ) : null}
      </View>

      {requireAcceptance ? (
        <Card style={styles.noticeCard}>
          <Feather name="info" size={18} color={colors.primary} />
          <Text style={styles.noticeText}>
            Para continuar usando o Triply, leia onde seus dados são armazenados e
            confirme seu consentimento conforme a LGPD.
          </Text>
        </Card>
      ) : null}

      <View style={styles.sectionsList}>
        {TERMS_SECTIONS.map((section) => (
          <Card key={section.title} style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionBody}>{section.body}</Text>
          </Card>
        ))}
      </View>

      {requireAcceptance ? (
        <View style={styles.actions}>
          <Button
            title="Li e aceito os Termos e Privacidade"
            leftIcon="check"
            onPress={handleAccept}
            loading={isAccepting}
            fullWidth
            size="lg"
          />
          <Button
            title="Sair da conta"
            variant="outline"
            leftIcon="log-out"
            onPress={signOut}
            fullWidth
          />
        </View>
      ) : (
        <Button
          title="Fechar"
          variant="secondary"
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            }
          }}
          fullWidth
          size="lg"
        />
      )}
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
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: spacing.xs,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.full,
  },
  badgeText: {
    ...typography.caption,
    color: colors.primary,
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
  noticeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primarySoft,
    borderColor: colors.primarySoft,
  },
  noticeText: {
    ...typography.bodySmall,
    color: colors.primary,
    flex: 1,
  },
  sectionsList: {
    gap: spacing.md,
  },
  sectionCard: {
    gap: spacing.xs + 2,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
  },
  sectionBody: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  actions: {
    gap: spacing.sm + 2,
  },
});
