import { Image } from 'expo-image';
import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { colors, radii, typography } from '@/theme';
import { getInitials } from '@/utils';

export interface AvatarProps {
  name: string;
  imageUrl?: string;
  size?: number;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

const SAFE_IMAGE_URI = /^https?:\/\//i;

export function Avatar({ name, imageUrl, size = 44, onPress, style }: AvatarProps) {
  const initials = getInitials(name);
  const fontSize = Math.round(size * 0.36);
  const hasSafeImage = Boolean(imageUrl && SAFE_IMAGE_URI.test(imageUrl.trim()));

  const content = hasSafeImage ? (
    <Image
      source={{ uri: imageUrl!.trim() }}
      style={{ width: size, height: size, borderRadius: radii.full }}
      contentFit="cover"
      transition={200}
    />
  ) : (
    <View
      style={[
        styles.fallback,
        { width: size, height: size, borderRadius: radii.full },
      ]}
    >
      <Text style={[styles.initials, { fontSize }]}>{initials}</Text>
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Abrir perfil de ${name}`}
        style={({ pressed }) => [pressed && styles.pressed, style]}
      >
        {content}
      </Pressable>
    );
  }

  return <View style={style}>{content}</View>;
}

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  initials: {
    ...typography.button,
    color: colors.primary,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
});
