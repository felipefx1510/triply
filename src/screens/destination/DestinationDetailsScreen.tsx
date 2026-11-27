import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Button,
  Card,
  EmptyState,
  ScreenContainer,
  TripInfoItem,
} from '@/components';
import { DESTINATION_CATEGORIES, getDestinationById } from '@/data';
import { useLocation } from '@/hooks';
import { AppStackScreenProps } from '@/navigation/types';
import { colors, radii, spacing, typography } from '@/theme';
import {
  calculateDistanceKm,
  formatCurrencyCompact,
  formatDistance,
} from '@/utils';

export function DestinationDetailsScreen({
  navigation,
  route,
}: AppStackScreenProps<'DestinationDetails'>) {
  const insets = useSafeAreaInsets();
  const { coords } = useLocation(true);
  const destination = getDestinationById(route.params.destinationId);

  if (!destination) {
    return (
      <ScreenContainer padded edges={['top', 'bottom']}>
        <EmptyState
          icon="map-pin"
          title="Destino não encontrado"
          description="Não foi possível carregar os detalhes deste destino."
          actionLabel="Voltar"
          onActionPress={() => navigation.goBack()}
          style={styles.center}
        />
      </ScreenContainer>
    );
  }

  const categoryLabel =
    DESTINATION_CATEGORIES.find((cat) => cat.id === destination.category)?.label ??
    destination.category;

  const distanceLabel = coords
    ? formatDistance(calculateDistanceKm(coords, destination.coordinates))
    : null;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: Math.max(insets.bottom, spacing.xl) + spacing.md,
        }}
      >
        <View style={[styles.hero, { paddingTop: insets.top + spacing.md }]}>
          <Image
            source={destination.image}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={240}
          />
          <LinearGradient
            colors={[
              'rgba(16,43,53,0.45)',
              'rgba(16,43,53,0.18)',
              'rgba(16,43,53,0.92)',
            ]}
            style={StyleSheet.absoluteFill}
          />

          <View style={styles.heroTopBar}>
            <Pressable
              onPress={() => navigation.goBack()}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Voltar"
              style={({ pressed }) => [styles.heroButton, pressed && styles.pressed]}
            >
              <Feather name="arrow-left" size={20} color={colors.white} />
            </Pressable>

            <View style={styles.ratingPill}>
              <Feather name="star" size={13} color={colors.warning} />
              <Text style={styles.ratingText}>{destination.rating.toFixed(1)}</Text>
            </View>
          </View>

          <View style={styles.heroBottom}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{categoryLabel}</Text>
            </View>
            <Text style={styles.heroTitle}>{destination.name}</Text>
            <View style={styles.locationRow}>
              <Feather name="map-pin" size={14} color={colors.primarySoft} />
              <Text style={styles.locationText}>{destination.location}</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.grid}>
            <TripInfoItem
              icon="sun"
              label="Melhor época"
              value={destination.bestSeason}
              style={styles.gridItem}
            />
            <TripInfoItem
              icon="credit-card"
              label="Média diária"
              value={`${formatCurrencyCompact(destination.averageDailyCost)}/dia`}
              helper="Por pessoa"
              style={styles.gridItem}
            />
            <TripInfoItem
              icon="globe"
              label="País"
              value={destination.country}
              style={styles.gridItem}
            />
            <TripInfoItem
              icon="navigation"
              label={distanceLabel ? 'Distância (GPS)' : 'Coordenadas'}
              value={
                distanceLabel
                  ? `${distanceLabel} de você`
                  : `${destination.coordinates.latitude.toFixed(2)}, ${destination.coordinates.longitude.toFixed(2)}`
              }
              style={styles.gridItem}
            />
          </View>

          <Card style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Sobre o destino</Text>
            <Text style={styles.description}>{destination.description}</Text>
          </Card>

          <Card style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Destaques imperdíveis</Text>
            <View style={styles.highlightsWrap}>
              {destination.highlights.map((highlight) => (
                <View key={highlight} style={styles.highlightChip}>
                  <Feather name="check-circle" size={13} color={colors.primary} />
                  <Text style={styles.highlightText}>{highlight}</Text>
                </View>
              ))}
            </View>
          </Card>

          <Card padded={false} style={styles.miniMapCard}>
            {Platform.OS !== 'web' ? (
              <MapView
                style={styles.miniMap}
                initialRegion={{
                  latitude: destination.coordinates.latitude,
                  longitude: destination.coordinates.longitude,
                  latitudeDelta: 0.45,
                  longitudeDelta: 0.45,
                }}
                scrollEnabled={false}
                zoomEnabled={false}
                rotateEnabled={false}
                pitchEnabled={false}
                pointerEvents="none"
              >
                <Marker
                  coordinate={destination.coordinates}
                  pinColor={colors.primary}
                />
              </MapView>
            ) : null}

            <Pressable
              onPress={() =>
                navigation.navigate('DestinationsMap', {
                  focusDestinationId: destination.id,
                })
              }
              style={({ pressed }) => [styles.mapCardRow, pressed && styles.pressed]}
            >
              <View style={styles.mapIcon}>
                <Feather name="map" size={20} color={colors.primary} />
              </View>
              <View style={styles.mapText}>
                <Text style={styles.mapTitle}>Explorar no mapa interativo</Text>
                <Text style={styles.mapSubtitle}>
                  {distanceLabel
                    ? `A ${distanceLabel} da sua localização atual`
                    : 'Veja a localização exata e compare com outros destinos'}
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.textSecondary} />
            </Pressable>
          </Card>

          <Button
            title={`Planejar viagem para ${destination.name}`}
            leftIcon="plus"
            onPress={() =>
              navigation.navigate('CreateTrip', { destinationId: destination.id })
            }
            fullWidth
            size="lg"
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
  center: {
    flex: 1,
  },
  hero: {
    height: 320,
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
  heroButton: {
    width: 42,
    height: 42,
    borderRadius: radii.full,
    backgroundColor: 'rgba(16,43,53,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.full,
  },
  ratingText: {
    ...typography.caption,
    color: colors.text,
  },
  heroBottom: {
    gap: spacing.xs,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radii.full,
    marginBottom: 2,
  },
  categoryBadgeText: {
    ...typography.caption,
    color: colors.primary,
  },
  heroTitle: {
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
    gap: spacing.sm + 2,
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.text,
  },
  description: {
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
  miniMapCard: {
    overflow: 'hidden',
  },
  miniMap: {
    width: '100%',
    height: 150,
  },
  mapCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  mapIcon: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapText: {
    flex: 1,
    gap: 2,
  },
  mapTitle: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  mapSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  pressed: {
    opacity: 0.8,
  },
});
