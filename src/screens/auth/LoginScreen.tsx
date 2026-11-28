import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, FormTextField } from '@/components';
import { LOGIN_HERO_IMAGE } from '@/data';
import { useAuth } from '@/hooks';
import { AuthStackScreenProps } from '@/navigation/types';
import { LoginFormValues, loginSchema } from '@/schemas';
import { colors, radii, shadows, spacing, typography } from '@/theme';

const DEMO_CREDENTIALS = {
  email: 'demo@triply.com',
  password: '123456',
};

export function LoginScreen({ navigation }: AuthStackScreenProps<'Login'>) {
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null);
    try {
      await signIn(values);
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Não foi possível entrar. Tente novamente.',
      );
    }
  };

  const handleFillDemo = () => {
    setAuthError(null);
    setValue('email', DEMO_CREDENTIALS.email, { shouldValidate: true });
    setValue('password', DEMO_CREDENTIALS.password, { shouldValidate: true });
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          bounces={false}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingBottom:
                Platform.OS === 'web'
                  ? 96
                  : Math.max(insets.bottom, spacing.xl),
            },
          ]}
        >
          <View style={[styles.hero, { paddingTop: insets.top + spacing.xl }]}>
            <Image
              source={LOGIN_HERO_IMAGE}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={250}
            />
            <LinearGradient
              colors={['rgba(16,43,53,0.45)', 'rgba(16,43,53,0.72)', 'rgba(16,43,53,0.95)']}
              style={StyleSheet.absoluteFill}
            />

            <View style={styles.brandRow}>
              <View style={styles.logoBadge}>
                <Feather name="compass" size={24} color={colors.primary} />
              </View>
              <View>
                <Text style={styles.brandName}>Triply</Text>
                <Text style={styles.brandSlogan}>Explore. Plan. Experience.</Text>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.headerBlock}>
              <Text style={styles.title}>Bem-vindo de volta</Text>
              <Text style={styles.subtitle}>
                Entre para acessar suas viagens, roteiros e próximos destinos.
              </Text>
            </View>

            {authError ? (
              <View style={styles.errorBanner}>
                <Feather name="alert-triangle" size={16} color={colors.danger} />
                <Text style={styles.errorBannerText}>{authError}</Text>
              </View>
            ) : null}

            <View style={styles.form}>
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
                placeholder="Digite sua senha"
                leftIcon="lock"
                isPassword
                autoCapitalize="none"
                autoComplete="password"
              />

              <Pressable
                onPress={() => navigation.navigate('ForgotPassword')}
                hitSlop={8}
                style={({ pressed }) => [
                  styles.forgotLink,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.forgotLinkText}>Esqueci minha senha</Text>
              </Pressable>

              <Button
                title="Entrar"
                onPress={handleSubmit(onSubmit)}
                loading={isSubmitting}
                fullWidth
                size="lg"
                rightIcon="arrow-right"
              />
            </View>

            <Pressable
              onPress={handleFillDemo}
              style={({ pressed }) => [styles.demoBox, pressed && styles.pressed]}
            >
              <View style={styles.demoIcon}>
                <Feather name="zap" size={15} color={colors.primary} />
              </View>
              <View style={styles.demoTextGroup}>
                <Text style={styles.demoTitle}>Conta demonstração</Text>
                <Text style={styles.demoSubtitle}>
                  Toque para preencher ({DEMO_CREDENTIALS.email})
                </Text>
              </View>
              <Feather name="chevron-right" size={16} color={colors.primary} />
            </Pressable>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Ainda não tem conta?</Text>
            <Pressable
              onPress={() => navigation.navigate('Register')}
              hitSlop={8}
              style={({ pressed }) => [pressed && styles.pressed]}
            >
              <Text style={styles.footerLink}>Criar conta</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  hero: {
    height: 250,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl + spacing.md,
    justifyContent: 'flex-end',
    backgroundColor: colors.primary,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: radii.lg,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    ...typography.display,
    color: colors.white,
  },
  brandSlogan: {
    ...typography.bodySmall,
    color: colors.primarySoft,
  },
  card: {
    marginTop: -spacing.xl,
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.medium,
  },
  headerBlock: {
    marginBottom: spacing.lg,
    gap: spacing.xs,
  },
  title: {
    ...typography.h1,
    color: colors.text,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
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
  forgotLink: {
    alignSelf: 'flex-end',
    marginTop: -spacing.xs,
    marginBottom: spacing.xs,
  },
  forgotLinkText: {
    ...typography.caption,
    color: colors.primary,
  },
  demoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radii.lg,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  demoIcon: {
    width: 32,
    height: 32,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoTextGroup: {
    flex: 1,
  },
  demoTitle: {
    ...typography.caption,
    color: colors.primary,
  },
  demoSubtitle: {
    ...typography.caption,
    fontSize: 11,
    color: colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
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
