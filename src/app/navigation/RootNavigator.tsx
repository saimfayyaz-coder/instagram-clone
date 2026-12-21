import React, { useCallback, useRef } from 'react';
import { NavigationContainer, NavigationState } from '@react-navigation/native';
import { useAppSelector } from '../store/hooks';
import { AuthNavigator } from './auth';
import { MainNavigator } from './main';
import { useTheme } from '@/shared/hooks';
import {
  customNavigationLightTheme,
  customNavigationDarkTheme,
} from '@/shared/theme';
import { selectIsAuthenticated } from '@/entities/session';
import { selectCurrentUser } from '@/entities/user';
import {
  navigationRef,
  navigationStateMemory,
  notifyNavigationReady,
} from '@/shared/lib/navigation';
import { analytics, monitoring } from '@/shared/lib/monitoring';

export const RootNavigator: React.FC = () => {
  const { isDark } = useTheme();
  const isSessionAuth = useAppSelector(selectIsAuthenticated);
  const currentUser = useAppSelector(selectCurrentUser);
  const isAuthenticated = isSessionAuth || Boolean(currentUser);

  const lastScreen = useRef<string | undefined>(undefined);

  // Sends a screen view to analytics only when the focused screen actually changes
  const trackScreen = useCallback(() => {
    const screen = navigationRef.getCurrentRoute()?.name;
    if (screen && screen !== lastScreen.current) {
      lastScreen.current = screen;
      analytics.screen(screen);
    }
  }, []);

  const handleReady = useCallback(() => {
    notifyNavigationReady();
    monitoring.registerNavigation(navigationRef);
    trackScreen();
  }, [trackScreen]);

  const handleStateChange = useCallback(
    (state: NavigationState | undefined) => {
      navigationStateMemory.set(state);
      trackScreen();
    },
    [trackScreen],
  );

  const navigationTheme = isDark
    ? customNavigationDarkTheme
    : customNavigationLightTheme;

  return (
    <NavigationContainer
      ref={navigationRef}
      theme={navigationTheme}
      // Only read on mount: brings the user back to where they were if Android rebuilt the screen
      initialState={navigationStateMemory.get()}
      onStateChange={handleStateChange}
      onReady={handleReady}
    >
      {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};
