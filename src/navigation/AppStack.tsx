import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import {
  CreateTripScreen,
  ItineraryScreen,
  TripDetailsScreen,
} from '@/screens/trips';
import { colors } from '@/theme';

import { MainTabs } from './MainTabs';
import { AppStackParamList } from './types';

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppStack() {
  return (
    <Stack.Navigator
      initialRouteName="MainTabs"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="CreateTrip" component={CreateTripScreen} />
      <Stack.Screen name="TripDetails" component={TripDetailsScreen} />
      <Stack.Screen name="Itinerary" component={ItineraryScreen} />
    </Stack.Navigator>
  );
}
