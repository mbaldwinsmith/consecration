import { get, set, KEYS } from '../core/state.js';
import * as router from '../core/router.js';
import * as registry from '../modes/registry.js';
import {
  active,
  actDate,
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
import { printOptions, occasion, celebration } from './consecration.js';
import { planner } from './liturgical.js';

export const name = 'plugin:reader';
const cache = new Map();
const descriptions = {
  traditional:
    'Follow the four stages of St Louis de Montfort’s preparation, with readings, hymns and litanies.',
  contemporary:
    'Pray with Scripture and explore Mary’s place in the life of Christ through reflection and journalling.',
  lite: 'A short prayer, a few lines of Scripture and a moment to reflect.',
  joseph: 'Explore the life of St Joseph through Scripture, meditation and prayer.',
};
const names = {
  marian:
    'Over thirty-three days, prepare to give yourself to Jesus through Mary. Choose a path and a starting date, or return to the day you have reached.',
  joseph:
    'Spend thirty-three days in the company of St Joseph, reflecting on his life and preparing to entrust yourself to his care.',
};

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
    sections: [
      ...data.sections,
      ...(data.dailyPrayers || []).map((id) => ({ ...shared[id], sharedKey: id })),
    ],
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
  intro.append(emblem, el('h1', 'Begin Your Consecration'), el('p', names.marian));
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
    const pathName = document.body.dataset.mode;
    intro.querySelector('p').textContent = pathName === 'joseph' ? names.joseph : names.marian;
    preview.replaceChildren(el('p', descriptions[pathName]));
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
  plan.querySelector('#occasion').addEventListener('change', () => {
    day.value = '1';
    update();
  });
  form.onsubmit = (e) => {
    e.preventDefault();
    const n = clamp(day.value);
    function go() {
      set(KEYS.MODE, selected.value);
      begin(
        offset(date.value, 1 - n),
        n,
        plan.querySelector('#occasion').selectedOptions[0]?.dataset.feast,
      );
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

function section(s, i, attribution) {
  const block = el('section', null, s.type);
  block.id = 'section-' + i;
  if (s.audioKey) block.dataset.audioKey = s.audioKey;
  const title = el('h2', s.title || s.reference);
  block.append(title);
  if (s.id?.includes('consecration')) {
    block.classList.add('act');
  }
  if (attribution)
    block.append(
      details(s.type === 'scripture' ? 'Text comparison' : 'Source note', el('p', attribution)),
    );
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
  if (block.classList.contains('act')) printOptions(block);
  return block;
}
function attribution(s, n, sources, scripture) {
  const path = mode().name.split(':')[1] + '/' + n;
  if (s.type === 'scripture')
    return (
      (scripture[path] || 'Translation unconfirmed. See the cited passage for context.')
        .replace(/\bRSVCE\b/g, 'Revised Standard Version Catholic Edition')
        .replace(/\bESV\b/g, 'English Standard Version') +
      ' A comparison does not identify the original edition.'
    );
  const key = s.sharedKey ? 'shared/' + s.sharedKey : path + '/' + s.id;
  return sources[key] || (s.type === 'meditation' ? 'Editorial reflection for this journey.' : '');
}

function render(data, events, sources, scripture, separate) {
  if (separate) {
    const act = data.sections.find((s) => s.id === 'act-of-consecration');
    celebration(section(act, 0, attribution(act, 33, sources, scripture)));
    events.emit('reader:rendered', { day: 33 });
    return;
  }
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
    const block = section(s, i, attribution(s, n, sources, scripture));
    const jump = button(s.title || s.reference, () => {
      index.open = false;
      const h = block.querySelector('h2');
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
      h.scrollIntoView();
    });
    index.append(jump);
    article.append(block);
    if (block.classList.contains('act')) {
      heading.append(button(s.title, jump.onclick, 'shortcut'));
      if (data.instruction) {
        block.querySelector('h2').after(el('p', data.instruction, 'invitation preparation'));
        article.append(
          link('Consecration Day · ' + pretty(actDate(active())), '#/consecration', 'shortcut'),
        );
      } else article.append(occasion());
    }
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
      undo.focus();
      status.textContent = '✓ Day Complete';
    },
    'primary complete-day-btn',
  );
  const status = el('span', null, 'sr-only');
  status.setAttribute('role', 'status');
  function refresh() {
    complete.disabled = !!active().done[n];
    undo.hidden = !complete.disabled;
    complete.textContent = complete.disabled ? '✓ Day Complete' : 'Conclude today’s prayer';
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
  if (missed(active()).length)
    article.append(link('Previous reflections', '#/catchup', 'shortcut'));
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
  const open = async ({ n, ceremony = false }) => {
    const trip = active();
    if (!trip) return startScreen();
    if (!n && trip.start > today()) {
      root.append(
        el('h1', mode().label),
        el('p', 'Start date · ' + pretty(trip.start), 'centre'),
        el('p', (trip.feast || 'Act of Consecration') + ' · ' + pretty(actDate(trip)), 'centre'),
        link('Journey', '#/journey', 'primary'),
        link('Settings', '#/settings', 'shortcut'),
      );
      ready();
      return;
    }
    const separate =
      mode().name === 'mode:traditional' && (ceremony || (!n && today() >= actDate(trip)));
    const day = separate ? 33 : n ? clamp(n) : current(trip);
    const token = revision;
    try {
      const [data, sources, scripture] = await Promise.all([
        load(day),
        json('data/sources.json'),
        json('data/scripture.json'),
      ]);
      if (token === revision) render(data, events, sources, scripture, separate);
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
  router.on('/consecration', () => open({ n: 33, ceremony: true }));
}
