import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Button,
  Card,
  EmptyState,
  ScreenContainer,
  TripInfoItem,
} from '@/components';
import { getDestinationById, LOGIN_HERO_IMAGE } from '@/data';
import { useTripReminder, useTrips } from '@/hooks';
import { AppStackScreenProps } from '@/navigation/types';
import { colors, radii, spacing, typography } from '@/theme';
import {
  formatCountdownLabel,
  formatCurrency,
  formatCurrencyCompact,
  formatDateRange,
  getTripDurationDays,
} from '@/utils';

export function TripDetailsScreen({
  navigation,
  route,
}: AppStackScreenProps<'TripDetails'>) {
  const insets = useSafeAreaInsets();
  const { getTripById, deleteTrip } = useTrips();
  const { cancelForTrip } = useTripReminder();
  const trip = getTripById(route.params.tripId);

  if (!trip) {
    return (
      <ScreenContainer padded edges={['top', 'bottom']}>
        <EmptyState
          icon="alert-circle"
          title="Viagem não encontrada"
          description="Esta viagem pode ter sido removida ou não está mais disponível."
          actionLabel="Voltar"
          onActionPress={() => navigation.goBack()}
          style={styles.notFound}
        />
      </ScreenContainer>
    );
  }

  const destination = getDestinationById(trip.destinationId);
  const durationDays = getTripDurationDays(trip.startDate, trip.endDate);
  const countdown = formatCountdownLabel(trip.startDate, trip.endDate);
  const budgetPerPersonDay =
    trip.budget > 0 ? trip.budget / (durationDays * Math.max(1, trip.travelers)) : 0;

  const totalActivities = trip.itinerary.reduce(
    (sum, day) => sum + day.activities.length,
    0,
  );
  const totalSpent = trip.expenses.reduce((sum, item) => sum + item.amount, 0);
  const previewActivities = trip.itinerary
    .flatMap((day) =>
      day.activities.map((activity) => ({
        ...activity,
        dayNumber: day.dayNumber,
      })),
    )
    .slice(0, 3);

  const handleDeleteTrip = () => {
    Alert.alert(
      'Excluir viagem',
      `Tem certeza de que deseja excluir "${trip.name}"? Todo o roteiro desta viagem será removido.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            await cancelForTrip(trip.notificationId).catch(() => {});
            await deleteTrip(trip.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, spacing.xl) + spacing.md }}
      >
        <View style={[styles.hero, { paddingTop: insets.top + spacing.md }]}>
          <Image
            source={destination?.image ?? LOGIN_HERO_IMAGE}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={240}
          />
          <LinearGradient
            colors={['rgba(16,43,53,0.45)', 'rgba(16,43,53,0.2)', 'rgba(16,43,53,0.92)']}
            style={StyleSheet.absoluteFill}
          />

          <View style={styles.heroTopBar}>
            <Pressable
              onPress={() => navigation.goBack()}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Voltar"
              style={({ pressed }) => [styles.heroBackButton, pressed && styles.pressed]}
            >
              <Feather name="arrow-left" size={20} color={colors.white} />
            </Pressable>

            <View style={styles.heroRightActions}>
              <View style={styles.countdownPill}>
                <Feather name="clock" size={12} color={colors.primary} />
                <Text style={styles.countdownText}>{countdown}</Text>
              </View>
              <Pressable
                onPress={() => navigation.navigate('EditTrip', { tripId: trip.id })}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Editar viagem"
                style={({ pressed }) => [styles.heroBackButton, pressed && styles.pressed]}
              >
                <Feather name="edit-2" size={18} color={colors.white} />
              </Pressable>
            </View>
          </View>

          <View style={styles.heroBottom}>
            <Text style={styles.tripTitle}>{trip.name}</Text>
            <View style={styles.locationRow}>
              <Feather name="map-pin" size={14} color={colors.primarySoft} />
              <Text style={styles.locationText}>
                {destination
                  ? `${destination.name} • ${destination.location}`
                  : trip.destinationId}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.hubShortcuts}>
            <Pressable
              onPress={() =>
                navigation.navigate('TripHub', {
                  tripId: trip.id,
                  initialTab: 'ItineraryTab',
                })
              }
              accessibilityRole="button"
              accessibilityLabel="Abrir roteiro da viagem"
              style={({ pressed }) => [styles.hubShortcutItem, pressed && styles.pressed]}
            >
              <Feather name="map" size={18} color={colors.primary} />
              <Text style={styles.hubShortcutLabel}>Roteiro</Text>
              <Text style={styles.hubShortcutMeta}>{totalActivities}</Text>
            </Pressable>

            <Pressable
              onPress={() =>
                navigation.navigate('TripHub', {
                  tripId: trip.id,
                  initialTab: 'ExpensesTab',
                })
              }
              accessibilityRole="button"
              accessibilityLabel="Abrir gastos da viagem"
              style={({ pressed }) => [styles.hubShortcutItem, pressed && styles.pressed]}
            >
              <Feather name="credit-card" size={18} color={colors.primary} />
              <Text style={styles.hubShortcutLabel}>Gastos</Text>
              <Text style={styles.hubShortcutMeta}>{trip.expenses.length}</Text>
            </Pressable>

            <Pressable
              onPress={() =>
                navigation.navigate('TripHub', {
                  tripId: trip.id,
                  initialTab: 'ChecklistTab',
                })
              }
              accessibilityRole="button"
              accessibilityLabel="Abrir checklist de bagagem"
              style={({ pressed }) => [styles.hubShortcutItem, pressed && styles.pressed]}
            >
              <Feather name="check-square" size={18} color={colors.primary} />
              <Text style={styles.hubShortcutLabel}>Bagagem</Text>
              <Text style={styles.hubShortcutMeta}>{trip.checklist.length}</Text>
            </Pressable>

            <Pressable
              onPress={() =>
                navigation.navigate('TripHub', {
                  tripId: trip.id,
                  initialTab: 'PhotosTab',
                })
              }
              accessibilityRole="button"
              accessibilityLabel="Abrir diário de fotos"
              style={({ pressed }) => [styles.hubShortcutItem, pressed && styles.pressed]}
            >
              <Feather name="camera" size={18} color={colors.primary} />
              <Text style={styles.hubShortcutLabel}>Fotos</Text>
              <Text style={styles.hubShortcutMeta}>{trip.photos.length}</Text>
            </Pressable>
          </View>

          <View style={styles.grid}>
            <TripInfoItem
              icon="calendar"
              label="Período"
              value={formatDateRange(trip.startDate, trip.endDate)}
              style={styles.gridItem}
            />
            <TripInfoItem
              icon="clock"
              label="Duração"
              value={`${durationDays} ${durationDays === 1 ? 'dia' : 'dias'}`}
              helper={`${trip.itinerary.length} dias no roteiro`}
              style={styles.gridItem}
            />
            <TripInfoItem
              icon="users"
              label="Viajantes"
              value={`${trip.travelers} ${trip.travelers === 1 ? 'pessoa' : 'pessoas'}`}
              style={styles.gridItem}
            />
            <TripInfoItem
              icon="credit-card"
              label="Orçamento"
              value={formatCurrency(trip.budget)}
              helper={
                totalSpent > 0
                  ? `Gasto: ${formatCurrencyCompact(totalSpent)}`
                  : `~${formatCurrencyCompact(budgetPerPersonDay)}/pessoa/dia`
              }
              style={styles.gridItem}
            />
          </View>

          {trip.description ? (
            <Card style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Notas da viagem</Text>
              <Text style={styles.descriptionText}>{trip.description}</Text>
            </Card>
          ) : null}

          {destination?.highlights && destination.highlights.length > 0 ? (
            <Card style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Destaques do destino</Text>
              <View style={styles.highlightsWrap}>
                {destination.highlights.map((highlight) => (
                  <View key={highlight} style={styles.highlightChip}>
                    <Feather name="star" size={12} color={colors.primary} />
                    <Text style={styles.highlightText}>{highlight}</Text>
                  </View>
                ))}
              </View>
            </Card>
          ) : null}

          <Card style={styles.sectionCard}>
            <View style={styles.itineraryHeader}>
              <View>
                <Text style={styles.sectionTitle}>Roteiro da viagem</Text>
                <Text style={styles.itinerarySubtitle}>
                  {totalActivities}{' '}
                  {totalActivities === 1
                    ? 'atividade planejada'
                    : 'atividades planejadas'}
                </Text>
              </View>
              <View style={styles.dayCountPill}>
                <Text style={styles.dayCountText}>{trip.itinerary.length} dias</Text>
              </View>
            </View>

            {previewActivities.length > 0 ? (
              <View style={styles.previewList}>
                {previewActivities.map((activity) => (
                  <View key={activity.id} style={styles.previewRow}>
                    <View style={styles.previewBadge}>
                      <Text style={styles.previewBadgeText}>D{activity.dayNumber}</Text>
                    </View>
                    <View style={styles.previewContent}>
                      <Text style={styles.previewTitle} numberOfLines={1}>
                        {activity.time} — {activity.title}
                      </Text>
                      <Text style={styles.previewLocation} numberOfLines={1}>
                        {activity.location}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyPreviewText}>
                Nenhuma atividade adicionada ainda. Comece a organizar seus passeios por dia.
              </Text>
            )}

            <Button
              title={totalActivities > 0 ? 'Ver e editar roteiro' : 'Montar roteiro'}
              leftIcon="map"
              rightIcon="arrow-right"
              onPress={() =>
                navigation.navigate('TripHub', {
                  tripId: trip.id,
                  initialTab: 'ItineraryTab',
                })
              }
              fullWidth
              size="lg"
            />
          </Card>

          <Button
            title="Excluir viagem"
            variant="danger"
            leftIcon="trash-2"
            onPress={handleDeleteTrip}
            fullWidth
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  notFound: {
    flex: 1,
  },
  hero: {
    height: 300,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    justifyContent: 'space-between',
    backgroundColor: colors.primary,
  },
  heroTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  hubShortcuts: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  hubShortcutItem: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    gap: 4,
  },
  hubShortcutLabel: {
    ...typography.caption,
    color: colors.text,
  },
  hubShortcutMeta: {
    ...typography.caption,
    fontSize: 11,
    color: colors.textSecondary,
  },
  heroBackButton: {
    width: 42,
    height: 42,
    borderRadius: radii.full,
    backgroundColor: 'rgba(16,43,53,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
  countdownPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.full,
  },
  countdownText: {
    ...typography.caption,
    color: colors.primary,
  },
  heroBottom: {
    gap: spacing.xs,
  },
  tripTitle: {
    ...typography.display,
    color: colors.white,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationText: {
    ...typography.body,
    color: colors.primarySoft,
    flex: 1,
  },
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.lg,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  gridItem: {
    width: '47.5%',
    flexGrow: 1,
  },
  sectionCard: {
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.text,
  },
  descriptionText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  highlightsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  highlightChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.full,
  },
  highlightText: {
    ...typography.caption,
    color: colors.text,
  },
  itineraryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itinerarySubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  dayCountPill: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.full,
  },
  dayCountText: {
    ...typography.caption,
    color: colors.primary,
  },
  previewList: {
    gap: spacing.sm + 2,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    backgroundColor: colors.background,
    padding: spacing.sm + 2,
    borderRadius: radii.md,
  },
  previewBadge: {
    width: 34,
    height: 34,
    borderRadius: radii.sm,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewBadgeText: {
    ...typography.caption,
    color: colors.white,
  },
  previewContent: {
    flex: 1,
  },
  previewTitle: {
    ...typography.bodySmall,
    fontFamily: typography.bodyMedium.fontFamily,
    color: colors.text,
  },
  previewLocation: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  emptyPreviewText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
});
