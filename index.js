/**
 * @format
 */

import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import {registerBackgroundHandler} from './services/pushService';

// Push com o app em segundo plano/fechado (precisa ser registrado antes do App)
registerBackgroundHandler();

AppRegistry.registerComponent(appName, () => App);
