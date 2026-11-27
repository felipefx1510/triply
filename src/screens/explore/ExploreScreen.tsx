import { Feather } from '@expo/vector-icons';
import React, { ComponentProps, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  Chip,
  DestinationCard,
  EmptyState,
  ScreenContainer,
  SearchBar,
} from '@/components';
import { DESTINATION_CATEGORIES, DESTINATIONS } from '@/data';
import { MainTabScreenProps } from '@/navigation/types';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import { DestinationCategoryFilter } from '@/types';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export function ExploreScreen({ navigation, route }: MainTabScreenProps<'Explore'>) {
  const [query, setQuery] = useState(route.params?.query ?? '');
  const [selectedCategory, setSelectedCategory] =
    useState<DestinationCategoryFilter>('todos');

  useEffect(() => {
    if (route.params?.query !== undefined) {
      setQuery(route.params.query);
    }
  }, [route.params?.query]);

  const filteredDestinations = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return DESTINATIONS.filter((destination) => {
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
  }, [query, selectedCategory]);

  const handleClearFilters = () => {
    setQuery('');
    setSelectedCategory('todos');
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
                  Toque em um destino para ver detalhes ou iniciar o planejamento.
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
  },
  resultCount: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  cardWrapper: {
    paddingHorizontal: spacing.lg,
  },
  separator: {
    height: spacing.lg,
  },
});
