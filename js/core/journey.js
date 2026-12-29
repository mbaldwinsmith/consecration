import { get, set, KEYS } from './state.js';
import * as registry from '../modes/registry.js';

const DAY = 86400000;
export function today(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}
// Civil dates only. UTC here is a day-number representation, never a local instant.
export const offset = (date, n) => new Date(Date.parse(date) + n * DAY).toISOString().slice(0, 10);
export const distance = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
export const pretty = (date) =>
  new Date(date + 'T12:00:00').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
export const clamp = (n) => Math.min(33, Math.max(1, parseInt(n, 10) || 1));
export const current = (trip) => clamp(distance(trip.start, today()) + 1);
export const mode = () => registry.get(get(KEYS.MODE)) || registry.all()[0];
export const key = () => 'consecration.trips.' + mode().name;
export const trips = () => get(key()) || [];
export const active = () => trips()[0];
export function save(trip) {
  const all = trips();
  if (!trip || trip.id !== all[0]?.id) return;
  set(key(), [trip, ...all.slice(1)]);
}
export function identity() {
  const trip = active();
  return [key(), trip?.id, trip?.start].join('/');
}

export function begin(start, first = 1, feast = '') {
  const trip = { id: crypto.randomUUID(), start, first, done: {}, summaries: {}, positions: {} };
  if (feast) trip.feast = feast;
  set(key(), [trip, ...trips()]);
  return trip;
}

export function migrate() {
  if (get('consecration.migrated')) return;
  const start = get(KEYS.START_DATE);
  if (!active() && /^\d{4}-\d\d-\d\d$/.test(start) && Number.isFinite(Date.parse(start))) {
    const trip = begin(start);
    const days = get(KEYS.COMPLETED_DAYS);
    for (const date of Array.isArray(days) ? days : []) {
      const day = distance(start, date) + 1;
      if (day >= 1 && day <= 33) trip.done[day] = date;
    }
    save(trip);
  }
  // Retain the original date list unchanged, including out-of-range entries.
  set('consecration.migrated', true);
}

export function missed(trip) {
  const list = [];
  for (let n = trip.first; n <= Math.min(33, distance(trip.start, today())); n++)
    if (!trip.done[n] && !trip.summaries[n]) list.push(n);
  return list;
}
export function streak(trip) {
  const dates = new Set(Object.values(trip.done));
  let d = today(),
    count = 0;
  if (!dates.has(d)) d = offset(d, -1);
  while (dates.has(d)) {
    count++;
    d = offset(d, -1);
  }
  return count;
}

// The preparation is 33 days in every path. Only Traditional adds a separate day.
export const actDelay = (path) => (path === 'mode:traditional' ? 33 : 32);
export const actDate = (trip, path = mode().name) => offset(trip.start, actDelay(path));
export function anniversary(date) {
  const next = Number(date.slice(0, 4)) + 1 + date.slice(4);
  return offset(next, 0) === next ? next : next.slice(0, 5) + '02-28';
}
