import { useEffect, useState } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import {
  createNotificationChannel,
  setupForegroundListener,
} from './notificationService';

interface UseFCMTokenReturn {
  fcmToken: string | null;
  loading: boolean;
  error: Error | null;
  refreshToken: () => Promise<void>;
}

const useFCMToken = (): UseFCMTokenReturn => {
  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  const initializeFCM = async (): Promise<void> => {
    try {
      setLoading(true);

      await createNotificationChannel();

      if (Platform.OS === 'android' && Platform.Version >= 33) {
        const permission = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );

        if (permission !== PermissionsAndroid.RESULTS.GRANTED) {
          throw new Error('Notification permission denied');
        }
      }

      if (Platform.OS === 'ios') {
        const authStatus = await messaging().requestPermission();
        const enabled =
          authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
          authStatus === messaging.AuthorizationStatus.PROVISIONAL;

        if (!enabled) {
          throw new Error('Notification permission denied');
        }
      }

      await messaging().registerDeviceForRemoteMessages();

      const token = await messaging().getToken();
      setFcmToken(token);

    } catch (err) {
      setError(err as Error);
      console.error('FCM Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initializeFCM();

    const unsubscribeForeground = setupForegroundListener();

    const unsubscribeTokenRefresh = messaging().onTokenRefresh(
      async (token: string) => {
        setFcmToken(token);
      },
    );

    return () => {
      unsubscribeForeground();
      unsubscribeTokenRefresh();
    };
  }, []);

  return {
    fcmToken,
    loading,
    error,
    refreshToken: initializeFCM,
  };
};

export default useFCMToken;
