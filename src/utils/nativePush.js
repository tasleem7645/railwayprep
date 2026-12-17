/**
 * Android app push registration (Capacitor + FCM).
 * Safe no-op in browsers and in old APKs without the push plugin:
 * every native call is guarded, failures never reach the screen.
 */
import { isAndroidApp } from './appUpdateCheck';

let startedForUser = null;

async function getPlugin() {
  try {
    const { Capacitor } = await import('@capacitor/core');
    if (!Capacitor?.isNativePlatform?.()) return null;
    if (!Capacitor.isPluginAvailable?.('PushNotifications')) return null;
    const mod = await import('@capacitor/push-notifications');
    return mod.PushNotifications || null;
  } catch {
    return null;
  }
}

async function saveToken(userId, token) {
  if (!userId || !token) return;
  try {
    const { supabase } = await import('../lib/supabaseClient');
    await supabase.from('fcm_tokens').upsert(
      {
        user_id: userId,
        token,
        platform: 'android',
        is_active: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'token' }
    );
  } catch {}
}

/**
 * Register for FCM push for the signed-in user. Requests the Android 13+
 * notification permission only when `requestPermission` is true (the
 * result-screen prompt); otherwise registers silently if already granted.
 */
export async function initNativePush(userId, { requestPermission = false } = {}) {
  try {
    if (!userId || !isAndroidApp()) return { ok: false, reason: 'not-android-app' };
    if (startedForUser === userId && !requestPermission) return { ok: true, reason: 'already-started' };
    const PushNotifications = await getPlugin();
    if (!PushNotifications) return { ok: false, reason: 'plugin-missing' };

    let perm = await PushNotifications.checkPermissions();
    if (perm.receive !== 'granted') {
      if (!requestPermission) return { ok: false, reason: perm.receive || 'not-granted' };
      perm = await PushNotifications.requestPermissions();
      if (perm.receive !== 'granted') return { ok: false, reason: perm.receive || 'denied' };
    }

    await PushNotifications.removeAllListeners().catch(() => {});
    await PushNotifications.addListener('registration', (t) => {
      saveToken(userId, t?.value);
    });
    await PushNotifications.addListener('registrationError', () => {});
    await PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
      const url = action?.notification?.data?.url;
      if (url && typeof url === 'string') {
        const path = url.startsWith('http') ? new URL(url).pathname + new URL(url).search : url;
        window.location.assign(path);
      }
    });
    // Foreground notifications: the bell badge refreshes on next heartbeat;
    // no blocking UI here.
    await PushNotifications.addListener('pushNotificationReceived', () => {});

    await PushNotifications.register();
    startedForUser = userId;
    return { ok: true };
  } catch {
    return { ok: false, reason: 'error' };
  }
}

export async function nativePushPermissionState() {
  try {
    if (!isAndroidApp()) return 'unsupported';
    const PushNotifications = await getPlugin();
    if (!PushNotifications) return 'unsupported';
    const perm = await PushNotifications.checkPermissions();
    return perm.receive || 'prompt';
  } catch {
    return 'unsupported';
  }
}
