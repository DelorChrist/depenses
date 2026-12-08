import { useCallback, useEffect, useState } from 'react';
import { formatCurrency, getTodayIsoDate } from '../utils/calculations';

const NOON_ENABLED_KEY = 'mes_depenses_noon_notif_v1';
const LAST_SENT_DATE_KEY = 'mes_depenses_last_noon_notif_v1';

async function sendLocalPushNotification(title: string, body: string) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, {
          body,
          icon: './icons/icon-192.png',
          badge: './favicon.png',
          tag: 'mes-depenses-noon',
        });
        return;
      }
    }
    new Notification(title, {
      body,
      icon: './icons/icon-192.png',
    });
  } catch {
    // Ignorer si les notifications sont bloquées par le système
  }
}

export function useNoonNotification(monthlyTotal: number) {
  const isSupported =
    typeof window !== 'undefined' && 'Notification' in window;

  const [permission, setPermission] = useState<NotificationPermission>(() =>
    isSupported ? Notification.permission : 'denied'
  );

  const [enabled, setEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem(NOON_ENABLED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const toggleNoonReminder = useCallback(async () => {
    if (!isSupported) return false;

    if (!enabled) {
      let perm = Notification.permission;
      if (perm === 'default') {
        perm = await Notification.requestPermission();
        setPermission(perm);
      }
      if (perm !== 'granted') {
        setEnabled(false);
        return false;
      }
      setEnabled(true);
      try {
        localStorage.setItem(NOON_ENABLED_KEY, 'true');
      } catch {
        // Ignorer
      }
      return true;
    } else {
      setEnabled(false);
      try {
        localStorage.setItem(NOON_ENABLED_KEY, 'false');
      } catch {
        // Ignorer
      }
      return false;
    }
  }, [enabled, isSupported]);

  const sendTestNotification = useCallback(async () => {
    if (!isSupported) return;
    if (Notification.permission === 'default') {
      const perm = await Notification.requestPermission();
      setPermission(perm);
    }
    await sendLocalPushNotification(
      'Mes Depenses : Rappel de midi',
      `Total actuel du mois : ${formatCurrency(monthlyTotal)}. Pensez à noter vos dépenses.`
    );
  }, [isSupported, monthlyTotal]);

  useEffect(() => {
    if (!isSupported || !enabled || permission !== 'granted') return;

    const checkAndFireNoon = () => {
      const now = new Date();
      const today = getTodayIsoDate();
      let lastSent = '';
      try {
        lastSent = localStorage.getItem(LAST_SENT_DATE_KEY) ?? '';
      } catch {
        // Ignorer
      }

      // Déclencher dès 12h00 si pas encore envoyée aujourd'hui
      if (now.getHours() >= 12 && lastSent !== today) {
        try {
          localStorage.setItem(LAST_SENT_DATE_KEY, today);
        } catch {
          // Ignorer
        }
        sendLocalPushNotification(
          'Mes Depenses : Point de midi',
          `Vous avez dépensé ${formatCurrency(monthlyTotal)} ce mois. Notez vos dépenses du matin.`
        );
      }
    };

    checkAndFireNoon();

    // Calcul du délai exact jusqu'au prochain 12h00:00
    const now = new Date();
    const nextNoon = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      12,
      0,
      0,
      0
    );
    if (now >= nextNoon) {
      nextNoon.setDate(nextNoon.getDate() + 1);
    }
    const msUntilNoon = nextNoon.getTime() - now.getTime();
    const timer = window.setTimeout(checkAndFireNoon, msUntilNoon);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkAndFireNoon();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [enabled, isSupported, permission, monthlyTotal]);

  return {
    isSupported,
    permission,
    enabled,
    toggleNoonReminder,
    sendTestNotification,
  };
}
