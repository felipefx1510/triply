import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii } from '@/theme';
import { TripPhoto } from '@/types';

export interface PhotoThumbProps {
  photo: TripPhoto;
  size: number;
  onPress: (photo: TripPhoto) => void;
}

export const PhotoThumb = memo(function PhotoThumb({
  photo,
  size,
  onPress,
}: PhotoThumbProps) {
  const hasGeo =
    typeof photo.latitude === 'number' && typeof photo.longitude === 'number';

  return (
    <Pressable
      onPress={() => onPress(photo)}
      accessibilityRole="imagebutton"
      accessibilityLabel={photo.caption ?? 'Abrir foto da viagem'}
      style={({ pressed }) => [
        styles.wrapper,
        { width: size, height: size },
        pressed && styles.pressed,
      ]}
    >
      <Image
        source={{ uri: photo.uri }}
        style={styles.image}
        contentFit="cover"
        transition={180}
      />

      {hasGeo ? (
        <View style={styles.geoBadge}>
          <Feather name="map-pin" size={10} color={colors.white} />
        </View>
      ) : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  geoBadge: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    width: 20,
    height: 20,
    borderRadius: radii.full,
    backgroundColor: 'rgba(16,43,53,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.82,
  },
});
