import 'react-native-gesture-handler';
import React from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import { Provider as ReduxProvider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';

import { store } from './redux/store';

import { HeaderProvider, useHeader } from './context/HeaderContext';
import { AlertsProvider } from './context/AlertsContext';
import { NotificationsProvider } from './context/NotificationsContext';
import { AuthProvider, useAuth } from './context/AuthContext';

import AppNavigator from './navigation/AppNavigator';
import AuthNavigator from './navigation/AuthNavigator';

import MainHeader from './components/MainHeader';
import HeaderAlertSync from './navigation/HeaderAlertSync';
import PushManager from './components/PushManager';

import { navigationRef } from './navigation/navigationRef';
import { syncHeaderWithRoute } from './navigation/HeaderSync';

const NavigationWithHeaderSync = () => {
  const { setHeader } = useHeader();

  const updateHeader = () => {
    const config = syncHeaderWithRoute();

    if (!config) return;

    setHeader({
      title: config.title,
      showBackButton:
        navigationRef.canGoBack() &&
        navigationRef.getCurrentRoute()?.name !== 'Home',
      showAlerts: config.showAlerts ?? false,
      showProfile: config.showProfile ?? false,
    });
  };

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={updateHeader}
      onStateChange={updateHeader}
    >
      <HeaderAlertSync />
      <PushManager />
      <MainHeader />
      <AppNavigator />
    </NavigationContainer>
  );
};

const AppContent = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (!user) {
    return (
      <NavigationContainer>
        <AuthNavigator />
      </NavigationContainer>
    );
  }

  return (
    <HeaderProvider>
      <AlertsProvider>
        <NotificationsProvider>
          <NavigationWithHeaderSync />
        </NotificationsProvider>
      </AlertsProvider>
    </HeaderProvider>
  );
};

export default function App() {
  return (
    <ReduxProvider store={store}>
      <PaperProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </PaperProvider>
    </ReduxProvider>
  );
}