import { KEYS } from '../core/state.js';
import * as router from '../core/router.js';
import * as modeRegistry from '../modes/registry.js';

export const name = 'plugin:settings';

let stateRef = null;
let eventsRef = null;
let settingsBtn = null;

function trapFocus(modal) {
  const selector = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  modal.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusable = Array.from(modal.querySelectorAll(selector));
    if (!focusable.length) { e.preventDefault(); return; }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
}

function messageServiceWorker(data) {
  if (!navigator.serviceWorker) return;
  navigator.serviceWorker.ready
    .then(reg => reg.active?.postMessage(data))
    .catch(() => {});
}

function showConfirmModal(message, onConfirm) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'modal-title');

  const h2 = document.createElement('h2');
  h2.id = 'modal-title';
  h2.textContent = 'Reset all progress?';

  const p = document.createElement('p');
  p.className = 'prose';
  p.textContent = message;

  const actions = document.createElement('div');
  actions.className = 'modal-actions';

  const cancelBtn = document.createElement('button');
  cancelBtn.className = 'btn btn--ghost';
  cancelBtn.textContent = 'Cancel';
  cancelBtn.addEventListener('click', () => {
    overlay.remove();
    document.querySelector('.settings-reset-btn')?.focus();
  });

  const confirmBtn = document.createElement('button');
  confirmBtn.className = 'btn btn--primary';
  confirmBtn.textContent = 'Reset everything';
  confirmBtn.addEventListener('click', () => {
    overlay.remove();
    onConfirm();
  });

  actions.append(cancelBtn, confirmBtn);
  modal.append(h2, p, actions);
  overlay.appendChild(modal);
  document.body.appendChild(overlay);
  trapFocus(modal);
  cancelBtn.focus();

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      overlay.remove();
      document.querySelector('.settings-reset-btn')?.focus();
    }
  });

  const keyHandler = (e) => {
    if (e.key === 'Escape') {
      overlay.remove();
      document.querySelector('.settings-reset-btn')?.focus();
      document.removeEventListener('keydown', keyHandler);
    }
  };
  document.addEventListener('keydown', keyHandler);
}

