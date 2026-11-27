import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components';
import { MyTripsTopTabs } from '@/navigation/MyTripsTopTabs';
import { MainTabScreenProps } from '@/navigation/types';
import { colors, radii, shadows, spacing, typography } from '@/theme';

export function MyTripsScreen({ navigation }: MainTabScreenProps<'MyTrips'>) {
  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Minhas viagens</Text>
          <Text style={styles.subtitle}>
            Deslize entre seus roteiros futuros e memórias
          </Text>
        </View>

        <Pressable
          onPress={() => navigation.navigate('CreateTrip')}
          accessibilityRole="button"
          accessibilityLabel="Criar nova viagem"
          style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
        >
          <Feather name="plus" size={20} color={colors.white} />
        </Pressable>
      </View>

      <View style={styles.tabsContainer}>
        <MyTripsTopTabs />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...typography.display,
    color: colors.text,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.soft,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
  tabsContainer: {
    flex: 1,
  },
});
