import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import {
  DestinationDetailsScreen,
  DestinationsMapScreen,
} from '@/screens/destination';
import { TermsScreen } from '@/screens/legal';
import {
  DeleteAccountScreen,
  EditProfileScreen,
  SettingsScreen,
} from '@/screens/profile';
import {
  AddExpenseScreen,
  CameraScreen,
  CreateTripScreen,
  EditTripScreen,
  TripDetailsScreen,
  TripHubScreen,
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
      <Stack.Screen name="DestinationDetails" component={DestinationDetailsScreen} />
      <Stack.Screen name="DestinationsMap" component={DestinationsMapScreen} />
      <Stack.Screen name="TripDetails" component={TripDetailsScreen} />
      <Stack.Screen name="TripHub" component={TripHubScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />

      <Stack.Group
        screenOptions={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      >
        <Stack.Screen name="CreateTrip" component={CreateTripScreen} />
        <Stack.Screen name="EditTrip" component={EditTripScreen} />
        <Stack.Screen name="AddExpense" component={AddExpenseScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="Terms" component={TermsScreen} />
        <Stack.Screen name="DeleteAccount" component={DeleteAccountScreen} />
      </Stack.Group>

      <Stack.Group
        screenOptions={{
          presentation: 'fullScreenModal',
          animation: 'fade',
        }}
      >
        <Stack.Screen name="Camera" component={CameraScreen} />
      </Stack.Group>
    </Stack.Navigator>
  );
}
