import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';

import { authService } from '@/services';
import { AuthUser, LoginCredentials, RegisterData } from '@/types';

export interface AuthContextData {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (credentials: LoginCredentials) => Promise<void>;
  signUp: (data: RegisterData) => Promise<void>;
  signOut: () => Promise<void>;
  recoverPassword: (email: string) => Promise<void>;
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

    async function loadSession() {
      try {
        await authService.initialize();
        const session = await authService.getSession();
        if (mounted) {
          setUser(session);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    loadSession();

    return () => {
      mounted = false;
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

  const value = useMemo<AuthContextData>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      signIn,
      signUp,
      signOut,
      recoverPassword,
    }),
    [user, isLoading, signIn, signUp, signOut, recoverPassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
