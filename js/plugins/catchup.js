import { KEYS } from '../core/state.js';
import * as router from '../core/router.js';
import * as modeRegistry from '../modes/registry.js';

export const name = 'plugin:catchup';

let stateRef = null;
let banner = null;
let dismissed = false;
const dayCache = new Map();

function getMissedDays() {
  const startDate = stateRef.get(KEYS.START_DATE);
  const completedDays = stateRef.get(KEYS.COMPLETED_DAYS) || [];
  if (!startDate) return [];

  const daysSinceStart = Math.floor(
    (Date.now() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)
  );
  const missed = [];

  for (let d = 1; d <= Math.min(daysSinceStart, 33); d++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + d - 1);
    const dateStr = date.toISOString().slice(0, 10);
    if (!completedDays.includes(dateStr)) {
      missed.push({ day: d, date: dateStr });
    }
  }
  return missed;
}

function updateBanner() {
  if (dismissed) return;
  const missed = getMissedDays();

  if (!banner) {
    banner = document.createElement('div');
    banner.className = 'catchup-banner';
    banner.setAttribute('role', 'status');
    const header = document.querySelector('header');
    if (header) header.insertAdjacentElement('afterend', banner);
    else document.body.prepend(banner);
  }

  if (missed.length === 0) {
    banner.hidden = true;
    return;
  }

  banner.hidden = false;
  banner.innerHTML = '';

  const msg = document.createElement('span');
  msg.textContent = `You're ${missed.length} day${missed.length !== 1 ? 's' : ''} behind — `;

  const link = document.createElement('a');
  link.href = '#/catchup';
  link.className = 'catchup-banner__link';
  link.textContent = 'Catch up';

  const dismissBtn = document.createElement('button');
  dismissBtn.className = 'btn--icon catchup-banner__dismiss';
  dismissBtn.setAttribute('aria-label', 'Dismiss catch-up notification');
  dismissBtn.textContent = '×';
  dismissBtn.addEventListener('click', () => {
    dismissed = true;
    banner.hidden = true;
  });

  banner.append(msg, link, dismissBtn);
}

async function fetchDaySummary(dayNumber) {
  const modeName = stateRef.get(KEYS.MODE) || 'mode:traditional';
  const key = `${modeName}:${dayNumber}`;
  if (dayCache.has(key)) return dayCache.get(key);
  const mode = modeRegistry.get(modeName);
  if (!mode) return null;
  try {
    const res = await fetch(mode.prayerPath(dayNumber));
    if (!res.ok) return null;
    const data = await res.json();
    dayCache.set(key, data);
    return data;
  } catch {
    return null;
  }
}

async function renderCatchup() {
  const root = document.getElementById('root');
  if (!root) return;

  document.title = 'Consecration — Catch Up';
  root.innerHTML = '';

  const missed = getMissedDays();

  const h1 = document.createElement('h1');
  h1.className = 'anim-enter';
  h1.textContent = 'Catch Up';
  root.appendChild(h1);

  if (missed.length === 0) {
    const p = document.createElement('p');
    p.className = 'prose';
    p.textContent = "You're all caught up! Keep going.";
    root.appendChild(p);
  } else {
    for (const { day } of missed) {
      const data = await fetchDaySummary(day);
      const card = document.createElement('div');
      card.className = 'card anim-enter';

      const h2 = document.createElement('h2');
      h2.textContent = `Day ${day}${data?.title ? `: ${data.title}` : ''}`;

      const p = document.createElement('p');
      p.className = 'prose';
      p.textContent = data?.catchupSummary || 'Summary not available.';

      card.append(h2, p);
      root.appendChild(card);
    }

    const markAllBtn = document.createElement('button');
    markAllBtn.className = 'btn btn--primary';
    markAllBtn.textContent = 'Mark all as caught up';
    markAllBtn.addEventListener('click', () => {
      const completedDays = stateRef.get(KEYS.COMPLETED_DAYS) || [];
      for (const { date } of missed) {
        if (!completedDays.includes(date)) completedDays.push(date);
      }
      stateRef.set(KEYS.COMPLETED_DAYS, completedDays);
      dismissed = true;
      if (banner) banner.hidden = true;
      router.navigate('#/');
    });
    root.appendChild(markAllBtn);
  }

  const backLink = document.createElement('a');
  backLink.href = '#/';
  backLink.className = 'btn btn--ghost';
  backLink.textContent = '← Back';
  root.appendChild(backLink);
}

export async function init(state, events) {
  stateRef = state;

  router.on('/catchup', () => renderCatchup());

  events.on('day:complete', () => {
    dismissed = false;
    updateBanner();
  });

  updateBanner();
}

export function destroy() {
  banner?.remove();
  banner = null;
}
