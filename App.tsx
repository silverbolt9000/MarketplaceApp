import 'react-native-gesture-handler';
import React from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import { Provider as ReduxProvider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';

import { store } from './redux/store';
import { HeaderProvider, useHeader } from './context/HeaderContext';
import AppNavigator from './navigation/AppNavigator';
import MainHeader from './components/MainHeader';
import { navigationRef } from './navigation/navigationRef';
import { syncHeaderWithRoute } from './navigation/HeaderSync';
import HeaderAlertSync from './navigation/HeaderAlertSync';
import { AlertsProvider } from './context/AlertsContext';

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
      <MainHeader />
      <AppNavigator />
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <ReduxProvider store={store}>
      <PaperProvider>
        <HeaderProvider>
          <AlertsProvider>
            <NavigationWithHeaderSync />
          </AlertsProvider>
        </HeaderProvider>
      </PaperProvider>
    </ReduxProvider>
  );
}
