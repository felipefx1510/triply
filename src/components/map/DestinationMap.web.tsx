import React, { createElement } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, radii, shadows, spacing, typography } from '@/theme';

import { DestinationMapProps } from './types';

function buildOsmEmbedUrl(latitude: number, longitude: number, delta = 0.25): string {
  const minLon = longitude - delta;
  const minLat = latitude - delta;
  const maxLon = longitude + delta;
  const maxLat = latitude + delta;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${minLon}%2C${minLat}%2C${maxLon}%2C${maxLat}&layer=mapnik&marker=${latitude}%2C${longitude}`;
}

export function DestinationMap({
  destinations,
  selectedDestination,
  focusCoords,
  onSelectDestination,
}: DestinationMapProps) {
  const activeCoords = focusCoords ??
    selectedDestination?.coordinates ?? { latitude: -15.7939, longitude: -47.8828 };

  const embedUrl = buildOsmEmbedUrl(
    activeCoords.latitude,
    activeCoords.longitude,
    focusCoords ? 0.15 : 0.35,
  );

  return (
    <View style={styles.container}>
      {createElement('iframe', {
        title: 'Mapa de destinos Triply',
        src: embedUrl,
        style: {
          border: 0,
          width: '100%',
          height: '100%',
        },
        loading: 'lazy',
      })}

      <View style={styles.selectorOverlay}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.selectorList}
        >
          {destinations.map((destination) => {
            const isSelected = selectedDestination?.id === destination.id;
            return (
              <Pressable
                key={destination.id}
                onPress={() => onSelectDestination(destination)}
                style={[
                  styles.pinChip,
                  isSelected && styles.pinChipSelected,
                ]}
              >
                <Text
                  style={[
                    styles.pinChipText,
                    isSelected && styles.pinChipTextSelected,
                  ]}
                  numberOfLines={1}
                >
                  {destination.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.surfaceMuted,
  },
  selectorOverlay: {
    position: 'absolute',
    top: 72,
    left: 0,
    right: 0,
  },
  selectorList: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  pinChip: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.soft,
  },
  pinChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pinChipText: {
    ...typography.caption,
    color: colors.text,
  },
  pinChipTextSelected: {
    color: colors.white,
  },
});
