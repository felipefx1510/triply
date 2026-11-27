import { Feather } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useNetworkStatus } from '@/hooks';
import { colors, spacing, typography } from '@/theme';

export function OfflineBanner() {
  const { isOffline } = useNetworkStatus();
  const insets = useSafeAreaInsets();

  if (!isOffline) {
    return null;
  }

  return (
    <View style={[styles.banner, { paddingTop: Math.max(insets.top, spacing.xs) + 4 }]}>
      <Feather name="wifi-off" size={14} color={colors.white} />
      <Text style={styles.text} numberOfLines={1}>
        Você está offline — seus roteiros locais continuam disponíveis
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.warning,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  text: {
    ...typography.caption,
    color: colors.white,
  },
});
