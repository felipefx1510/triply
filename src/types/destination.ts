import { ImageSourcePropType } from 'react-native';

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
  image: ImageSourcePropType;
  rating: number;
  description: string;
  bestSeason: string;
  averageDailyCost: number;
  highlights: string[];
  featured?: boolean;
}
