import { get } from '../core/state.js';
import {
  active,
  actDate,
  anniversary,
  current,
  mode,
  offset,
  pretty,
  streak,
  trips,
  missed,
  today,
} from '../core/journey.js';
import { el, link, root, ready, revision, details } from '../core/ui.js';
import * as router from '../core/router.js';
import { load } from './reader.js';

export const name = 'plugin:streaks';
async function journey() {
  const trip = active();
  if (!trip) return router.navigate('#/');
  const token = revision;
  const count = Object.keys(trip.done).length;
  root.append(el('h1', 'Journey'), el('p', mode().label, 'centre'));
  const traditional = mode().name === 'mode:traditional';
  const date = actDate(trip);
  const links = el('div', null, 'links');
  links.append(
    link(
      trip.start > today()
        ? 'Start date · ' + pretty(trip.start)
        : traditional && today() >= date
          ? 'Consecration Day'
          : 'Today · Day ' + current(trip),
      '#/',
      'primary',
    ),
  );
  if (missed(trip).length) links.append(link('Previous reflections', '#/catchup'));
  links.append(link('New journey', '#/start'));
  root.append(links);
  root.append(
    link(
      (trip.feast || 'Act of Consecration') + ' · ' + pretty(date),
      traditional ? '#/consecration' : '#/day/33',
      'shortcut',
    ),
  );
  if (trip.consecrated)
    root.append(
      el(
        'p',
        'Recorded · ' +
          pretty(trip.consecrated) +
          ' · First anniversary · ' +
          pretty(anniversary(trip.consecrated)),
        'centre',
      ),
    );
  if (get('consecration.tracking'))
    root.append(el('p', count + ' of 33 completed · Streak ' + streak(trip), 'centre'));
  const list = el('div', null, 'days');
  root.append(list);
  const items = [];
  for (let n = 1; n <= 33; n++) {
    const a = link('', '#/day/' + n);
    const date = offset(trip.start, n - 1);
    const title = el('span', 'Day ' + n);
    a.append(el('b', String(n)), title, el('small', pretty(date)));
    if (date === today()) a.setAttribute('aria-current', 'date');
    if (trip.done[n] || trip.summaries[n]) {
      const flag = el('span', trip.done[n] ? '✓' : '◐');
      flag.append(el('span', trip.done[n] ? 'Day Complete' : 'Summary', 'sr-only'));
      a.append(flag);
    }
    items.push([a, title]);
    list.append(a);
  }
  if (trips().length > 1)
    root.append(
      details(
        'Archive',
        ...trips()
          .slice(1)
          .map((t) =>
            el(
              'p',
              pretty(t.start) +
                ' · ' +
                Object.keys(t.done).length +
                ' of 33 completed' +
                (t.consecrated ? ' · Consecrated ' + pretty(t.consecrated) : ''),
            ),
          ),
      ),
    );
  ready();
  await Promise.all(
    items.map(async ([a, title], i) => {
      try {
        const data = await load(i + 1);
        if (token !== revision) return;
        title.textContent = data.title;
        if (data.phase && [1, 13, 20, 27].includes(data.day)) a.before(el('h2', data.theme));
      } catch {} // Links stay usable even when a title is unavailable.
    }),
  );
}
export async function init() {
  router.on('/journey', journey);
  router.on('/calendar', journey);
}
