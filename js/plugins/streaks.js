import { KEYS } from '../core/state.js';
import * as router from '../core/router.js';

export const name = 'plugin:streaks';

let badge = null;

function computeStreak(completedDays) {
  if (!Array.isArray(completedDays) || completedDays.length === 0) return 0;
  const completedSet = new Set(completedDays);
  let streak = 0;
  const d = new Date();
  for (let i = 0; i < 34; i++) {
    const dateStr = d.toISOString().slice(0, 10);
    if (completedSet.has(dateStr)) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function renderCalendar(completedDays) {
  const root = document.getElementById('root');
  if (!root) return;

  document.title = 'Consecration — Calendar';
  root.innerHTML = '';

  const completedSet = new Set(Array.isArray(completedDays) ? completedDays : []);
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = now.toISOString().slice(0, 10);

  const container = document.createElement('div');

  const h1 = document.createElement('h1');
  h1.className = 'anim-enter';
  h1.textContent = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  container.appendChild(h1);

  const grid = document.createElement('div');
  grid.className = 'calendar-grid';
  grid.setAttribute('role', 'grid');
  grid.setAttribute('aria-label', 'Prayer completion calendar');

  // Header row — display:contents makes children direct grid items for layout
  const headerRow = document.createElement('div');
  headerRow.className = 'calendar-grid__header';
  headerRow.setAttribute('role', 'row');
  for (const dayName of ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']) {
    const label = document.createElement('div');
    label.className = 'calendar-grid__day-label';
    label.setAttribute('role', 'columnheader');
    label.textContent = dayName;
    headerRow.appendChild(label);
  }
  grid.appendChild(headerRow);

  // slots[i] = null (empty) | button element (day cell)
  const slots = [];

  for (let i = 0; i < firstDay; i++) {
    const cell = document.createElement('div');
    cell.className = 'calendar-grid__cell calendar-grid__cell--empty';
    cell.setAttribute('aria-hidden', 'true');
    grid.appendChild(cell);
    slots.push(null);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isCompleted = completedSet.has(dateStr);
    const isToday = dateStr === todayStr;

    const cell = document.createElement('button');
    cell.className = 'calendar-grid__cell' +
      (isCompleted ? ' calendar-grid__cell--completed' : '') +
      (isToday ? ' calendar-grid__cell--today' : '');
    cell.textContent = String(d);
    cell.setAttribute('role', 'gridcell');
    cell.setAttribute('aria-label', isCompleted ? `Day ${d}, completed` : `Day ${d}`);
    cell.setAttribute('tabindex', slots.length === firstDay ? '0' : '-1');
    grid.appendChild(cell);
    slots.push(cell);
  }

  // Arrow-key navigation within the grid
  grid.addEventListener('keydown', (e) => {
    const current = document.activeElement;
    const idx = slots.indexOf(current);
    if (idx === -1) return;

    let delta = 0;
    if (e.key === 'ArrowRight') delta = 1;
    else if (e.key === 'ArrowLeft') delta = -1;
    else if (e.key === 'ArrowDown') delta = 7;
    else if (e.key === 'ArrowUp') delta = -7;
    else return;

    e.preventDefault();
    let next = idx + delta;
    const step = delta > 0 ? 1 : -1;
    while (next >= 0 && next < slots.length && slots[next] === null) next += step;
    if (next >= 0 && next < slots.length && slots[next]) {
      current.setAttribute('tabindex', '-1');
      slots[next].setAttribute('tabindex', '0');
      slots[next].focus();
    }
  });

  container.appendChild(grid);

  const backLink = document.createElement('a');
  backLink.href = '#/';
  backLink.className = 'btn btn--ghost';
  backLink.textContent = '← Back';
  container.appendChild(backLink);

  root.appendChild(container);

  // Move keyboard focus to the first day cell so arrow-key navigation works immediately
  const firstCell = slots.find(s => s !== null);
  if (firstCell) firstCell.focus();
}

export async function init(state, events) {
  badge = document.createElement('span');
  badge.className = 'badge';
  const initialStreak = state.get(KEYS.STREAK) || 0;
  badge.textContent = `🔥 ${initialStreak}`;
  badge.setAttribute('aria-label', `${initialStreak} day streak`);
  document.querySelector('.header-actions')?.appendChild(badge);

  events.on('day:complete', () => {
    const completedDays = state.get(KEYS.COMPLETED_DAYS) || [];
    const today = new Date().toISOString().slice(0, 10);
    if (!completedDays.includes(today)) completedDays.push(today);
    const newStreak = computeStreak(completedDays);
    state.set(KEYS.COMPLETED_DAYS, completedDays);
    state.set(KEYS.STREAK, newStreak);
  });

  state.subscribe(KEYS.STREAK, (streak) => {
    if (!badge) return;
    const s = streak || 0;
    badge.textContent = `🔥 ${s}`;
    badge.setAttribute('aria-label', `${s} day streak`);
  });

  router.on('/calendar', () => {
    renderCalendar(state.get(KEYS.COMPLETED_DAYS));
  });
}

export function destroy() {
  badge?.remove();
  badge = null;
}
