import { Feather } from '@expo/vector-icons';
import React, { useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  Avatar,
  Button,
  DESTINATION_CARD_FEATURED_WIDTH,
  DestinationCard,
  NextTripCard,
  ScreenContainer,
  SearchBar,
  SectionHeader,
  TRIP_CARD_HORIZONTAL_WIDTH,
  TripCard,
} from '@/components';
import { DESTINATIONS } from '@/data';
import { useAuth, useTrips } from '@/hooks';
import { MainTabScreenProps } from '@/navigation/types';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import { Destination, Trip } from '@/types';
import { getFirstName, getGreeting } from '@/utils';

const HORIZONTAL_GAP = spacing.md;

function HorizontalSeparator() {
  return <View style={styles.horizontalGap} />;
}

const tripKeyExtractor = (item: Trip) => item.id;
const destinationKeyExtractor = (item: Destination) => item.id;

const getTripItemLayout = (
  _: ArrayLike<Trip> | null | undefined,
  index: number,
) => ({
  length: TRIP_CARD_HORIZONTAL_WIDTH,
  offset: (TRIP_CARD_HORIZONTAL_WIDTH + HORIZONTAL_GAP) * index,
  index,
});

const getDestinationItemLayout = (
  _: ArrayLike<Destination> | null | undefined,
  index: number,
) => ({
  length: DESTINATION_CARD_FEATURED_WIDTH,
  offset: (DESTINATION_CARD_FEATURED_WIDTH + HORIZONTAL_GAP) * index,
  index,
});

