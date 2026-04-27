/**
 * Capacitor native initialization (Android WebView).
 * Safe to import on web: no-ops when not running inside a native shell.
 */
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { PushNotifications } from '@capacitor/push-notifications';

export async function initCapacitorNative(): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return;
  }

  try {
    const geo = await Geolocation.requestPermissions();
    if (geo.location !== 'granted' && geo.coarseLocation !== 'granted') {
      console.warn('[Capacitor] Geolocation permission not granted');
    }
  } catch (e) {
    console.warn('[Capacitor] Geolocation permission request failed', e);
  }

  try {
    let perm = await PushNotifications.checkPermissions();
    if (perm.receive === 'prompt') {
      perm = await PushNotifications.requestPermissions();
    }
    if (perm.receive !== 'granted') {
      console.warn('[Capacitor] Push notification permission not granted');
      return;
    }

    await PushNotifications.register();

    PushNotifications.addListener('registration', (token) => {
      console.info('[Capacitor] Push registration token:', token.value);
    });

    PushNotifications.addListener('registrationError', (err) => {
      console.warn('[Capacitor] Push registration error (add Firebase/google-services.json for FCM):', err);
    });

    PushNotifications.addListener('pushNotificationReceived', (notification) => {
      console.info('[Capacitor] Push received:', notification);
    });

    PushNotifications.addListener('pushNotificationActionPerformed', (event) => {
      console.info('[Capacitor] Push action:', event);
    });
  } catch (e) {
    console.warn('[Capacitor] Push setup failed — configure FCM + google-services.json for production.', e);
  }
}

/** Optional: use from ID verification / profile screens for native camera/gallery. */
export { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
export { Geolocation } from '@capacitor/geolocation';
export { PushNotifications } from '@capacitor/push-notifications';
export { Capacitor };
