import { Platform } from 'react-native';
import messaging, { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';

export async function createNotificationChannel() {
  if (Platform.OS === 'android') {
    await notifee.createChannel({
      id: 'default',
      name: 'Default Channel',
      description: 'General inspection notifications',
      importance: AndroidImportance.HIGH,
      sound: 'default',
    });
  }
}

async function displayNotification(remoteMessage: FirebaseMessagingTypes.RemoteMessage) {
  const { notification, data } = remoteMessage;
  const title = notification?.title || data?.title || 'PropInspekt';
  const body = notification?.body || data?.body || '';

  await notifee.displayNotification({
    title,
    body,
    data: data as Record<string, string>,
    android: {
      channelId: 'default',
      importance: AndroidImportance.HIGH,
      pressAction: { id: 'default' },
      smallIcon: 'ic_launcher',
    },
  });
}

export function setupForegroundListener() {
  return messaging().onMessage(async remoteMessage => {
    await displayNotification(remoteMessage);
  });
}

export function setupNotificationPressHandler(
  onPress?: (data: Record<string, string>) => void,
) {
  return notifee.onForegroundEvent(({ type, detail }) => {
    if (type === EventType.PRESS && detail?.notification?.data) {
      onPress?.(detail.notification.data as Record<string, string>);
    }
  });
}

export async function handleInitialNotification() {
  const initial = await notifee.getInitialNotification();
  if (initial?.notification?.data) {
    return initial.notification.data as Record<string, string>;
  }
  return null;
}
