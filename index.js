/**
 * @format
 */

import 'react-native-gesture-handler';
import { AppRegistry } from 'react-native';
import '@react-native-firebase/app';
import messaging from '@react-native-firebase/messaging';
import notifee from '@notifee/react-native';

import App from './App';
import { name as appName } from './app.json';

messaging().setBackgroundMessageHandler(async remoteMessage => {
  const { notification, data } = remoteMessage;
  const title = notification?.title || data?.title || 'PropInspekt';
  const body = notification?.body || data?.body || '';

  await notifee.displayNotification({
    title,
    body,
    data: data || {},
    android: {
      channelId: 'default',
      importance: 4,
      pressAction: { id: 'default' },
      smallIcon: 'ic_launcher',
    },
  });
});

notifee.onBackgroundEvent(async ({ type, detail }) => {
  if (type === 1 && detail?.notification?.data) {
    console.log('Background notification press:', detail.notification.data);
  }
});

AppRegistry.registerComponent(appName, () => App);
