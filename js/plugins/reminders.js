import { KEYS } from '../core/state.js';

export const name = 'plugin:reminders';

let button = null;

function messageServiceWorker(data) {
  if (!navigator.serviceWorker) return;
  navigator.serviceWorker.ready
    .then(reg => reg.active?.postMessage(data))
    .catch(() => {});
}

function updateButton(enabled) {
  if (!button) return;
  button.textContent = enabled ? '🔔' : '🔕';
  button.setAttribute('aria-label', enabled ? 'Disable daily reminders' : 'Enable daily reminders');
}

export async function init(state, events) {
  if (!('Notification' in window) || Notification.permission === 'denied') return;

  const enabled = state.get(KEYS.REMINDERS) || false;

  button = document.createElement('button');
  button.className = 'btn--icon';
  updateButton(enabled);

  button.addEventListener('click', async () => {
    const currentlyEnabled = state.get(KEYS.REMINDERS) || false;

    if (!currentlyEnabled) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        const reminderTime = state.get(KEYS.REMINDER_TIME) || '08:00';
        state.set(KEYS.REMINDERS, true);
        state.set(KEYS.REMINDER_TIME, reminderTime);
        messageServiceWorker({ type: 'SCHEDULE_REMINDER', time: reminderTime });
        updateButton(true);
      } else if (permission === 'denied') {
        button.remove();
        button = null;
      }
    } else {
      state.set(KEYS.REMINDERS, false);
      messageServiceWorker({ type: 'CANCEL_REMINDER' });
      updateButton(false);
    }
  });

  document.querySelector('.header-actions')?.appendChild(button);
}

export function destroy() {
  button?.remove();
  button = null;
}
