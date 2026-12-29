import { today, offset, pretty } from '../core/journey.js';
import { details, el } from '../core/ui.js';
export const name = 'plugin:liturgical';
let calendar = [];
export function planner(start, modeSelect) {
  const list = el('select');
  list.setAttribute('aria-label', 'Fixed dates');
  function populate() {
    list.replaceChildren(new Option('Choose a date…', ''));
    const now = today();
    const year = Number(now.slice(0, 4));
    const options = [];
    for (const f of calendar) {
      if (f.feast.includes('Joseph') !== (modeSelect.value === 'mode:joseph')) continue;
      for (const y of [year, year + 1, year + 2]) {
        const feast = today(new Date(y, f.month - 1, f.day));
        const date = offset(feast, -33);
        if (date >= now && date <= offset(now, 365))
          options.push([date, f.feast + ' · ' + pretty(feast)]);
      }
    }
    for (const [date, title] of options.sort()) list.add(new Option(title, date));
  }
  const result = el('output');
  function show() {
    result.textContent = list.value ? 'Starting Day · ' + pretty(list.value) : '';
  }
  list.onchange = () => {
    if (list.value) start.value = list.value;
    show();
  };
  modeSelect.addEventListener('change', () => {
    populate();
    show();
  });
  start.addEventListener('input', () => {
    list.value = '';
    show();
  });
  populate();
  const group = details(
    'Suggested Start Dates',
    el('p', 'Fixed dates · 33 days before · Check local transfers', 'hint'),
    list,
    result,
  );
  group.hidden = !calendar.length;
  return group;
}
export async function init() {
  try {
    const response = await fetch('data/liturgical-calendar.json', {
      signal: AbortSignal.timeout(3500),
    });
    if (response.ok) calendar = await response.json();
  } catch {}
}
