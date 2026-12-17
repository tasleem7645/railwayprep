/**
 * Unified Browser Alert + Web Push Subscription Helper (RailwayPrep PRO).
 * Works cleanly with Service Worker push listener (public/sw.js) and stores
 * zone/exam alert preferences in localStorage + Supabase `push_subscriptions`
 * whenever `VITE_VAPID_PUBLIC_KEY` is configured.
 */

import { MONETIZATION_CONFIG } from '../config/monetizationConfig';

const ALERT_PREF_KEY = 'railwayprep_zone_alerts_v1';

function urlBase64ToUint8Array(base64String = '') {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function getSavedAlertPreferences() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ALERT_PREF_KEY) || '{}');
    return {
      zones: Array.isArray(parsed.zones) ? parsed.zones : [],
      examGoal: parsed.examGoal || '',
      updatedAt: parsed.updatedAt || 0,
    };
  } catch {
    return { zones: [], examGoal: '', updatedAt: 0 };
  }
}

export function saveZoneAlertPreference(zoneCode = '', examGoal = '') {
  if (!zoneCode && !examGoal) return getSavedAlertPreferences();
  const prev = getSavedAlertPreferences();
  const cleanCode = String(zoneCode || '').trim().toUpperCase();
  const nextZones = cleanCode
    ? Array.from(new Set([cleanCode, ...prev.zones])).slice(0, 6)
    : prev.zones;
  const next = {
    zones: nextZones,
    examGoal: examGoal || prev.examGoal,
    updatedAt: Date.now(),
  };
  try {
    localStorage.setItem(ALERT_PREF_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export async function enableExamPushAlerts({
  rrbZoneCode = '',
  examGoal = '',
  userId = null,
  dueCount = 0,
  title = 'RailwayPrep Exam & SM-2 Alerts Enabled ✓',
} = {}) {
  const saved = saveZoneAlertPreference(rrbZoneCode, examGoal);

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { ok: false, permission: 'unsupported', saved, pushSubscribed: false };
  }

  try {
    const permission = await Notification.requestPermission();
    let pushSubscribed = false;

    if (permission === 'granted' && 'serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      const vapidKey = MONETIZATION_CONFIG?.analytics?.vapidPublicKey;

      if (reg?.pushManager && vapidKey) {
        try {
          let sub = await reg.pushManager.getSubscription();
          if (!sub) {
            sub = await reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: urlBase64ToUint8Array(vapidKey),
            });
          }
          const jsonSub = sub?.toJSON?.() || {};
          if (jsonSub.endpoint && jsonSub.keys?.p256dh && jsonSub.keys?.auth) {
            pushSubscribed = true;
            try {
              const { supabase } = await import('../lib/supabaseClient');
              await supabase.from('push_subscriptions').upsert(
                {
                  endpoint: jsonSub.endpoint,
                  p256dh: jsonSub.keys.p256dh,
                  auth: jsonSub.keys.auth,
                  user_id: userId || null,
                  rrb_zone_code: rrbZoneCode ? String(rrbZoneCode).toUpperCase() : null,
                  exam_goal: examGoal || null,
                  user_agent: typeof navigator !== 'undefined' ? String(navigator.userAgent || '').slice(0, 220) : '',
                  updated_at: new Date().toISOString(),
                },
                { onConflict: 'endpoint' }
              );
            } catch {}
          }
        } catch {}
      }

      if (reg && typeof reg.showNotification === 'function') {
        const zoneLabel = rrbZoneCode ? `RRB ${String(rrbZoneCode).toUpperCase()} ` : '21-RRB ';
        await reg.showNotification(title, {
          body:
            dueCount > 0
              ? `${zoneLabel}official updates live + ${dueCount} due mistakes ready for revision today.`
              : `${zoneLabel}official notices, admit cards, answer keys and Daily Quiz updates enabled.`,
          icon: '/icons/icon-192.png',
          badge: '/icons/icon-192.png',
        });
      }
    }

    return { ok: permission === 'granted', permission, saved, pushSubscribed };
  } catch {
    return { ok: false, permission: Notification.permission || 'default', saved, pushSubscribed: false };
  }
}

/** Current browser notification permission: granted | denied | default | unsupported */
export function getPushPermissionState() {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission || 'default';
}

/**
 * If permission is already granted, make sure a subscription exists and is
 * attached to the signed-in user (guest subscriptions get claimed on login).
 * Never prompts. Returns true when an active subscription is stored.
 */
export async function refreshPushSubscription(userId = null) {
  try {
    if (getPushPermissionState() !== 'granted' || !('serviceWorker' in navigator)) return false;
    const vapidKey = MONETIZATION_CONFIG?.analytics?.vapidPublicKey;
    if (!vapidKey) return false;
    const reg = await navigator.serviceWorker.ready;
    if (!reg?.pushManager) return false;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey),
      });
    }
    const jsonSub = sub?.toJSON?.() || {};
    if (!jsonSub.endpoint || !jsonSub.keys?.p256dh || !jsonSub.keys?.auth) return false;
    const { supabase } = await import('../lib/supabaseClient');
    const row = {
      endpoint: jsonSub.endpoint,
      p256dh: jsonSub.keys.p256dh,
      auth: jsonSub.keys.auth,
      is_active: true,
      user_agent: String(navigator.userAgent || '').slice(0, 220),
      updated_at: new Date().toISOString(),
    };
    if (userId) row.user_id = userId;
    const { error } = await supabase.from('push_subscriptions').upsert(row, { onConflict: 'endpoint' });
    return !error;
  } catch {
    return false;
  }
}

/** Deactivate this browser's subscription (profile toggle off). */
export async function deactivatePushSubscription() {
  try {
    if (!('serviceWorker' in navigator)) return false;
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg?.pushManager?.getSubscription?.();
    if (!sub) return true;
    const { supabase } = await import('../lib/supabaseClient');
    await supabase.from('push_subscriptions')
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq('endpoint', sub.endpoint);
    return true;
  } catch {
    return false;
  }
}
