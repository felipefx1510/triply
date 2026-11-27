import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  View,
} from 'react-native';

import { EmptyState, TripCard } from '@/components';
import { useTrips } from '@/hooks';
import { colors, radii, spacing, typography } from '@/theme';
import { Trip } from '@/types';

import { MyTripsTopTabParamList, MyTripsTopTabScreenProps } from './types';

const TopTab = createMaterialTopTabNavigator<MyTripsTopTabParamList>();

const keyExtractor = (item: Trip) => item.id;

function TripSeparator() {
  return <View style={styles.separator} />;
}

function UpcomingTripsTab({
  navigation,
}: MyTripsTopTabScreenProps<'UpcomingTrips'>) {
  const { upcomingTrips, isLoading, error, refreshTrips } = useTrips();

  const handleOpenTrip = useCallback(
    (tripId: string) => {
      navigation.navigate('TripDetails', { tripId });
    },
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: Trip }) => (
      <TripCard
        trip={item}
        variant="vertical"
        onPress={() => handleOpenTrip(item.id)}
      />
    ),
    [handleOpenTrip],
  );

  return (
    <FlatList
      data={upcomingTrips}
      keyExtractor={keyExtractor}
      initialNumToRender={6}
      maxToRenderPerBatch={6}
      windowSize={7}
      removeClippedSubviews={Platform.OS === 'android'}
      showsVerticalScrollIndicator={false}
      refreshing={isLoading}
      onRefresh={refreshTrips}
      contentContainerStyle={styles.listContent}
      ItemSeparatorComponent={TripSeparator}
      renderItem={renderItem}
      ListEmptyComponent={
        error ? (
          <EmptyState
            icon="wifi-off"
            title="Não foi possível carregar"
            description={error}
            actionLabel="Tentar novamente"
            onActionPress={refreshTrips}
          />
        ) : isLoading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <EmptyState
            icon="briefcase"
            title="Nenhuma viagem planejada"
            description="Crie sua primeira viagem para organizar datas, orçamento e roteiro diário."
            actionLabel="Planejar primeira viagem"
            onActionPress={() => navigation.navigate('CreateTrip')}
          />
        )
      }
    />
  );
}

function PastTripsTab({ navigation }: MyTripsTopTabScreenProps<'PastTrips'>) {
  const { pastTrips, isLoading, error, refreshTrips } = useTrips();

  const handleOpenTrip = useCallback(
    (tripId: string) => {
      navigation.navigate('TripDetails', { tripId });
    },
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: Trip }) => (
      <TripCard
        trip={item}
        variant="vertical"
        onPress={() => handleOpenTrip(item.id)}
      />
    ),
    [handleOpenTrip],
  );

  return (
    <FlatList
      data={pastTrips}
      keyExtractor={keyExtractor}
      initialNumToRender={6}
      maxToRenderPerBatch={6}
      windowSize={7}
      removeClippedSubviews={Platform.OS === 'android'}
      showsVerticalScrollIndicator={false}
      refreshing={isLoading}
      onRefresh={refreshTrips}
      contentContainerStyle={styles.listContent}
      ItemSeparatorComponent={TripSeparator}
      renderItem={renderItem}
      ListEmptyComponent={
        error ? (
          <EmptyState
            icon="wifi-off"
            title="Não foi possível carregar"
            description={error}
            actionLabel="Tentar novamente"
            onActionPress={refreshTrips}
          />
        ) : isLoading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <EmptyState
            icon="clock"
            title="Nenhuma viagem passada"
            description="Suas viagens concluídas aparecerão aqui como histórico de memórias."
          />
        )
      }
    />
  );
}

export function MyTripsTopTabs() {
  const { upcomingTrips, pastTrips } = useTrips();

  return (
    <TopTab.Navigator
      initialRouteName="UpcomingTrips"
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarIndicatorStyle: styles.indicator,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarPressColor: colors.primarySoft,
        sceneStyle: styles.scene,
      }}
    >
      <TopTab.Screen
        name="UpcomingTrips"
        component={UpcomingTripsTab}
        options={{ title: `Próximas (${upcomingTrips.length})` }}
      />
      <TopTab.Screen
        name="PastTrips"
        component={PastTripsTab}
        options={{ title: `Passadas (${pastTrips.length})` }}
      />
    </TopTab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.background,
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginHorizontal: spacing.lg,
  },
  indicator: {
    backgroundColor: colors.primary,
    height: 3,
    borderRadius: radii.full,
  },
  tabLabel: {
    ...typography.caption,
    fontSize: 13,
    textTransform: 'none',
  },
  scene: {
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },
  separator: {
    height: spacing.lg,
  },
  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
});
