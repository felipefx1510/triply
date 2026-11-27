import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';

import { TERMS_VERSION } from '@/data';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { accountService, authService } from '@/services';
import { AuthUser, LoginCredentials, RegisterData, UpdateProfileInput } from '@/types';

export interface AuthContextData {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  needsTermsAcceptance: boolean;
  signIn: (credentials: LoginCredentials) => Promise<void>;
  signUp: (data: RegisterData) => Promise<void>;
  signOut: () => Promise<void>;
  recoverPassword: (email: string) => Promise<void>;
  updateProfile: (input: UpdateProfileInput) => Promise<AuthUser>;
  refreshProfile: () => Promise<void>;
  acceptTerms: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextData | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadInitialSession() {
      try {
        const sessionUser = await authService.getSession();
        if (mounted) {
          setUser(sessionUser);
        }
      } catch {
        if (mounted) {
          setUser(null);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    loadInitialSession();

    if (!isSupabaseConfigured) {
      return () => {
        mounted = false;
      };
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) {
        return;
      }

      if (event === 'SIGNED_OUT' || !session?.user) {
        setUser(null);
        return;
      }

      authService
        .getProfileFromUser(session.user)
        .then((profileUser) => {
          if (mounted) {
            setUser(profileUser);
          }
        })
        .catch(() => {
          // Mantém o estado atual caso a consulta de perfil falhe temporariamente
        });
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (credentials: LoginCredentials) => {
    const authUser = await authService.login(credentials);
    setUser(authUser);
  }, []);

  const signUp = useCallback(async (data: RegisterData) => {
    const authUser = await authService.register(data);
    setUser(authUser);
  }, []);

  const signOut = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const recoverPassword = useCallback(async (email: string) => {
    await authService.recoverPassword(email);
  }, []);

  const updateProfile = useCallback(
    async (input: UpdateProfileInput) => {
      if (!user) {
        throw new Error('Faça login para editar seu perfil.');
      }
      const updated = await authService.updateProfile(user.id, input);
      setUser(updated);
      return updated;
    },
    [user],
  );

  const refreshProfile = useCallback(async () => {
    const sessionUser = await authService.getSession();
    setUser(sessionUser);
  }, []);

  const acceptTerms = useCallback(async () => {
    if (!user) {
      throw new Error('Faça login para aceitar os termos.');
    }
    const acceptedAt = await accountService.acceptTerms(user.id);
    setUser((prev) =>
      prev
        ? {
            ...prev,
            termsAcceptedAt: acceptedAt,
            termsVersion: TERMS_VERSION,
          }
        : null,
    );
  }, [user]);

  const deleteAccount = useCallback(async () => {
    if (!user) {
      throw new Error('Nenhuma conta ativa encontrada.');
    }
    await accountService.deleteAccount(user.id);
    setUser(null);
  }, [user]);

  const needsTermsAcceptance = Boolean(
    user && user.termsVersion !== TERMS_VERSION,
  );

  const value = useMemo<AuthContextData>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      needsTermsAcceptance,
      signIn,
      signUp,
      signOut,
      recoverPassword,
      updateProfile,
      refreshProfile,
      acceptTerms,
      deleteAccount,
    }),
    [
      user,
      isLoading,
      needsTermsAcceptance,
      signIn,
      signUp,
      signOut,
      recoverPassword,
      updateProfile,
      refreshProfile,
      acceptTerms,
      deleteAccount,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
