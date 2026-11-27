import { ImageProps } from 'expo-image';

export type AppImageSource = ImageProps['source'];

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export type DestinationCategory =
  | 'praia'
  | 'montanha'
  | 'cidade'
  | 'cultura'
  | 'internacional';

export type DestinationCategoryFilter = 'todos' | DestinationCategory;

export interface DestinationCategoryItem {
  id: DestinationCategoryFilter;
  label: string;
  icon: string;
}

export interface Destination {
  id: string;
  name: string;
  location: string;
  country: string;
  category: DestinationCategory;
  image: AppImageSource;
  rating: number;
  description: string;
  bestSeason: string;
  averageDailyCost: number;
  highlights: string[];
  coordinates: Coordinates;
  featured?: boolean;
}
