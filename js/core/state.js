const PREFIX = 'consecration.';
const memory = new Map();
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
  if (memory.has(key)) return memory.get(key);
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
    memory.delete(key);
  } catch {
    memory.set(key, value);
    document.getElementById('storage').hidden = false;
  }
  subscribers.get(key)?.forEach((cb) => cb(value));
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
  memory.clear();
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(PREFIX)) localStorage.removeItem(key);
    }
  } catch {
    document.getElementById('storage').hidden = false;
  }
}
