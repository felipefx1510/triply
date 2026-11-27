import React, { createElement } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

import { MiniDestinationMapProps } from './types';

export function MiniDestinationMap({
  coordinates,
  title,
}: MiniDestinationMapProps) {
  const delta = 0.25;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${coordinates.longitude - delta}%2C${coordinates.latitude - delta}%2C${coordinates.longitude + delta}%2C${coordinates.latitude + delta}&layer=mapnik&marker=${coordinates.latitude}%2C${coordinates.longitude}`;

  return (
    <View style={styles.miniMap} pointerEvents="none">
      {createElement('iframe', {
        title: title ?? 'Mapa do destino',
        src,
        style: {
          border: 0,
          width: '100%',
          height: '100%',
        },
        loading: 'lazy',
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  miniMap: {
    width: '100%',
    height: 150,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
});
