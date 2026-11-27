import { DefaultTheme, NavigationContainer, Theme as NavigationTheme } from '@react-navigation/native';
import React from 'react';

import { useAuth } from '@/hooks';
import { TermsScreen } from '@/screens/legal';
import { colors } from '@/theme';

import { AppStack } from './AppStack';
import { AuthStack } from './AuthStack';

const TriplyNavigationTheme: NavigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    notification: colors.primary,
  },
};

export function RootNavigator() {
  const { isAuthenticated, needsTermsAcceptance } = useAuth();

  return (
    <NavigationContainer theme={TriplyNavigationTheme}>
      {!isAuthenticated ? (
        <AuthStack />
      ) : needsTermsAcceptance ? (
        <TermsScreen requireAcceptance />
      ) : (
        <AppStack />
      )}
    </NavigationContainer>
  );
}
