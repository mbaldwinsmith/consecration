import { KEYS, get, set } from '../core/state.js';
import { today } from '../core/journey.js';
import { el, button } from '../core/ui.js';
export const name = 'plugin:reminders';

async function check() {
  if (!get(KEYS.REMINDERS) || Notification.permission !== 'granted') return;
  const now = new Date();
  const time = get(KEYS.REMINDER_TIME) || '08:00';
  if (now.toTimeString().slice(0, 5) !== time || get('consecration.notified') === today()) return;
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg?.active) return;
  try {
    await reg.showNotification('Consecration', {
      body: 'Your daily reading is waiting.',
      tag: 'consecration',
      icon: '/icons/marian-192.png',
    });
    set('consecration.notified', today());
  } catch {
    set(KEYS.REMINDERS, false);
  }
}
export function reminder() {
  const group = el('div');
  const label = el('label', 'Daily Reminder · While app is open');
  const time = el('input');
  time.type = 'time';
  time.value = get(KEYS.REMINDER_TIME) || '08:00';
  time.onchange = () => {
    if (time.value) set(KEYS.REMINDER_TIME, time.value);
  };
  label.append(time);
  const btn = button('', async () => {
    if (get(KEYS.REMINDERS)) set(KEYS.REMINDERS, false);
    else set(KEYS.REMINDERS, (await Notification.requestPermission()) === 'granted');
    refresh();
  });
  function refresh() {
    btn.disabled =
      !('Notification' in window && 'serviceWorker' in navigator) ||
      Notification.permission === 'denied';
    btn.textContent = btn.disabled
      ? 'Notifications unavailable'
      : get(KEYS.REMINDERS)
        ? 'Disable daily reminders'
        : 'Enable daily reminders';
  }
  refresh();
  group.append(label, btn);
  return group;
}
export async function init() {
  if ('Notification' in window && 'serviceWorker' in navigator) setInterval(check, 30000);
}
