/**
 * @format
 */
import 'react-native-url-polyfill/auto'; //se necesita  Supabase intenta modificar la URL internamente y React Native no lo permite porque URL en RN no implementa protocol como propiedad escribible.
import 'react-native-get-random-values';
import { AppRegistry } from 'react-native';
import App from './src/App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