function renderSettings() {
  const root = document.getElementById('root');
  if (!root) return;

  document.title = 'Consecration — Settings';
  root.innerHTML = '';
  const nav = document.querySelector('.nav-day');
  if (nav) nav.innerHTML = '';

  const h1 = document.createElement('h1');
  h1.className = 'anim-enter';
  h1.textContent = 'Settings';
  root.appendChild(h1);

  // ── Mode Selection ──────────────────────────────────────────────────
  const modeSection = document.createElement('section');
  modeSection.className = 'card settings-section anim-enter';

  const fieldset = document.createElement('fieldset');
  fieldset.className = 'settings-fieldset';

  const legend = document.createElement('legend');
  legend.textContent = 'Consecration Mode';
  fieldset.appendChild(legend);

  const modes = modeRegistry.all();
  const currentMode = stateRef.get(KEYS.MODE) || 'mode:traditional';

  for (const mode of modes) {
    const label = document.createElement('label');
    label.className = 'settings-radio-label';

    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'consecration-mode';
    input.value = mode.name;
    input.checked = mode.name === currentMode;
    input.className = 'settings-radio';

    input.addEventListener('change', () => {
      stateRef.set(KEYS.MODE, mode.name);
      eventsRef.emit('mode:changed', { mode: mode.name });
      router.navigate('#/');
    });

    label.append(input, document.createTextNode(' ' + mode.label));
    fieldset.appendChild(label);
  }

  modeSection.appendChild(fieldset);
  root.appendChild(modeSection);

  // ── Current Day ─────────────────────────────────────────────────────
  const daySection = document.createElement('section');
  daySection.className = 'card settings-section anim-enter';

  const dayH2 = document.createElement('h2');
  dayH2.textContent = 'Current Day';

  const dayP = document.createElement('p');
  dayP.className = 'prose';
  dayP.textContent = 'Joined partway through the consecration? Update which day you are currently on.';

  const dayLabel = document.createElement('label');
  dayLabel.setAttribute('for', 'settings-day-select');
  dayLabel.className = 'settings-label';
  dayLabel.textContent = 'I am currently on';

  const startDate = stateRef.get(KEYS.START_DATE);
  const currentDay = startDate
    ? Math.min(33, Math.floor((Date.now() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1)
    : 1;

  const daySelect = document.createElement('select');
  daySelect.id = 'settings-day-select';
  daySelect.className = 'settings-day-select';
  for (let i = 1; i <= 33; i++) {
    const opt = document.createElement('option');
    opt.value = String(i);
    opt.textContent = `Day ${i}`;
    if (i === currentDay) opt.selected = true;
    daySelect.appendChild(opt);
  }

  const dayUpdateBtn = document.createElement('button');
  dayUpdateBtn.className = 'btn btn--primary';
  dayUpdateBtn.textContent = 'Update Day';
  dayUpdateBtn.addEventListener('click', () => {
    const day = Math.max(1, Math.min(33, parseInt(daySelect.value, 10) || 1));
    const d = new Date();
    d.setDate(d.getDate() - (day - 1));
    stateRef.set(KEYS.START_DATE, d.toISOString().slice(0, 10));
    router.navigate('#/');
  });

  daySection.append(dayH2, dayP, dayLabel, daySelect, dayUpdateBtn);
  root.appendChild(daySection);

  // ── Reminder Time (only when reminders are enabled) ─────────────────
  if (stateRef.get(KEYS.REMINDERS)) {
    const reminderSection = document.createElement('section');
    reminderSection.className = 'card settings-section anim-enter';

    const h2 = document.createElement('h2');
    h2.textContent = 'Daily Reminder';
    reminderSection.appendChild(h2);

    const label = document.createElement('label');
    label.setAttribute('for', 'settings-reminder-time');
    label.className = 'settings-label';
    label.textContent = 'Reminder time';

    const input = document.createElement('input');
    input.type = 'time';
    input.id = 'settings-reminder-time';
    input.className = 'settings-time-input';
    input.value = stateRef.get(KEYS.REMINDER_TIME) || '08:00';

    input.addEventListener('change', () => {
      stateRef.set(KEYS.REMINDER_TIME, input.value);
      messageServiceWorker({ type: 'SCHEDULE_REMINDER', time: input.value });
    });

    reminderSection.append(label, input);
    root.appendChild(reminderSection);
  }

  // ── Liturgical plugin contributes here ──────────────────────────────
  eventsRef.emit('route:settings', { container: root });

  // ── Reset Progress ──────────────────────────────────────────────────
  const resetSection = document.createElement('section');
  resetSection.className = 'card settings-section settings-section--danger anim-enter';

  const resetH2 = document.createElement('h2');
  resetH2.textContent = 'Reset Progress';

  const resetP = document.createElement('p');
  resetP.className = 'prose';
  resetP.textContent =
    'This will permanently erase all your completed days, streak, start date, and settings. You will return to the beginning.';

  const resetBtn = document.createElement('button');
  resetBtn.className = 'btn btn--ghost settings-reset-btn';
  resetBtn.textContent = 'Reset all progress';
  resetBtn.addEventListener('click', () => {
    showConfirmModal(
      'All prayer progress, streak, and settings will be permanently deleted. This cannot be undone.',
      () => {
        stateRef.reset();
        router.navigate('#/');
      }
    );
  });

  resetSection.append(resetH2, resetP, resetBtn);
  root.appendChild(resetSection);

  // ── Back link ────────────────────────────────────────────────────────
  const backLink = document.createElement('a');
  backLink.href = '#/';
  backLink.className = 'btn btn--ghost settings-back';
  backLink.textContent = '← Back';
  root.appendChild(backLink);
}

export async function init(state, events) {
  stateRef = state;
  eventsRef = events;

  router.on('/settings', () => renderSettings());

  settingsBtn = document.createElement('a');
  settingsBtn.href = '#/settings';
  settingsBtn.className = 'btn--icon';
  settingsBtn.setAttribute('aria-label', 'Settings');
  settingsBtn.setAttribute('role', 'button');
  settingsBtn.textContent = '⚙️';
  document.querySelector('.header-actions')?.appendChild(settingsBtn);
}

export function destroy() {
  settingsBtn?.remove();
  settingsBtn = null;
}
