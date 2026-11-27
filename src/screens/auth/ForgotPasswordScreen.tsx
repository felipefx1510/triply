import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card, FormTextField, ScreenContainer } from '@/components';
import { useAuth } from '@/hooks';
import { AuthStackScreenProps } from '@/navigation/types';
import { ForgotPasswordFormValues, forgotPasswordSchema } from '@/schemas';
import { colors, radii, spacing, typography } from '@/theme';

export function ForgotPasswordScreen({
  navigation,
}: AuthStackScreenProps<'ForgotPassword'>) {
  const { recoverPassword } = useAuth();
  const [sentEmail, setSentEmail] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setSubmitError(null);
    try {
      await recoverPassword(values.email);
      setSentEmail(values.email.trim());
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Não foi possível enviar o link de recuperação. Tente novamente.',
      );
    }
  };

  return (
    <ScreenContainer
      scroll
      keyboardAvoiding
      padded
      edges={['top', 'bottom']}
      contentContainerStyle={styles.content}
    >
      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <Feather name="arrow-left" size={20} color={colors.primary} />
        </Pressable>
      </View>

      {sentEmail ? (
        <Card style={styles.successCard}>
          <View style={styles.successIcon}>
            <Feather name="check-circle" size={32} color={colors.success} />
          </View>
          <Text style={styles.successTitle}>Link enviado!</Text>
          <Text style={styles.successDescription}>
            Se existir uma conta associada a{' '}
            <Text style={styles.emailHighlight}>{sentEmail}</Text>, você receberá
            as instruções para redefinir sua senha.
          </Text>
          <Button
            title="Voltar para o login"
            onPress={() => navigation.goBack()}
            fullWidth
            size="lg"
            style={styles.backToLoginButton}
          />
        </Card>
      ) : (
        <>
          <View style={styles.iconCircle}>
            <Feather name="key" size={26} color={colors.primary} />
          </View>

          <View style={styles.headerBlock}>
            <Text style={styles.title}>Recuperar senha</Text>
            <Text style={styles.subtitle}>
              Informe o e-mail da sua conta e enviaremos um link para você criar uma
              nova senha.
            </Text>
          </View>

          <Card style={styles.formCard}>
            {submitError ? (
              <View style={styles.errorBanner}>
                <Feather name="alert-triangle" size={16} color={colors.danger} />
                <Text style={styles.errorBannerText}>{submitError}</Text>
              </View>
            ) : null}

            <View style={styles.form}>
              <FormTextField
                control={control}
                name="email"
                label="E-mail cadastrado"
                placeholder="seu@email.com"
                leftIcon="mail"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
              />

              <Button
                title="Enviar link de recuperação"
                onPress={handleSubmit(onSubmit)}
                loading={isSubmitting}
                fullWidth
                size="lg"
                rightIcon="send"
              />
            </View>
          </Card>
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  topBar: {
    marginBottom: spacing.xl,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
  iconCircle: {
    width: 58,
    height: 58,
    borderRadius: radii.xl,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  headerBlock: {
    marginBottom: spacing.lg,
    gap: spacing.xs,
  },
  title: {
    ...typography.display,
    color: colors.text,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },
  formCard: {
    padding: spacing.xl,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: radii.md,
    marginBottom: spacing.md,
  },
  errorBannerText: {
    ...typography.caption,
    color: colors.danger,
    flex: 1,
  },
  form: {
    gap: spacing.lg,
  },
  successCard: {
    padding: spacing.xl,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  successIcon: {
    width: 68,
    height: 68,
    borderRadius: radii.full,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  successTitle: {
    ...typography.h1,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  successDescription: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  emailHighlight: {
    ...typography.bodyMedium,
    color: colors.primary,
  },
  backToLoginButton: {
    marginTop: spacing.xl,
  },
});
