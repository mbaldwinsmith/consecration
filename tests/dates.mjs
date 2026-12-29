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

import { actDate, anniversary } from '../js/core/journey.js';
assert.equal(actDate({ start: '2027-03-03' }, 'mode:traditional'), '2027-04-05');
for (const path of ['contemporary', 'lite', 'joseph']) {
  assert.equal(actDate({ start: '2027-03-04' }, 'mode:' + path), '2027-04-05');
}
assert.equal(anniversary('2028-02-29'), '2029-02-28');
assert.equal(anniversary('2028-12-31'), '2029-12-31');
