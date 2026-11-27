import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import React from 'react';
import { StyleSheet } from 'react-native';

import { ItineraryScreen } from '@/screens/trips/ItineraryScreen';
import { TripChecklistScreen } from '@/screens/trips/TripChecklistScreen';
import { TripExpensesScreen } from '@/screens/trips/TripExpensesScreen';
import { TripPhotosScreen } from '@/screens/trips/TripPhotosScreen';
import { colors, radii, typography } from '@/theme';

import { TripTopTabParamList } from './types';

const TopTab = createMaterialTopTabNavigator<TripTopTabParamList>();

interface TripTopTabsProps {
  tripId: string;
  initialTab?: keyof TripTopTabParamList;
}

export function TripTopTabs({
  tripId,
  initialTab = 'ItineraryTab',
}: TripTopTabsProps) {
  return (
    <TopTab.Navigator
      initialRouteName={initialTab}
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
        name="ItineraryTab"
        component={ItineraryScreen}
        initialParams={{ tripId }}
        options={{ title: 'Roteiro' }}
      />
      <TopTab.Screen
        name="ExpensesTab"
        component={TripExpensesScreen}
        initialParams={{ tripId }}
        options={{ title: 'Gastos' }}
      />
      <TopTab.Screen
        name="ChecklistTab"
        component={TripChecklistScreen}
        initialParams={{ tripId }}
        options={{ title: 'Checklist' }}
      />
      <TopTab.Screen
        name="PhotosTab"
        component={TripPhotosScreen}
        initialParams={{ tripId }}
        options={{ title: 'Fotos' }}
      />
    </TopTab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  indicator: {
    backgroundColor: colors.primary,
    height: 3,
    borderRadius: radii.full,
  },
  tabLabel: {
    ...typography.caption,
    fontSize: 12,
    textTransform: 'none',
  },
  scene: {
    backgroundColor: colors.background,
  },
});
