import { register } from './registry.js';

export const name = 'mode:lite';
export const label = 'Lite';
export const totalDays = 33;

export function prayerPath(day) {
  return `prayers/lite/day-${String(day).padStart(2, '0')}.json`;
}

export async function init(state, events) {
  register({ name, label, totalDays, prayerPath });
  events.emit('mode:registered', { name });
  console.log(`[${name}] registered`);
}
