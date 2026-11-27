import { Feather } from '@expo/vector-icons';
import React, { ComponentProps, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  Chip,
  DestinationCard,
  EmptyState,
  ScreenContainer,
  SearchBar,
} from '@/components';
import { DESTINATION_CATEGORIES, DESTINATIONS } from '@/data';
import { useLocation } from '@/hooks';
import { MainTabScreenProps } from '@/navigation/types';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import { Destination, DestinationCategoryFilter } from '@/types';
import { calculateDistanceKm, formatDistance, sortByDistance } from '@/utils';

type FeatherIconName = ComponentProps<typeof Feather>['name'];
type DestinationWithDistance = Destination & { distanceKm?: number };

export function ExploreScreen({ navigation, route }: MainTabScreenProps<'Explore'>) {
  const [query, setQuery] = useState(route.params?.query ?? '');
  const [selectedCategory, setSelectedCategory] =
    useState<DestinationCategoryFilter>('todos');
  const [sortByNearby, setSortByNearby] = useState(false);

  const { coords, cityLabel, isLoading: isLoadingLocation, requestLocation } =
    useLocation(true);

  useEffect(() => {
    if (route.params?.query !== undefined) {
      setQuery(route.params.query);
    }
  }, [route.params?.query]);

  const handleToggleNearby = async () => {
    if (sortByNearby) {
      setSortByNearby(false);
      return;
    }

    if (coords) {
      setSortByNearby(true);
      return;
    }

    const fetched = await requestLocation();
    if (fetched) {
      setSortByNearby(true);
    }
  };

  const filteredDestinations = useMemo<DestinationWithDistance[]>(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = DESTINATIONS.filter((destination) => {
      const matchesCategory =
        selectedCategory === 'todos' || destination.category === selectedCategory;

      if (!matchesCategory) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      return (
        destination.name.toLowerCase().includes(normalizedQuery) ||
        destination.location.toLowerCase().includes(normalizedQuery) ||
        destination.country.toLowerCase().includes(normalizedQuery) ||
        destination.description.toLowerCase().includes(normalizedQuery)
      );
    });

    if (coords && sortByNearby) {
      return sortByDistance(filtered, coords);
    }

    if (coords) {
      return filtered.map((destination) => ({
        ...destination,
        distanceKm: calculateDistanceKm(coords, destination.coordinates),
      }));
    }

    return filtered;
  }, [query, selectedCategory, coords, sortByNearby]);

  const handleClearFilters = () => {
    setQuery('');
    setSelectedCategory('todos');
    setSortByNearby(false);
  };

  return (
    <ScreenContainer>
      <FlatList
        data={filteredDestinations}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <View style={styles.titleRow}>
              <View style={styles.titleBlock}>
                <Text style={styles.title}>Explorar destinos</Text>
                <Text style={styles.subtitle}>
                  {cityLabel
                    ? `Baseado em ${cityLabel}`
                    : 'Toque em um destino para ver detalhes ou planejar.'}
                </Text>
              </View>
              <Pressable
                onPress={() => navigation.navigate('DestinationsMap')}
                accessibilityRole="button"
                accessibilityLabel="Abrir mapa de destinos"
                style={({ pressed }) => [styles.mapButton, pressed && styles.pressed]}
              >
                <Feather name="map" size={20} color={colors.primary} />
              </Pressable>
            </View>

            <SearchBar
              value={query}
              onChangeText={setQuery}
              placeholder="Buscar por cidade, estado ou país..."
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}
            >
              <Pressable
                onPress={handleToggleNearby}
                accessibilityRole="button"
                accessibilityState={{ selected: sortByNearby }}
                style={({ pressed }) => [
                  styles.nearbyChip,
                  sortByNearby && styles.nearbyChipActive,
                  pressed && styles.pressed,
                ]}
              >
                {isLoadingLocation ? (
                  <ActivityIndicator
                    size="small"
                    color={sortByNearby ? colors.white : colors.primary}
                  />
                ) : (
                  <Feather
                    name="navigation"
                    size={14}
                    color={sortByNearby ? colors.white : colors.primary}
                  />
                )}
                <Text
                  style={[
                    styles.nearbyChipText,
                    sortByNearby && styles.nearbyChipTextActive,
                  ]}
                >
                  Perto de você
                </Text>
              </Pressable>

              {DESTINATION_CATEGORIES.map((category) => (
                <Chip
                  key={category.id}
                  label={category.label}
                  icon={category.icon as FeatherIconName}
                  selected={selectedCategory === category.id}
                  onPress={() => setSelectedCategory(category.id)}
                />
              ))}
            </ScrollView>

            <Text style={styles.resultCount}>
              {filteredDestinations.length}{' '}
              {filteredDestinations.length === 1
                ? 'destino encontrado'
                : 'destinos encontrados'}
              {sortByNearby ? ' • Ordenado por distância (GPS)' : ''}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="search"
            title="Nenhum destino encontrado"
            description="Tente buscar por outro nome ou limpar os filtros selecionados."
            actionLabel="Limpar filtros"
            onActionPress={handleClearFilters}
          />
        }
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <DestinationCard
              destination={item}
              variant="full"
              onPress={() =>
                navigation.navigate('DestinationDetails', { destinationId: item.id })
              }
            />
            {typeof item.distanceKm === 'number' ? (
              <View style={styles.distanceTag}>
                <Feather name="navigation" size={11} color={colors.primary} />
                <Text style={styles.distanceTagText}>
                  {formatDistance(item.distanceKm)} de você
                </Text>
              </View>
            ) : null}
          </View>
        )}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  headerBlock: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  titleBlock: {
    flex: 1,
    gap: spacing.xs,
  },
  mapButton: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.soft,
  },
  pressed: {
    opacity: 0.8,
  },
  title: {
    ...typography.display,
    color: colors.text,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  chipsRow: {
    gap: spacing.sm,
    paddingVertical: 2,
    alignItems: 'center',
  },
  nearbyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primarySoft,
  },
  nearbyChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  nearbyChipText: {
    ...typography.caption,
    color: colors.primary,
  },
  nearbyChipTextActive: {
    color: colors.white,
  },
  resultCount: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  cardWrapper: {
    paddingHorizontal: spacing.lg,
  },
  distanceTag: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.lg + spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: radii.full,
    ...shadows.soft,
  },
  distanceTagText: {
    ...typography.caption,
    fontSize: 11,
    color: colors.primary,
  },
  separator: {
    height: spacing.lg,
  },
});
