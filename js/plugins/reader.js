import { KEYS } from '../core/state.js';
import * as router from '../core/router.js';
import * as modeRegistry from '../modes/registry.js';

export const name = 'plugin:reader';

const dayCache = new Map();
const prayersCache = new Map();
let observer = null;
let stateRef = null;
let eventsRef = null;
let initialized = false;

// ── Helpers ───────────────────────────────────────────────────────────

function daysSince(dateStr) {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24));
}

function computeCurrentDay(startDate) {
  return Math.min(33, daysSince(startDate) + 1);
}

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

function isTodayCompleted(completedDays) {
  return Array.isArray(completedDays) && completedDays.includes(getToday());
}

// ── Route Fade ────────────────────────────────────────────────────────

function fadeOutRoot() {
  const root = document.getElementById('root');
  if (!root || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    return Promise.resolve();
  }
  root.setAttribute('data-fading', '');
  return new Promise((r) => setTimeout(r, 150));
}

function clearRoot() {
  const root = document.getElementById('root');
  if (!root) return null;
  root.removeAttribute('data-fading');
  if (observer) { observer.disconnect(); observer = null; }
  root.innerHTML = '';
  return root;
}

// ── Fetch ─────────────────────────────────────────────────────────────

async function loadSharedPrayers(mode) {
  if (!mode.sharedPrayersPath) return null;
  const path = mode.sharedPrayersPath();
  if (prayersCache.has(path)) return prayersCache.get(path);
  try {
    const res = await fetch(path);
    if (!res.ok) return null;
    const data = await res.json();
    prayersCache.set(path, data);
    return data;
  } catch { return null; }
}

async function fetchDay(modeName, dayNumber) {
  const key = `${modeName}:${dayNumber}`;
  if (dayCache.has(key)) return dayCache.get(key);
  const mode = modeRegistry.get(modeName);
  if (!mode) throw new Error(`Unknown mode: ${modeName}`);
  const [res, sharedPrayers] = await Promise.all([
    fetch(mode.prayerPath(dayNumber)),
    loadSharedPrayers(mode),
  ]);
  if (!res.ok) throw new Error(`HTTP ${res.status} loading day ${dayNumber}`);
  const data = await res.json();
  data._sharedPrayers = sharedPrayers;
  dayCache.set(key, data);
  return data;
}

// ── Section Renderers ─────────────────────────────────────────────────

function renderSectionPrayer(section) {
  const el = document.createElement('section');
  el.className = 'section-prayer';
  if (section.audioKey) el.dataset.audioKey = section.audioKey;
  const h = document.createElement('h2');
  h.textContent = section.title;
  const p = document.createElement('p');
  p.className = 'prose';
  p.textContent = section.text;
  el.append(h, p);
  return el;
}

function renderSectionScripture(section) {
  const el = document.createElement('section');
  el.className = 'section-scripture';
  const h = document.createElement('h2');
  h.textContent = section.reference;
  const bq = document.createElement('blockquote');
  bq.className = 'prose';
  bq.textContent = section.text;
  el.append(h, bq);
  if (section.note) {
    const note = document.createElement('p');
    note.className = 'section-scripture__note';
    note.textContent = section.note;
    el.appendChild(note);
  }
  return el;
}

function renderSectionMeditation(section) {
  const el = document.createElement('section');
  el.className = 'section-meditation';
  const h = document.createElement('h2');
  h.textContent = section.title;
  const p = document.createElement('p');
  p.className = 'prose';
  p.textContent = section.text;
  el.append(h, p);
  return el;
}

function renderSectionLitany(section) {
  const el = document.createElement('section');
  el.className = 'section-litany';
  const h = document.createElement('h2');
  h.textContent = section.title;
  const ul = document.createElement('ul');
  ul.className = 'prose';
  for (const item of section.items) {
    const li = document.createElement('li');
    li.textContent = item;
    ul.appendChild(li);
  }
  el.append(h, ul);
  return el;
}

function renderSection(section) {
  switch (section.type) {
    case 'prayer':     return renderSectionPrayer(section);
    case 'scripture':  return renderSectionScripture(section);
    case 'meditation': return renderSectionMeditation(section);
    case 'litany':     return renderSectionLitany(section);
    default:           return null;
  }
}

// ── Progress Bar ──────────────────────────────────────────────────────

function updateProgressBar(completedDays) {
  const fill = document.querySelector('.progress-bar__fill');
  if (!fill) return;
  const count = Array.isArray(completedDays) ? completedDays.length : 0;
  fill.style.width = `${(count / 33) * 100}%`;
  const bar = fill.closest('.progress-bar');
  if (bar) {
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuenow', String(count));
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', '33');
    bar.setAttribute('aria-label', `Day ${count} of 33 completed`);
  }
}

// ── Day Nav ───────────────────────────────────────────────────────────

