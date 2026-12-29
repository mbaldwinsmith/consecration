import { get, set, reset, KEYS } from '../core/state.js';
import { active, current, mode, offset, save, today } from '../core/journey.js';
import * as registry from '../modes/registry.js';
import {
  el,
  link,
  button,
  select,
  toggle,
  days,
  root,
  ready,
  confirmAction,
  details,
} from '../core/ui.js';
import * as router from '../core/router.js';
import { reminder } from './reminders.js';
export const name = 'plugin:settings';
const size = 'consecration.size',
  spacing = 'consecration.spacing';

function appearance() {
  document.documentElement.style.setProperty('--size', (get(size) || 1.25) + 'rem');
  document.documentElement.style.setProperty('--line', get(spacing) || 1.75);
}
function render() {
  root.append(el('h1', 'Settings'), link('← Back', '#/', 'shortcut'));
  const panel = el('section', null, 'panel');
  const [font, f] = select(
    'Text size',
    [
      [1, '100%'],
      [1.125, '112%'],
      [1.25, '125%'],
      [1.5, '150%'],
      [1.75, '175%'],
      [2, '200%'],
    ],
    get(size) || 1.25,
  );
  const [lines, l] = select(
    'Line spacing',
    [
      [1.5, '1.5'],
      [1.75, '1.75'],
      [2, '2'],
    ],
    get(spacing) || 1.75,
  );
  f.onchange = () => {
    set(size, Number(f.value));
    appearance();
  };
  l.onchange = () => {
    set(spacing, Number(l.value));
    appearance();
  };
  panel.append(
    el('h2', 'Reader'),
    font,
    lines,
    el('p', mode().label, 'sample'),
    toggle('Show streak and counts in Journey', 'consecration.tracking'),
    toggle(
      'Bible tooltips · external Logos script (reload to fully disable)',
      'consecration.refs',
      () => location.reload(),
    ),
  );
  root.append(panel);
  const paths = el('section', null, 'panel');
  paths.append(el('h2', 'Consecration Mode'));
  for (const path of registry.all()) {
    const trip = get('consecration.trips.' + path.name)?.[0];
    const btn = button(path.label + (trip ? ' · Day ' + current(trip) : ''), () => {
      set(KEYS.MODE, path.name);
      router.navigate('#/');
    });
    btn.disabled = path === mode();
    paths.append(btn);
  }
  paths.append(link('New journey', '#/start', 'shortcut'));
  const trip = active();
  if (trip) {
    const [field, day] = select('I am currently on', days, current(trip));
    const update = button('Update Day', () => {
      const n = Number(day.value);
      const latest = active();
      const newStart = offset(today(), 1 - n);
      if (latest.start !== newStart) delete latest.feast;
      latest.start = newStart;
      latest.first = n;
      save(latest);
      router.navigate('#/');
    });
    paths.append(
      details(
        'Current Day',
        el('p', 'Joined partway through the consecration? Update which day you are currently on.'),
        field,
        update,
      ),
    );
  }
  root.append(
    paths,
    details('Daily Reminder', reminder()),
    details(
      'Reset Progress',
      el(
        'p',
        'This will permanently erase all your completed days, streak, start date, and settings. You will return to the beginning.',
      ),
      button('Reset all progress', () =>
        confirmAction(
          'Reset all progress?',
          'All prayer progress, streak, and settings will be permanently deleted. This cannot be undone.',
          'Reset everything',
          () => {
            reset();
            location.replace('/');
            location.reload();
          },
        ),
      ),
    ),
  );
  ready();
}
export async function init() {
  appearance();
  router.on('/settings', render);
}
