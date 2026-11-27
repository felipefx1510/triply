import type { User as SupabaseUser } from '@supabase/supabase-js';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  AuthUser,
  LoginCredentials,
  RegisterData,
  UpdateProfileInput,
} from '@/types';
import { mapSupabaseError } from '@/utils';

import { isLocalImageUri, photoService } from './photoService';

interface ProfileRow {
  id: string;
  name: string;
  avatar_url: string | null;
  terms_accepted_at: string | null;
  terms_version: string | null;
  created_at: string;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function ensureConfigured(): void {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase não configurado. Preencha EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY no arquivo .env.',
    );
  }
}

async function fetchOrCreateProfile(supaUser: SupabaseUser): Promise<AuthUser> {
  const email = supaUser.email ?? '';
  const metadataName =
    typeof supaUser.user_metadata?.name === 'string'
      ? supaUser.user_metadata.name.trim()
      : '';
  const fallbackName = metadataName || email.split('@')[0] || 'Viajante';

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('id, name, avatar_url, terms_accepted_at, terms_version, created_at')
    .eq('id', supaUser.id)
    .maybeSingle<ProfileRow>();

  if (error) {
    throw new Error(
      mapSupabaseError(error, 'Não foi possível carregar os dados do seu perfil.'),
    );
  }

  if (!profile) {
    const termsAcceptedAt =
      typeof supaUser.user_metadata?.terms_accepted_at === 'string'
        ? supaUser.user_metadata.terms_accepted_at
        : null;
    const termsVersion =
      typeof supaUser.user_metadata?.terms_version === 'string'
        ? supaUser.user_metadata.terms_version
        : null;

    const { data: created, error: insertError } = await supabase
      .from('profiles')
      .upsert({
        id: supaUser.id,
        name: fallbackName,
        terms_accepted_at: termsAcceptedAt,
        terms_version: termsVersion,
      })
      .select('id, name, avatar_url, terms_accepted_at, terms_version, created_at')
      .single<ProfileRow>();

    if (insertError) {
      return {
        id: supaUser.id,
        name: fallbackName,
        email,
        createdAt: supaUser.created_at ?? new Date().toISOString(),
      };
    }

    return {
      id: created.id,
      name: created.name,
      email,
      avatarUrl: created.avatar_url ?? undefined,
      termsAcceptedAt: created.terms_accepted_at ?? undefined,
      termsVersion: created.terms_version ?? undefined,
      createdAt: created.created_at,
    };
  }

  const signedAvatarUrl = await photoService.getSignedAvatarUrl(profile.avatar_url);

  return {
    id: profile.id,
    name: profile.name || fallbackName,
    email,
    avatarUrl: signedAvatarUrl,
    termsAcceptedAt: profile.terms_accepted_at ?? undefined,
    termsVersion: profile.terms_version ?? undefined,
    createdAt: profile.created_at || supaUser.created_at || new Date().toISOString(),
  };
}

export const authService = {
  async getSession(): Promise<AuthUser | null> {
    if (!isSupabaseConfigured) {
      return null;
    }

    const { data, error } = await supabase.auth.getSession();
    if (error || !data.session?.user) {
      return null;
    }

    return fetchOrCreateProfile(data.session.user);
  },

  async getProfileFromUser(supaUser: SupabaseUser): Promise<AuthUser> {
    return fetchOrCreateProfile(supaUser);
  },

  async login(credentials: LoginCredentials): Promise<AuthUser> {
    ensureConfigured();
    const email = normalizeEmail(credentials.email);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: credentials.password,
    });

    if (error || !data.user) {
      throw new Error(mapSupabaseError(error, 'E-mail ou senha incorretos.'));
    }

    return fetchOrCreateProfile(data.user);
  },

  async register(data: RegisterData): Promise<AuthUser> {
    ensureConfigured();
    const email = normalizeEmail(data.email);
    const name = data.name.trim();

    const { data: signUpData, error } = await supabase.auth.signUp({
      email,
      password: data.password,
      options: {
        data: {
          name,
          ...(data.termsAcceptedAt
            ? { terms_accepted_at: data.termsAcceptedAt }
            : {}),
          ...(data.termsVersion ? { terms_version: data.termsVersion } : {}),
        },
      },
    });

    if (error || !signUpData.user) {
      throw new Error(
        mapSupabaseError(error, 'Não foi possível criar sua conta. Tente novamente.'),
      );
    }

    if (!signUpData.session) {
      throw new Error(
        'Conta criada! Verifique sua caixa de entrada para confirmar o e-mail antes de entrar.',
      );
    }

    return fetchOrCreateProfile(signUpData.user);
  },

  async updateProfile(userId: string, input: UpdateProfileInput): Promise<AuthUser> {
    ensureConfigured();
    const normalizedEmail = normalizeEmail(input.email);
    const trimmedName = input.name.trim();

    const { data: currentAuthData, error: userError } = await supabase.auth.getUser();
    if (userError || !currentAuthData.user) {
      throw new Error('Sessão expirada. Faça login novamente.');
    }

    const currentEmail = normalizeEmail(currentAuthData.user.email ?? '');
    const emailChanged = normalizedEmail !== currentEmail;

    const authUpdatePayload: { email?: string; data: { name: string } } = {
      data: { name: trimmedName },
    };
    if (emailChanged) {
      authUpdatePayload.email = normalizedEmail;
    }

    const { data: updatedAuth, error: authUpdateError } =
      await supabase.auth.updateUser(authUpdatePayload);

    if (authUpdateError) {
      throw new Error(
        mapSupabaseError(authUpdateError, 'Não foi possível atualizar seu perfil.'),
      );
    }

    const profilePatch: { name: string; avatar_url?: string | null } = {
      name: trimmedName,
    };
    if (input.avatarUrl !== undefined) {
      const cleanedAvatar = input.avatarUrl.trim();
      if (!cleanedAvatar) {
        profilePatch.avatar_url = null;
      } else if (isLocalImageUri(cleanedAvatar)) {
        const uploaded = await photoService.uploadAvatar(userId, cleanedAvatar);
        profilePatch.avatar_url = uploaded.storagePath;
      }
    }

    const { error: profileError } = await supabase
      .from('profiles')
      .update(profilePatch)
      .eq('id', userId);

    if (profileError) {
      throw new Error(
        mapSupabaseError(profileError, 'Não foi possível salvar os dados do perfil.'),
      );
    }

    return fetchOrCreateProfile(updatedAuth.user ?? currentAuthData.user);
  },

  async recoverPassword(email: string): Promise<void> {
    ensureConfigured();
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail) {
      throw new Error('Informe um e-mail válido.');
    }

    const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail);
    if (error) {
      throw new Error(
        mapSupabaseError(error, 'Não foi possível enviar o e-mail de recuperação.'),
      );
    }
  },

  async logout(): Promise<void> {
    if (!isSupabaseConfigured) {
      return;
    }
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new Error(mapSupabaseError(error, 'Não foi possível encerrar a sessão.'));
    }
  },
};