function renderDayNav(day) {
  const nav = document.querySelector('.nav-day');
  if (!nav) return;
  nav.innerHTML = '';

  const prev = document.createElement('button');
  prev.className = 'btn btn--ghost';
  prev.setAttribute('aria-label', 'Previous day');
  prev.textContent = '← Previous';
  prev.disabled = day <= 1;
  if (day > 1) prev.addEventListener('click', () => router.navigate(`#/day/${day - 1}`));

  const indicator = document.createElement('span');
  indicator.className = 'nav-day__indicator';
  indicator.textContent = `Day ${day} of 33`;

  const next = document.createElement('button');
  next.className = 'btn btn--ghost';
  next.setAttribute('aria-label', 'Next day');
  next.textContent = 'Next →';
  next.disabled = day >= 33;
  if (day < 33) next.addEventListener('click', () => router.navigate(`#/day/${day + 1}`));

  nav.append(prev, indicator, next);
}

// ── Render Day ────────────────────────────────────────────────────────

function renderDay(dayData) {
  const root = clearRoot();
  if (!root) return;

  document.title = `Consecration — Day ${dayData.day}`;

  const completedDays = stateRef.get(KEYS.COMPLETED_DAYS);
  const article = document.createElement('article');
  article.setAttribute('role', 'article');

  const dayHeader = document.createElement('header');
  const h1 = document.createElement('h1');
  h1.className = 'anim-enter';
  h1.textContent = `Day ${dayData.day}: ${dayData.title}`;
  const themeEl = document.createElement('p');
  themeEl.className = 'day-theme anim-enter';
  themeEl.textContent = dayData.theme;
  dayHeader.append(h1, themeEl);
  article.appendChild(dayHeader);

  const sectionEls = [];
  for (const section of dayData.sections) {
    const el = renderSection(section);
    if (el) {
      el.classList.add('anim-enter');
      article.appendChild(el);
      sectionEls.push(el);
    }
  }

  if (dayData.dailyPrayers?.length && dayData._sharedPrayers) {
    const sep = document.createElement('hr');
    article.appendChild(sep);
    for (const key of dayData.dailyPrayers) {
      const prayer = dayData._sharedPrayers[key];
      if (!prayer) continue;
      const el = renderSection(prayer);
      if (el) {
        el.classList.add('anim-enter');
        article.appendChild(el);
        sectionEls.push(el);
      }
    }
  }

  const alreadyDone = isTodayCompleted(completedDays);
  const completeBtn = document.createElement('button');
  completeBtn.className = 'btn btn--primary complete-day-btn';
  completeBtn.textContent = alreadyDone ? '✓ Day Complete' : 'Complete Day';
  completeBtn.disabled = alreadyDone;
  completeBtn.setAttribute('aria-pressed', String(alreadyDone));
  if (alreadyDone) completeBtn.setAttribute('aria-disabled', 'true');

  completeBtn.addEventListener('click', () => {
    eventsRef.emit('day:complete', { day: dayData.day, date: new Date().toISOString() });
    completeBtn.textContent = '✓ Day Complete';
    completeBtn.disabled = true;
    completeBtn.setAttribute('aria-pressed', 'true');
    completeBtn.setAttribute('aria-disabled', 'true');
  });

  article.appendChild(completeBtn);
  root.appendChild(article);

  renderDayNav(dayData.day);
  updateProgressBar(completedDays);
  eventsRef.emit('reader:rendered', { day: dayData.day });

  // Swap entrance animation for scroll-reveal on section elements
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.remove('anim-scroll');
        entry.target.classList.add('anim-visible');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.1 });

  for (const el of sectionEls) {
    el.classList.remove('anim-enter');
    el.classList.add('anim-scroll');
    observer.observe(el);
  }
}

// ── Error View ────────────────────────────────────────────────────────

function renderError(dayNumber, modeName) {
  const root = clearRoot();
  if (!root) return;

  document.title = 'Consecration';

  const card = document.createElement('div');
  card.className = 'card';
  const h2 = document.createElement('h1');
  h2.textContent = `Unable to load Day ${dayNumber}`;
  const p = document.createElement('p');
  p.className = 'prose';
  p.textContent = 'There was a problem loading today’s prayer. Please check your connection and try again.';
  const btn = document.createElement('button');
  btn.className = 'btn btn--primary';
  btn.textContent = 'Try Again';
  btn.addEventListener('click', () => {
    dayCache.delete(`${modeName}:${dayNumber}`);
    showDay(dayNumber);
  });

  card.append(h2, p, btn);
  root.appendChild(card);
}

// ── Show Day ──────────────────────────────────────────────────────────

async function showDay(dayNumber) {
  const modeName = stateRef.get(KEYS.MODE) || 'mode:traditional';
  try {
    const data = await fetchDay(modeName, dayNumber);
    renderDay(data);
  } catch (err) {
    console.error('[plugin:reader] failed to load day:', err);
    renderError(dayNumber, modeName);
  }
}

