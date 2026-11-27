import { Feather } from '@expo/vector-icons';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  Avatar,
  Button,
  DestinationCard,
  NextTripCard,
  ScreenContainer,
  SearchBar,
  SectionHeader,
  TripCard,
} from '@/components';
import { DESTINATIONS } from '@/data';
import { useAuth, useTrips } from '@/hooks';
import { MainTabScreenProps } from '@/navigation/types';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import { getFirstName, getGreeting } from '@/utils';

export function HomeScreen({ navigation }: MainTabScreenProps<'Home'>) {
  const { user } = useAuth();
  const { nextTrip, upcomingTrips } = useTrips();

  const greeting = getGreeting();
  const firstName = getFirstName(user?.name ?? 'Viajante');
  const featuredDestinations = DESTINATIONS.filter((item) => item.featured);
  const secondaryTrips = nextTrip
    ? upcomingTrips.filter((trip) => trip.id !== nextTrip.id)
    : upcomingTrips;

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

        {nextTrip ? (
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
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            ItemSeparatorComponent={() => <View style={styles.horizontalGap} />}
            renderItem={({ item }) => (
              <TripCard
                trip={item}
                variant="horizontal"
                onPress={() =>
                  navigation.navigate('TripDetails', { tripId: item.id })
                }
              />
            )}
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
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
          ItemSeparatorComponent={() => <View style={styles.horizontalGap} />}
          renderItem={({ item }) => (
            <DestinationCard
              destination={item}
              variant="featured"
              onPress={() =>
                navigation.navigate('DestinationDetails', { destinationId: item.id })
              }
            />
          )}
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
    width: spacing.md,
  },
});
