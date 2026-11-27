import { File } from 'expo-file-system';
import { Platform } from 'react-native';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { generateId, mapSupabaseError } from '@/utils';

const SIGNED_URL_TTL_SECONDS = 3600;

function extractExtension(uri: string): string {
  const match = uri.match(/\.(jpg|jpeg|png|webp|heic)(?:\?|$)/i);
  const ext = match ? match[1].toLowerCase() : 'jpg';
  return ext === 'jpeg' ? 'jpg' : ext;
}

function getMimeType(ext: string): string {
  switch (ext) {
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'heic':
      return 'image/heic';
    default:
      return 'image/jpeg';
  }
}

async function readUriAsArrayBuffer(uri: string): Promise<ArrayBuffer> {
  if (Platform.OS === 'web') {
    const response = await fetch(uri);
    return response.arrayBuffer();
  }

  try {
    const file = new File(uri);
    return await file.arrayBuffer();
  } catch {
    const response = await fetch(uri);
    return response.arrayBuffer();
  }
}

function isRelativeStoragePath(value?: string | null): value is string {
  if (!value) {
    return false;
  }
  return (
    !value.startsWith('http://') &&
    !value.startsWith('https://') &&
    !value.startsWith('file://') &&
    !value.startsWith('content://') &&
    !value.startsWith('blob:') &&
    !value.startsWith('data:')
  );
}

export function isLocalImageUri(value?: string | null): boolean {
  if (!value) {
    return false;
  }
  return (
    value.startsWith('file://') ||
    value.startsWith('content://') ||
    value.startsWith('blob:') ||
    value.startsWith('data:')
  );
}

async function listBucketPathsRecursive(
  bucket: 'avatars' | 'trip-photos',
  prefix: string,
): Promise<string[]> {
  const { data, error } = await supabase.storage.from(bucket).list(prefix, {
    limit: 100,
  });

  if (error || !data || data.length === 0) {
    return [];
  }

  const paths: string[] = [];
  for (const item of data) {
    const fullPath = prefix ? `${prefix}/${item.name}` : item.name;
    if (item.id === null) {
      const nested = await listBucketPathsRecursive(bucket, fullPath);
      paths.push(...nested);
    } else {
      paths.push(fullPath);
    }
  }
  return paths;
}

export const photoService = {
  async uploadTripPhoto(
    userId: string,
    tripId: string,
    localUri: string,
  ): Promise<{ storagePath: string; signedUrl: string }> {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase não configurado.');
    }

    const ext = extractExtension(localUri);
    const storagePath = `${userId}/${tripId}/${generateId('photo')}.${ext}`;
    const arrayBuffer = await readUriAsArrayBuffer(localUri);

    const { error: uploadError } = await supabase.storage
      .from('trip-photos')
      .upload(storagePath, arrayBuffer, {
        contentType: getMimeType(ext),
        upsert: false,
      });

    if (uploadError) {
      throw new Error(
        mapSupabaseError(uploadError, 'Não foi possível enviar a foto para a nuvem.'),
      );
    }

    const { data: signedData } = await supabase.storage
      .from('trip-photos')
      .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS);

    return {
      storagePath,
      signedUrl: signedData?.signedUrl ?? localUri,
    };
  },

  async uploadAvatar(
    userId: string,
    localUri: string,
  ): Promise<{ storagePath: string; signedUrl: string }> {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase não configurado.');
    }

    const ext = extractExtension(localUri);
    const storagePath = `${userId}/avatar_${Date.now()}.${ext}`;
    const arrayBuffer = await readUriAsArrayBuffer(localUri);

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(storagePath, arrayBuffer, {
        contentType: getMimeType(ext),
        upsert: true,
      });

    if (uploadError) {
      throw new Error(
        mapSupabaseError(uploadError, 'Não foi possível enviar a foto de perfil.'),
      );
    }

    const { data: signedData } = await supabase.storage
      .from('avatars')
      .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS);

    return {
      storagePath,
      signedUrl: signedData?.signedUrl ?? localUri,
    };
  },

  async getSignedAvatarUrl(avatarPath?: string | null): Promise<string | undefined> {
    if (!avatarPath) {
      return undefined;
    }

    if (!isRelativeStoragePath(avatarPath)) {
      return avatarPath;
    }

    const { data, error } = await supabase.storage
      .from('avatars')
      .createSignedUrl(avatarPath, SIGNED_URL_TTL_SECONDS);

    if (error || !data?.signedUrl) {
      return undefined;
    }

    return data.signedUrl;
  },

  async deleteTripPhoto(storagePath?: string): Promise<void> {
    if (!isSupabaseConfigured || !isRelativeStoragePath(storagePath)) {
      return;
    }

    await supabase.storage.from('trip-photos').remove([storagePath]);
  },

  async deleteAllUserFiles(userId: string): Promise<void> {
    if (!isSupabaseConfigured || !userId) {
      return;
    }

    const buckets: Array<'avatars' | 'trip-photos'> = ['avatars', 'trip-photos'];
    for (const bucket of buckets) {
      const files = await listBucketPathsRecursive(bucket, userId);
      if (files.length > 0) {
        await supabase.storage.from(bucket).remove(files);
      }
    }
  },
};
