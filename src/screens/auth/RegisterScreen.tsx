import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card, FormTextField, ScreenContainer } from '@/components';
import { useAuth } from '@/hooks';
import { AuthStackScreenProps } from '@/navigation/types';
import { RegisterFormValues, registerSchema } from '@/schemas';
import { colors, radii, spacing, typography } from '@/theme';

export function RegisterScreen({ navigation }: AuthStackScreenProps<'Register'>) {
  const { signUp } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setSubmitError(null);
    try {
      await signUp({
        name: values.name,
        email: values.email,
        password: values.password,
      });
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Não foi possível criar sua conta. Tente novamente.',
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

        <View style={styles.brandChip}>
          <Feather name="compass" size={15} color={colors.primary} />
          <Text style={styles.brandChipText}>Triply</Text>
        </View>
      </View>

      <View style={styles.headerBlock}>
        <Text style={styles.title}>Criar sua conta</Text>
        <Text style={styles.subtitle}>
          Monte roteiros personalizados e organize todas as suas viagens em um só lugar.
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
            name="name"
            label="Nome completo"
            placeholder="Ex.: Mariana Souza"
            leftIcon="user"
            autoCapitalize="words"
            autoComplete="name"
          />

          <FormTextField
            control={control}
            name="email"
            label="E-mail"
            placeholder="seu@email.com"
            leftIcon="mail"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
          />

          <FormTextField
            control={control}
            name="password"
            label="Senha"
            placeholder="Mínimo de 6 caracteres"
            leftIcon="lock"
            isPassword
            autoCapitalize="none"
            autoComplete="new-password"
          />

          <FormTextField
            control={control}
            name="confirmPassword"
            label="Confirmar senha"
            placeholder="Repita sua senha"
            leftIcon="check-circle"
            isPassword
            autoCapitalize="none"
            autoComplete="new-password"
          />

          <Button
            title="Cadastrar"
            onPress={handleSubmit(onSubmit)}
            loading={isSubmitting}
            fullWidth
            size="lg"
            rightIcon="arrow-right"
            style={styles.submitButton}
          />
        </View>
      </Card>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Já possui uma conta?</Text>
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={8}
          style={({ pressed }) => [pressed && styles.pressed]}
        >
          <Text style={styles.footerLink}>Fazer login</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  brandChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.full,
  },
  brandChipText: {
    ...typography.caption,
    color: colors.primary,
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
    gap: spacing.md,
  },
  submitButton: {
    marginTop: spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
    marginTop: spacing.xl,
  },
  footerText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  footerLink: {
    ...typography.button,
    fontSize: 13,
    color: colors.primary,
  },
  pressed: {
    opacity: 0.75,
  },
});
