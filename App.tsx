import 'react-native-gesture-handler'; // Adicione essa linha no topo do arquivo
import React from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import { Provider } from 'react-redux';
import { store } from './redux/store'; // Certifique-se de que o caminho está correto
import AppNavigator from './navigation/AppNavigator'; // Certifique-se de que o caminho está correto


const App = () => {
  return (
    <Provider store={store}>
      <PaperProvider>
        <AppNavigator />
      </PaperProvider>
    </Provider>
  );
};

export default App;
