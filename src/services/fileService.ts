import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import { generateId } from '@/utils';

const PHOTOS_FOLDER_NAME = 'triply-photos';

function getPhotosDirectory(): Directory {
  const dir = new Directory(Paths.document, PHOTOS_FOLDER_NAME);
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
  return dir;
}

export const fileService = {
  async persistLocalImage(sourceUri: string, prefix = 'img'): Promise<string> {
    if (Platform.OS === 'web' || !sourceUri) {
      return sourceUri;
    }

    try {
      const photosDir = getPhotosDirectory();
      const extensionMatch = sourceUri.match(/\.(jpg|jpeg|png|webp|heic)(?:\?|$)/i);
      const extension = extensionMatch ? extensionMatch[1].toLowerCase() : 'jpg';
      const fileName = `${generateId(prefix)}.${extension}`;

      const sourceFile = new File(sourceUri);
      const destinationFile = new File(photosDir, fileName);
      await sourceFile.copy(destinationFile);
      return destinationFile.uri;
    } catch {
      return sourceUri;
    }
  },

  deleteLocalImage(uri?: string): void {
    if (Platform.OS === 'web' || !uri || !uri.includes(PHOTOS_FOLDER_NAME)) {
      return;
    }

    try {
      const file = new File(uri);
      if (file.exists) {
        file.delete();
      }
    } catch {
      // Ignora erros ao remover arquivos temporários já excluídos
    }
  },
};
