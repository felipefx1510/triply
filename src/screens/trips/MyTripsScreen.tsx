import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { EmptyState, ScreenContainer, TripCard } from '@/components';
import { useTrips } from '@/hooks';
import { MainTabScreenProps } from '@/navigation/types';
import { colors, radii, shadows, spacing, typography } from '@/theme';

type TripFilter = 'upcoming' | 'past';

export function MyTripsScreen({ navigation }: MainTabScreenProps<'MyTrips'>) {
  const { upcomingTrips, pastTrips } = useTrips();
  const [filter, setFilter] = useState<TripFilter>('upcoming');

  const activeTrips = filter === 'upcoming' ? upcomingTrips : pastTrips;

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Minhas viagens</Text>
          <Text style={styles.subtitle}>
            Acompanhe seus roteiros futuros e memórias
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

      <View style={styles.segmentedWrapper}>
        <View style={styles.segmented}>
          <Pressable
            onPress={() => setFilter('upcoming')}
            style={[
              styles.segmentItem,
              filter === 'upcoming' && styles.segmentItemActive,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                filter === 'upcoming' && styles.segmentTextActive,
              ]}
            >
              Próximas ({upcomingTrips.length})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setFilter('past')}
            style={[
              styles.segmentItem,
              filter === 'past' && styles.segmentItemActive,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                filter === 'past' && styles.segmentTextActive,
              ]}
            >
              Passadas ({pastTrips.length})
            </Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={activeTrips}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => (
          <TripCard
            trip={item}
            variant="vertical"
            onPress={() =>
              navigation.navigate('TripDetails', { tripId: item.id })
            }
          />
        )}
        ListEmptyComponent={
          filter === 'upcoming' ? (
            <EmptyState
              icon="briefcase"
              title="Nenhuma viagem planejada"
              description="Crie sua primeira viagem para organizar datas, orçamento e roteiro diário."
              actionLabel="Planejar primeira viagem"
              onActionPress={() => navigation.navigate('CreateTrip')}
            />
          ) : (
            <EmptyState
              icon="clock"
              title="Nenhuma viagem passada"
              description="Suas viagens concluídas aparecerão aqui como histórico de memórias."
            />
          )
        }
      />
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
    paddingBottom: spacing.md,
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
  segmentedWrapper: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    padding: 4,
    borderRadius: radii.lg,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentItemActive: {
    backgroundColor: colors.surface,
    ...shadows.soft,
  },
  segmentText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  segmentTextActive: {
    color: colors.primary,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },
  separator: {
    height: spacing.lg,
  },
});
