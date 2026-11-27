import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MaterialTopTabScreenProps } from '@react-navigation/material-top-tabs';
import { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  Terms: undefined;
};

export type MyTripsTopTabParamList = {
  UpcomingTrips: undefined;
  PastTrips: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Explore: { query?: string } | undefined;
  MyTrips: NavigatorScreenParams<MyTripsTopTabParamList> | undefined;
  Profile: undefined;
};

export type TripTopTabParamList = {
  ItineraryTab: { tripId: string };
  ExpensesTab: { tripId: string };
  ChecklistTab: { tripId: string };
  PhotosTab: { tripId: string };
};

export type AppStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  DestinationDetails: { destinationId: string };
  DestinationsMap: { focusDestinationId?: string } | undefined;
  TripDetails: { tripId: string };
  TripHub: { tripId: string; initialTab?: keyof TripTopTabParamList };
  Settings: undefined;
  CreateTrip: { destinationId?: string } | undefined;
  EditTrip: { tripId: string };
  AddExpense: { tripId: string; expenseId?: string };
  EditProfile: undefined;
  Terms: undefined;
  DeleteAccount: undefined;
  Camera: { mode: 'trip' | 'avatar'; tripId?: string };
};

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type AppStackScreenProps<T extends keyof AppStackParamList> =
  NativeStackScreenProps<AppStackParamList, T>;

export type MainTabScreenProps<T extends keyof MainTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, T>,
    NativeStackScreenProps<AppStackParamList>
  >;

export type MyTripsTopTabScreenProps<T extends keyof MyTripsTopTabParamList> =
  CompositeScreenProps<
    MaterialTopTabScreenProps<MyTripsTopTabParamList, T>,
    MainTabScreenProps<'MyTrips'>
  >;

export type TripTopTabScreenProps<T extends keyof TripTopTabParamList> =
  CompositeScreenProps<
    MaterialTopTabScreenProps<TripTopTabParamList, T>,
    AppStackScreenProps<'TripHub'>
  >;
