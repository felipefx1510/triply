import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radii, spacing, typography } from '@/theme';
import { TripPhoto } from '@/types';

export interface PhotoViewerModalProps {
  photo: TripPhoto | null;
  onClose: () => void;
  onDelete: (photo: TripPhoto) => void;
}

function formatPhotoDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

export function PhotoViewerModal({
  photo,
  onClose,
  onDelete,
}: PhotoViewerModalProps) {
  const insets = useSafeAreaInsets();

  if (!photo) {
    return null;
  }

  const hasGeo =
    typeof photo.latitude === 'number' && typeof photo.longitude === 'number';

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.topBar,
            { paddingTop: Math.max(insets.top, spacing.md) + spacing.sm },
          ]}
        >
          <Pressable
            onPress={onClose}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Fechar visualização"
            style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
          >
            <Feather name="x" size={20} color={colors.white} />
          </Pressable>

          <Pressable
            onPress={() => onDelete(photo)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Excluir foto"
            style={({ pressed }) => [
              styles.actionBtn,
              styles.deleteBtn,
              pressed && styles.pressed,
            ]}
          >
            <Feather name="trash-2" size={18} color={colors.white} />
          </Pressable>
        </View>

        <View style={styles.imageContainer}>
          <Image
            source={{ uri: photo.uri }}
            style={styles.fullImage}
            contentFit="contain"
          />
        </View>

        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, spacing.lg) + spacing.sm },
          ]}
        >
          {photo.caption ? (
            <Text style={styles.caption}>{photo.caption}</Text>
          ) : null}

          <View style={styles.metaRow}>
            <Feather name="clock" size={13} color={colors.primarySoft} />
            <Text style={styles.metaText}>{formatPhotoDate(photo.createdAt)}</Text>
          </View>

          {hasGeo ? (
            <View style={styles.metaRow}>
              <Feather name="map-pin" size={13} color={colors.primarySoft} />
              <Text style={styles.metaText}>
                GPS: {photo.latitude?.toFixed(4)}, {photo.longitude?.toFixed(4)}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 22, 27, 0.96)',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  actionBtn: {
    width: 42,
    height: 42,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtn: {
    backgroundColor: 'rgba(214,69,69,0.75)',
  },
  pressed: {
    opacity: 0.78,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  fullImage: {
    width: '100%',
    height: '100%',
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.xs + 2,
  },
  caption: {
    ...typography.bodyMedium,
    color: colors.white,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    ...typography.caption,
    color: colors.primarySoft,
  },
});
