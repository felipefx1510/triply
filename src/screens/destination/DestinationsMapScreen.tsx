import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, DestinationMap } from '@/components';
import { DESTINATIONS, getDestinationById } from '@/data';
import { useLocation } from '@/hooks';
import { AppStackScreenProps } from '@/navigation/types';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import { Coordinates, Destination } from '@/types';
import {
  calculateDistanceKm,
  formatCurrencyCompact,
  formatDistance,
  haptics,
} from '@/utils';

export function DestinationsMapScreen({
  navigation,
  route,
}: AppStackScreenProps<'DestinationsMap'>) {
  const insets = useSafeAreaInsets();
  const { coords, cityLabel, canAskAgain, isLoading, requestLocation } =
    useLocation(true);

  const focusedDestination = route.params?.focusDestinationId
    ? getDestinationById(route.params.focusDestinationId) ?? null
    : null;

  const [selectedDestination, setSelectedDestination] =
    useState<Destination | null>(focusedDestination ?? DESTINATIONS[0] ?? null);
  const [focusCoords, setFocusCoords] = useState<Coordinates | null>(
    focusedDestination?.coordinates ?? null,
  );

  const handleCenterOnUser = async () => {
    const current = coords ?? (await requestLocation());
    if (current) {
      await haptics.selection();
      setFocusCoords(current);
      return;
    }

    Alert.alert(
      'Localização indisponível',
      'Ative a permissão de localização para centralizar o mapa onde você está.',
      canAskAgain
        ? [{ text: 'OK' }]
        : [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Abrir configurações',
              onPress: () => {
                Linking.openSettings().catch(() => {});
              },
            },
          ],
    );
  };

  const handleSelectDestination = (destination: Destination) => {
    setSelectedDestination(destination);
    setFocusCoords(destination.coordinates);
    haptics.selection();
  };

  const distanceText =
    coords && selectedDestination
      ? formatDistance(
          calculateDistanceKm(coords, selectedDestination.coordinates),
        )
      : null;

  return (
    <View style={styles.root}>
      <DestinationMap
        destinations={DESTINATIONS}
        selectedDestination={selectedDestination}
        userCoords={coords}
        focusCoords={focusCoords}
        onSelectDestination={handleSelectDestination}
      />

      <View
        style={[
          styles.topOverlay,
          { paddingTop: Math.max(insets.top, spacing.md) + spacing.xs },
        ]}
      >
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          style={({ pressed }) => [styles.floatingBtn, pressed && styles.pressed]}
        >
          <Feather name="arrow-left" size={20} color={colors.primary} />
        </Pressable>

        <View style={styles.titlePill}>
          <Feather name="compass" size={14} color={colors.primary} />
          <Text style={styles.titlePillText} numberOfLines={1}>
            {cityLabel
              ? `Perto de ${cityLabel}`
              : `${DESTINATIONS.length} destinos no mapa`}
          </Text>
        </View>

        <Pressable
          onPress={handleCenterOnUser}
          accessibilityRole="button"
          accessibilityLabel="Centralizar na minha localização"
          style={({ pressed }) => [styles.floatingBtn, pressed && styles.pressed]}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Feather
              name="crosshair"
              size={20}
              color={coords ? colors.primary : colors.textSecondary}
            />
          )}
        </Pressable>
      </View>

      {selectedDestination ? (
        <View
          style={[
            styles.bottomCardWrapper,
            { paddingBottom: Math.max(insets.bottom, spacing.lg) },
          ]}
        >
          <View style={styles.bottomCard}>
            <View style={styles.cardTop}>
              <Image
                source={selectedDestination.image}
                style={styles.thumb}
                contentFit="cover"
              />

              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {selectedDestination.name}
                </Text>
                <Text style={styles.cardSubtitle} numberOfLines={1}>
                  {selectedDestination.location}
                </Text>
                <View style={styles.cardMetaRow}>
                  <Text style={styles.cardMetaStrong}>
                    {formatCurrencyCompact(selectedDestination.averageDailyCost)}/dia
                  </Text>
                  {distanceText ? (
                    <Text style={styles.cardDistance}>• {distanceText} de você</Text>
                  ) : null}
                </View>
              </View>
            </View>

            <View style={styles.cardActions}>
              <Button
                title="Detalhes"
                variant="outline"
                size="sm"
                onPress={() =>
                  navigation.navigate('DestinationDetails', {
                    destinationId: selectedDestination.id,
                  })
                }
                style={styles.cardActionBtn}
              />
              <Button
                title="Planejar viagem"
                size="sm"
                leftIcon="plus"
                onPress={() =>
                  navigation.navigate('CreateTrip', {
                    destinationId: selectedDestination.id,
                  })
                }
                style={styles.cardActionBtn}
              />
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  floatingBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.strong,
  },
  titlePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    ...shadows.strong,
  },
  titlePillText: {
    ...typography.caption,
    color: colors.text,
  },
  bottomCardWrapper: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: 0,
  },
  bottomCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.md + 2,
    gap: spacing.md,
    ...shadows.strong,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  thumb: {
    width: 68,
    height: 68,
    borderRadius: radii.md,
  },
  cardInfo: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    ...typography.h3,
    color: colors.text,
  },
  cardSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  cardMetaStrong: {
    ...typography.caption,
    color: colors.primary,
  },
  cardDistance: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  cardActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  cardActionBtn: {
    flex: 1,
  },
  pressed: {
    opacity: 0.8,
  },
});
