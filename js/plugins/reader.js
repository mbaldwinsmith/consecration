import { get, set, KEYS } from '../core/state.js';
import * as router from '../core/router.js';
import * as registry from '../modes/registry.js';
import {
  active,
  begin,
  current,
  mode,
  today,
  offset,
  pretty,
  save,
  clamp,
  migrate,
  missed,
} from '../core/journey.js';
import {
  el,
  link,
  button,
  select,
  days,
  root,
  ready,
  revision,
  confirmAction,
  details,
} from '../core/ui.js';
import { planner } from './liturgical.js';

export const name = 'plugin:reader';
const cache = new Map();
async function json(path) {
  if (cache.has(path)) return cache.get(path);
  const response = await fetch(path);
  if (!response.ok) throw Error(path);
  const data = await response.json();
  cache.set(path, data);
  return data;
}
export async function load(n, path = mode()) {
  const [data, shared] = await Promise.all([
    json(path.prayerPath(n)),
    path.sharedPrayersPath && json(path.sharedPrayersPath()),
  ]);
  return {
    ...data,
    sections: [...data.sections, ...(data.dailyPrayers || []).map((id) => shared[id])],
  };
}
const wordCount = (data) =>
  data.sections.reduce(
    (count, s) => count + (s.text || s.items.join(' ')).trim().split(/\s+/).length,
    0,
  );
function startScreen() {
  const card = el('section', null, 'welcome');
  const intro = el('div', null, 'intro');
  const emblem = el('img');
  emblem.src = 'icons/fiat.svg';
  emblem.alt = '';
  intro.append(
    emblem,
    el('h1', 'Begin Your Consecration'),
    el(
      'p',
      'Start your 33-day journey of consecration. Choose your preferred mode and begin today.',
    ),
  );
  const form = el('form');
  const choices = el('fieldset', null, 'choices');
  choices.append(el('legend', 'Consecration Mode'));
  const selected = el('input');
  selected.type = 'hidden';
  const [field, day] = select('Starting Day', days, 1);
  day.id = 'day-select';
  day.options[0].text = 'Day 1 — Start from the beginning';
  const dateLabel = el('label', 'Start date');
  const date = el('input');
  date.type = 'date';
  date.value = date.min = today();
  date.max = offset(today(), 730);
  date.required = true;
  dateLabel.append(date);
  const plan = planner(date, selected);
  const submit = el('button', 'Start Today', 'primary');
  const hint = el('p', 'Joining partway through? Select the day you are currently on.', 'hint');
  const preview = el('div', null, 'preview');
  preview.setAttribute('aria-live', 'polite');
  async function update() {
    const path = registry.get(selected.value);
    const n = Number(day.value);
    const started = get('consecration.trips.' + path.name)?.[0];
    submit.textContent = started
      ? 'New journey'
      : date.value === today()
        ? 'Start Today'
        : 'Schedule';
    document.body.dataset.mode = selected.value.split(':')[1];
    preview.replaceChildren();
    if (started)
      preview.append(
        button(
          'Resume · Day ' + current(started),
          () => {
            set(KEYS.MODE, path.name);
            router.navigate('#/');
          },
          'resume',
        ),
      );
    try {
      const data = await load(n, path);
      if (selected.value === path.name && Number(day.value) === n)
        preview.append(
          el('small', 'Day ' + n + ' · ' + wordCount(data).toLocaleString() + ' words'),
          el('p', data.title),
        );
    } catch {}
  }
  for (const path of registry.all()) {
    const input = el('input');
    input.type = 'radio';
    input.name = 'mode';
    input.value = path.name;
    input.checked = path === mode();
    if (input.checked) selected.value = path.name;
    const choice = el('label');
    const [title, by] = path.label.split(' (');
    choice.append(input, el('span', title), el('small', by?.replace(')', '') || ''));
    input.onchange = () => {
      selected.value = path.name;
      date.value = today();
      selected.dispatchEvent(new Event('change'));
      update();
    };
    choices.append(choice);
  }
  day.onchange = () => {
    date.value = today();
    date.dispatchEvent(new Event('input'));
    update();
  };
  date.onchange = () => {
    day.value = '1';
    update();
  };
  plan.querySelector('select').addEventListener('change', () => {
    day.value = '1';
    update();
  });
  form.onsubmit = (e) => {
    e.preventDefault();
    const n = clamp(day.value);
    function go() {
      set(KEYS.MODE, selected.value);
      begin(offset(date.value, 1 - n), n);
      router.navigate('#/');
    }
    if (get('consecration.trips.' + selected.value)?.length)
      confirmAction('New journey?', 'Archive current journey and start again?', 'New journey', go);
    else go();
  };
  form.append(choices, preview, field, hint, dateLabel, plan, submit);
  card.append(intro, form);
  root.append(card);
  update();
  ready();
}