export function HomeScreen({ navigation }: MainTabScreenProps<'Home'>) {
  const { user } = useAuth();
  const { nextTrip, upcomingTrips, isLoading, error, refreshTrips } = useTrips();

  const greeting = getGreeting();
  const firstName = getFirstName(user?.name ?? 'Viajante');

  const featuredDestinations = useMemo(
    () => DESTINATIONS.filter((item) => item.featured),
    [],
  );

  const secondaryTrips = useMemo(
    () =>
      nextTrip
        ? upcomingTrips.filter((trip) => trip.id !== nextTrip.id)
        : upcomingTrips,
    [nextTrip, upcomingTrips],
  );

  const renderTripItem = useCallback(
    ({ item }: { item: Trip }) => (
      <TripCard
        trip={item}
        variant="horizontal"
        onPress={() => navigation.navigate('TripDetails', { tripId: item.id })}
      />
    ),
    [navigation],
  );

  const renderDestinationItem = useCallback(
    ({ item }: { item: Destination }) => (
      <DestinationCard
        destination={item}
        variant="featured"
        onPress={() =>
          navigation.navigate('DestinationDetails', { destinationId: item.id })
        }
      />
    ),
    [navigation],
  );

  return (
    <ScreenContainer scroll contentContainerStyle={styles.content}>
      <View style={styles.padded}>
        <View style={styles.header}>
          <View style={styles.greetingCol}>
            <Text style={styles.greetingEyebrow}>{greeting},</Text>
            <Text style={styles.greetingName} numberOfLines={1}>
              {firstName}
            </Text>
          </View>

          <Avatar
            name={user?.name ?? 'Viajante'}
            imageUrl={user?.avatarUrl}
            size={46}
            onPress={() => navigation.navigate('Profile')}
          />
        </View>

        <SearchBar
          placeholder="Buscar destinos ou cidades..."
          onPress={() => navigation.navigate('Explore')}
          style={styles.searchBar}
        />

        {error ? (
          <View style={styles.errorCard}>
            <View style={styles.errorHeader}>
              <Feather name="alert-triangle" size={18} color={colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
            <Button
              title="Tentar novamente"
              variant="outline"
              size="sm"
              leftIcon="refresh-cw"
              onPress={refreshTrips}
              loading={isLoading}
              fullWidth
            />
          </View>
        ) : isLoading && !nextTrip ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.loadingText}>Sincronizando suas viagens...</Text>
          </View>
        ) : nextTrip ? (
          <NextTripCard
            trip={nextTrip}
            onPress={() =>
              navigation.navigate('TripDetails', { tripId: nextTrip.id })
            }
          />
        ) : (
          <View style={styles.emptyHeroCard}>
            <View style={styles.emptyHeroIcon}>
              <Feather name="compass" size={24} color={colors.primary} />
            </View>
            <Text style={styles.emptyHeroTitle}>
              Sua próxima aventura começa aqui
            </Text>
            <Text style={styles.emptyHeroSubtitle}>
              Escolha um destino, defina as datas e organize seu roteiro dia a dia.
            </Text>
            <Button
              title="Planejar primeira viagem"
              leftIcon="plus"
              onPress={() => navigation.navigate('CreateTrip')}
              fullWidth
            />
          </View>
        )}

        <Pressable
          onPress={() => navigation.navigate('CreateTrip')}
          style={({ pressed }) => [styles.quickCta, pressed && styles.pressed]}
        >
          <View style={styles.quickCtaIcon}>
            <Feather name="plus" size={20} color={colors.white} />
          </View>
          <View style={styles.quickCtaText}>
            <Text style={styles.quickCtaTitle}>Criar nova viagem</Text>
            <Text style={styles.quickCtaSubtitle}>
              Defina destino, datas, viajantes e orçamento
            </Text>
          </View>
          <Feather name="chevron-right" size={20} color={colors.primary} />
        </Pressable>
      </View>

      {secondaryTrips.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader
            title="Viagens planejadas"
            subtitle={`${upcomingTrips.length} ${
              upcomingTrips.length === 1 ? 'viagem futura' : 'viagens futuras'
            }`}
            actionLabel="Ver todas"
            onActionPress={() => navigation.navigate('MyTrips')}
            style={styles.padded}
          />

          <FlatList
            horizontal
            data={secondaryTrips}
            keyExtractor={tripKeyExtractor}
            renderItem={renderTripItem}
            getItemLayout={getTripItemLayout}
            initialNumToRender={4}
            maxToRenderPerBatch={4}
            windowSize={5}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            ItemSeparatorComponent={HorizontalSeparator}
          />
        </View>
      ) : null}

      <View style={styles.section}>
        <SectionHeader
          title="Destinos populares"
          subtitle="Inspire-se para o próximo roteiro"
          actionLabel="Explorar"
          onActionPress={() => navigation.navigate('Explore')}
          style={styles.padded}
        />

        <FlatList
          horizontal
          data={featuredDestinations}
          keyExtractor={destinationKeyExtractor}
          renderItem={renderDestinationItem}
          getItemLayout={getDestinationItemLayout}
          initialNumToRender={4}
          maxToRenderPerBatch={4}
          windowSize={5}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
          ItemSeparatorComponent={HorizontalSeparator}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
  },
  padded: {
    paddingHorizontal: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  greetingCol: {
    flex: 1,
  },
  greetingEyebrow: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  greetingName: {
    ...typography.display,
    color: colors.text,
  },
  searchBar: {
    marginBottom: spacing.lg,
  },
  errorCard: {
    backgroundColor: colors.dangerSoft,
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  errorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    flex: 1,
  },
  loadingCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  loadingText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  emptyHeroCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: spacing.sm + 2,
    ...shadows.soft,
  },
  emptyHeroIcon: {
    width: 54,
    height: 54,
    borderRadius: radii.full,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyHeroTitle: {
    ...typography.h2,
    color: colors.text,
    textAlign: 'center',
  },
  emptyHeroSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  quickCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primarySoft,
    borderRadius: radii.xl,
    padding: spacing.md + 2,
    marginTop: spacing.lg,
  },
  quickCtaIcon: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickCtaText: {
    flex: 1,
  },
  quickCtaTitle: {
    ...typography.h3,
    color: colors.primary,
  },
  quickCtaSubtitle: {
    ...typography.caption,
    color: colors.primaryLight,
    marginTop: 1,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  section: {
    gap: spacing.md,
  },
  horizontalList: {
    paddingHorizontal: spacing.lg,
  },
  horizontalGap: {
    width: HORIZONTAL_GAP,
  },
});
