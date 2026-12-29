import assert from 'node:assert/strict';
import { today, offset, distance, current, missed, streak } from '../js/core/journey.js';
for (const date of ['2026-03-29', '2026-10-25', '2028-02-29', '2027-01-01']) {
  assert.equal(today(new Date(date + 'T00:15:00')), date);
  assert.equal(distance(offset(date, -33), date), 33);
  assert.equal(offset(offset(date, -33), 33), date);
}
const trip = { start: offset(today(), -7), first: 8, done: {}, summaries: {} };
assert.equal(current(trip), 8);
assert.deepEqual(missed(trip), []);
trip.first = 1;
trip.done = { 1: today(), 2: today(), 4: offset(today(), -1) };
trip.summaries = { 3: today() };
assert.deepEqual(missed(trip), [5, 6, 7]);
assert.equal(streak(trip), 2);
