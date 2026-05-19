import { register } from './registry.js';

export const name = 'mode:traditional';
export const label = 'Traditional (St. Louis de Montfort)';
export const totalDays = 33;

export function prayerPath(day) {
  return `prayers/traditional/day-${String(day).padStart(2, '0')}.json`;
}

export function sharedPrayersPath() {
  return 'prayers/traditional/prayers.json';
}

export async function init(state, events) {
  register({ name, label, totalDays, prayerPath, sharedPrayersPath });
  events.emit('mode:registered', { name });
}
