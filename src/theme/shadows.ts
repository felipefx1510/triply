import { ViewStyle } from 'react-native';

export const shadows: Record<'soft' | 'medium' | 'strong', ViewStyle> = {
  soft: {
    shadowColor: '#102B35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  medium: {
    shadowColor: '#102B35',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 18,
    elevation: 5,
  },
  strong: {
    shadowColor: '#102B35',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 8,
  },
};
