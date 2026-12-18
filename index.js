/**
 * @format
 */

import { AppRegistry } from 'react-native';
import { getMessaging, setBackgroundMessageHandler } from '@react-native-firebase/messaging';
import App from './App';
import { name as appName } from './app.json';

// Required by Firebase: a handler for pushes that arrive while the app is closed.
// The phone shows the notification itself; nothing else to do here.
try {
  setBackgroundMessageHandler(getMessaging(), async () => {});
} catch (e) {
  // Firebase not set up yet
}

AppRegistry.registerComponent(appName, () => App);