function section(s, i) {
  const block = el('section', null, s.type);
  block.id = 'section-' + i;
  if (s.audioKey) block.dataset.audioKey = s.audioKey;
  const title = el('h2', s.title || s.reference);
  block.append(title);
  if (s.id?.includes('consecration')) {
    block.classList.add('act');
    block.append(
      button(
        'Print',
        () => {
          document.body.classList.add('printing');
          window.print();
          document.body.classList.remove('printing');
        },
        'print',
      ),
    );
  }
  if (s.items) {
    const list = el('ul');
    for (const item of s.items) {
      const li = el('li');
      const match = item.match(
        /(pray for us|have mercy on us|hear us|graciously hear us|save us|enter our hearts|sanctify us)\.$/i,
      );
      if (match) li.append(item.slice(0, match.index), el('em', match[0]));
      else li.textContent = item;
      list.append(li);
    }
    block.append(list);
  } else {
    for (const part of s.text.split(/\n\n/)) {
      if (part === '---') block.append(el('hr'));
      else
        block.append(
          el(
            s.type === 'scripture' ? 'blockquote' : 'p',
            part,
            part.startsWith('Note:') ? 'note' : '',
          ),
        );
    }
  }
  if (s.note) block.append(el('p', s.note, 'note'));
  const print = block.querySelector('.print');
  if (print) block.append(print);
  return block;
}
function render(data, events) {
  const n = data.day;
  const article = el('article');
  const heading = el('header');
  heading.append(
    link(mode().label + ' · Day ' + n + ' of 33', '#/journey', 'eyebrow'),
    el('h1', data.title),
    el('p', data.theme),
  );
  article.append(heading);
  const index = details('In this reading');
  for (const [i, s] of data.sections.entries()) {
    const block = section(s, i);
    const jump = button(s.title || s.reference, () => {
      index.open = false;
      const h = block.querySelector('h2');
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
      h.scrollIntoView();
    });
    index.append(jump);
    article.append(block);
    if (block.classList.contains('act')) heading.append(button(s.title, jump.onclick, 'shortcut'));
  }
  heading.append(index);
  const undo = button(
    'Undo completion',
    () => {
      const trip = active();
      delete trip.done[n];
      save(trip);
      refresh();
      complete.focus();
      status.textContent = 'Completion removed';
    },
    'shortcut',
  );
  const complete = button(
    '',
    () => {
      const trip = active();
      trip.done[n] = today();
      delete trip.summaries[n];
      save(trip);
      refresh();
      status.textContent = '✓ Day Complete';
    },
    'primary complete-day-btn',
  );
  const status = el('span', null, 'sr-only');
  status.setAttribute('role', 'status');
  function refresh() {
    complete.disabled = !!active().done[n];
    undo.hidden = !complete.disabled;
    complete.textContent = complete.disabled ? '✓ Day Complete' : 'Complete Day';
  }
  refresh();
  article.append(
    complete,
    status,
    undo,
    button(
      'Read from beginning',
      () => {
        window.scrollTo(0, 0);
        heading.querySelector('h1').focus({ preventScroll: true });
      },
      'shortcut',
    ),
  );
  if (n === 33)
    article.append(
      link('Journey', '#/journey', 'shortcut'),
      link('New journey', '#/start', 'shortcut'),
    );
  if (missed(active()).length) article.append(link('Catch up', '#/catchup', 'shortcut'));
  root.append(article);
  const nav = document.querySelector('.nav-day');
  nav.append(
    n > 1 ? link('← Previous', '#/day/' + (n - 1)) : el('span'),
    link('Day ' + n + ' of 33', '#/journey'),
    n < 33 ? link('Next →', '#/day/' + (n + 1)) : link('Journey', '#/journey'),
  );
  document.querySelector('#tools').hidden = false;
  ready(n);
  events.emit('reader:rendered', { day: n });
}
export function error(n) {
  root.replaceChildren(
    el('h1', 'Unable to load Day ' + n),
    el(
      'p',
      'There was a problem loading today’s prayer. Please check your connection and try again.',
    ),
    button('Try Again', () => router.navigate(location.hash || '#/')),
  );
  ready();
}
export async function init(state, events) {
  migrate();
  const open = async ({ n }) => {
    const trip = active();
    if (!trip) return startScreen();
    if (!n && trip.start > today()) {
      root.append(
        el('h1', mode().label),
        el('p', 'Start date · ' + pretty(trip.start)),
        link('Journey', '#/journey', 'primary'),
        link('Settings', '#/settings', 'shortcut'),
      );
      ready();
      return;
    }
    const day = n ? clamp(n) : current(trip);
    const token = revision;
    try {
      const data = await load(day);
      if (token === revision) render(data, events);
    } catch (e) {
      if (token === revision) {
        console.error(e);
        error(day);
      }
    }
  };
  router.on('/', open);
  router.on('/day/:n', open);
  router.on('/start', startScreen);
}
