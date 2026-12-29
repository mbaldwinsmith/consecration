import { today, offset, pretty, actDelay } from '../core/journey.js';
import { details, el, select, link } from '../core/ui.js';
export const name = 'plugin:liturgical';
let calendar = [],
  regional = [];

export function planner(start, modeSelect) {
  const [label, region] = select(
    'Calendar',
    [
      ['fixed', 'Fixed anniversaries'],
      ['ew', 'England and Wales · 2027'],
    ],
    'fixed',
  );
  region.id = 'calendar';
  const feastLabel = el('label', 'Occasion');
  const list = el('select');
  list.id = 'occasion';
  feastLabel.append(list);
  const result = el('output');
  result.setAttribute('aria-live', 'polite');
  const hint = el('p', '', 'hint');
  function populate() {
    const local = region.value === 'ew';
    const now = today();
    const year = Number(now.slice(0, 4));
    const delay = actDelay(modeSelect.value);
    const dates = local
      ? regional
      : calendar.flatMap((f) =>
          [year, year + 1, year + 2, year + 3].map((y) => ({
            feast: f.feast,
            date: today(new Date(y, f.month - 1, f.day)),
          })),
        );
    const options = dates
      .filter((f) => f.feast.includes('Joseph') === (modeSelect.value === 'mode:joseph'))
      .sort((a, b) => a.date.localeCompare(b.date));
    list.replaceChildren(new Option('Choose a date…', ''));
    for (const item of options) {
      const date = offset(item.date, -delay);
      if (date < now || date > start.max) continue;
      const option = new Option(item.feast + ' · ' + pretty(item.date), date);
      option.dataset.feast = item.feast;
      if (item.source) option.dataset.source = item.source;
      list.add(option);
    }
    list.disabled = list.length === 1;
    hint.textContent =
      (local
        ? 'Verified observances for 2027 only.'
        : 'Fixed dates do not include local transfers.') +
      ' ' +
      (list.disabled
        ? 'No available dates. Enter a custom start date above.'
        : delay === 33
          ? 'The Act follows Day 33.'
          : 'The Act falls on Day 33.');
    result.replaceChildren();
  }
  list.onchange = () => {
    start.value = list.value || today();
    result.replaceChildren();
    if (!list.value) return;
    result.append(
      el(
        'p',
        'Start · ' +
          pretty(list.value) +
          '   /   Act · ' +
          pretty(offset(list.value, actDelay(modeSelect.value))),
      ),
    );
    const url = list.selectedOptions[0].dataset.source;
    if (url && /^https:\/\/(www\.)?liturgyoffice.org.uk\//.test(url)) {
      const source = link('Liturgy Office calendar ↗', url);
      source.target = '_blank';
      source.rel = 'noopener noreferrer';
      result.append(source);
    }
  };
  region.onchange = () => {
    if (list.value) {
      start.value = today();
      start.dispatchEvent(new Event('change'));
    }
    populate();
  };
  modeSelect.addEventListener('change', populate);
  start.addEventListener('input', () => {
    list.value = '';
    result.replaceChildren();
  });
  populate();
  return details('Suggested Start Dates', label, hint, feastLabel, result);
}
export async function init() {
  const read = async (path) => {
    try {
      const res = await fetch('data/' + path + '.json', { signal: AbortSignal.timeout(3500) });
      if (res.ok) return await res.json();
    } catch {}
    return [];
  };
  [calendar, regional] = await Promise.all(['liturgical-calendar', 'england-wales'].map(read));
}
