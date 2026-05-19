const PREFIX = 'consecration.';
const subscribers = new Map();

export const KEYS = {
  MODE: 'consecration.mode',
  START_DATE: 'consecration.startDate',
  COMPLETED_DAYS: 'consecration.completedDays',
  STREAK: 'consecration.streak',
  THEME: 'consecration.theme',
  REMINDERS: 'consecration.reminders',
  REMINDER_TIME: 'consecration.reminderTime',
};

export function get(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

export function set(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable (Safari Private Mode, quota exceeded) — state is in-memory only for this session
  }
  subscribers.get(key)?.forEach(cb => cb(value));
}

export function subscribe(key, callback) {
  if (!subscribers.has(key)) subscribers.set(key, new Set());
  subscribers.get(key).add(callback);
  callback(get(key));
}

export function unsubscribe(key, callback) {
  subscribers.get(key)?.delete(callback);
}

export function reset() {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(PREFIX)) localStorage.removeItem(key);
  }
}
