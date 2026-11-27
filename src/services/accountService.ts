import { TERMS_VERSION } from '@/data';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { mapSupabaseError } from '@/utils';

import { notificationService } from './notificationService';
import { photoService } from './photoService';
import { storage, STORAGE_KEYS } from './storage';

export const accountService = {
  async acceptTerms(userId: string): Promise<string> {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase não configurado.');
    }

    const acceptedAt = new Date().toISOString();
    const { error } = await supabase
      .from('profiles')
      .update({
        terms_accepted_at: acceptedAt,
        terms_version: TERMS_VERSION,
      })
      .eq('id', userId);

    if (error) {
      throw new Error(
        mapSupabaseError(error, 'Não foi possível registrar o aceite dos termos.'),
      );
    }

    return acceptedAt;
  },

  async deleteAccount(userId: string): Promise<void> {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase não configurado.');
    }

    // 1. Remove arquivos do usuário no Supabase Storage (avatars e trip-photos)
    await photoService.deleteAllUserFiles(userId);

    // 2. Exclui o usuário em auth.users (ON DELETE CASCADE apaga profiles, trips e filhos)
    const { error } = await supabase.rpc('delete_user');
    if (error) {
      throw new Error(
        mapSupabaseError(
          error,
          'Não foi possível excluir sua conta. Tente novamente.',
        ),
      );
    }

    // 3. Limpa lembretes locais, sessão e preferências do dispositivo
    await notificationService.cancelAllReminders().catch(() => {});
    await supabase.auth.signOut().catch(() => {});
    await storage.removeItem(STORAGE_KEYS.SETTINGS).catch(() => {});
  },
};