// ── Onboarding ────────────────────────────────────────────────────────

function renderOnboarding() {
  const root = clearRoot();
  if (!root) return;

  document.title = 'Consecration';

  const nav = document.querySelector('.nav-day');
  if (nav) nav.innerHTML = '';

  const modes = modeRegistry.all();
  const currentMode = stateRef.get(KEYS.MODE) || 'mode:traditional';

  const card = document.createElement('div');
  card.className = 'card anim-enter';

  const h1 = document.createElement('h1');
  h1.textContent = 'Begin Your Consecration';
  const intro = document.createElement('p');
  intro.className = 'prose';
  intro.textContent = 'Start your 33-day journey of consecration. Choose your preferred mode and begin today.';

  const modeGroup = document.createElement('div');
  modeGroup.className = 'onboarding-mode';
  const modeLabel = document.createElement('label');
  modeLabel.setAttribute('for', 'mode-select');
  modeLabel.textContent = 'Consecration Mode';
  const modeSelect = document.createElement('select');
  modeSelect.id = 'mode-select';
  modeSelect.className = 'mode-select';
  for (const m of modes) {
    const opt = document.createElement('option');
    opt.value = m.name;
    opt.textContent = m.label;
    if (m.name === currentMode) opt.selected = true;
    modeSelect.appendChild(opt);
  }
  modeGroup.append(modeLabel, modeSelect);

  const dayGroup = document.createElement('div');
  dayGroup.className = 'onboarding-day';
  const dayLabel = document.createElement('label');
  dayLabel.setAttribute('for', 'day-select');
  dayLabel.textContent = 'Starting Day';
  const daySelect = document.createElement('select');
  daySelect.id = 'day-select';
  daySelect.className = 'day-select';
  for (let i = 1; i <= 33; i++) {
    const opt = document.createElement('option');
    opt.value = String(i);
    opt.textContent = i === 1 ? 'Day 1 — Start from the beginning' : `Day ${i}`;
    daySelect.appendChild(opt);
  }
  const dayHint = document.createElement('p');
  dayHint.className = 'onboarding-day__hint';
  dayHint.textContent = 'Joining partway through? Select the day you are currently on.';
  dayGroup.append(dayLabel, daySelect, dayHint);

  const startBtn = document.createElement('button');
  startBtn.className = 'btn btn--primary';
  startBtn.textContent = 'Start Today';
  startBtn.addEventListener('click', () => {
    stateRef.set(KEYS.MODE, modeSelect.value || 'mode:traditional');
    const selectedDay = Math.max(1, Math.min(33, parseInt(daySelect.value, 10) || 1));
    const d = new Date();
    d.setDate(d.getDate() - (selectedDay - 1));
    stateRef.set(KEYS.START_DATE, d.toISOString().slice(0, 10));
    router.navigate('#/');
  });

  card.append(h1, intro, modeGroup, dayGroup, startBtn);
  root.appendChild(card);
}

// ── Route Handler ─────────────────────────────────────────────────────

async function handleRoute(params = {}) {
  const startDate = stateRef.get(KEYS.START_DATE);
  const fadePromise = fadeOutRoot();

  if (!startDate) {
    await fadePromise;
    renderOnboarding();
    return;
  }

  let day;
  if (params.n !== undefined) {
    const n = parseInt(params.n, 10);
    day = isNaN(n) ? 1 : Math.max(1, Math.min(33, n));
  } else {
    day = computeCurrentDay(startDate);
  }

  const modeName = stateRef.get(KEYS.MODE) || 'mode:traditional';
  const fetchPromise = fetchDay(modeName, day).catch((err) => ({ __error: true, err }));
  const [result] = await Promise.all([fetchPromise, fadePromise]);

  if (result?.__error) {
    console.error('[plugin:reader] failed to load day:', result.err);
    renderError(day, modeName);
  } else {
    renderDay(result);
  }
}

// ── Plugin Lifecycle ──────────────────────────────────────────────────

export async function init(state, events) {
  stateRef = state;
  eventsRef = events;

  router.on('/', (params) => handleRoute(params));
  router.on('/day/:n', (params) => handleRoute(params));

  // Re-render on mode change (skip the immediate fire on subscribe)
  state.subscribe(KEYS.MODE, () => {
    if (!initialized) return;
    const startDate = state.get(KEYS.START_DATE);
    if (startDate) showDay(computeCurrentDay(startDate));
  });

  // Keep progress bar in sync with completed days
  state.subscribe(KEYS.COMPLETED_DAYS, (completedDays) => {
    updateProgressBar(completedDays);
  });

  initialized = true;
}

export function destroy() {
  if (observer) { observer.disconnect(); observer = null; }
  const root = document.getElementById('root');
  if (root) root.innerHTML = '';
  initialized = false;
}
