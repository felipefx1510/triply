import { Coordinates, Destination } from '@/types';

export interface DestinationMapProps {
  destinations: Destination[];
  selectedDestination: Destination | null;
  userCoords: Coordinates | null;
  focusCoords?: Coordinates | null;
  onSelectDestination: (destination: Destination) => void;
}

export interface MiniDestinationMapProps {
  coordinates: Coordinates;
  title?: string;
}
