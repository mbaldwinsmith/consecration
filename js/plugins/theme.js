import { KEYS } from '../core/state.js';

export const name = 'plugin:theme';

let button = null;
let mediaQuery = null;
let mediaHandler = null;

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  if (!button) return;
  const isDark = theme === 'dark';
  button.textContent = isDark ? '🌛' : '🌞';
  button.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
}

export async function init(state, events) {
  const stored = state.get(KEYS.THEME);
  const isDark = stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';

  button = document.createElement('button');
  button.className = 'btn--icon';
  button.textContent = isDark ? '🌛' : '🌞';
  button.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');

  button.addEventListener('click', () => {
    const current = document.documentElement.dataset.theme || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    state.set(KEYS.THEME, next);
    applyTheme(next);
  });

  document.querySelector('.header-actions')?.appendChild(button);

  mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaHandler = (e) => {
    if (!state.get(KEYS.THEME)) applyTheme(e.matches ? 'dark' : 'light');
  };
  mediaQuery.addEventListener('change', mediaHandler);
}

export function destroy() {
  button?.remove();
  button = null;
  if (mediaQuery && mediaHandler) {
    mediaQuery.removeEventListener('change', mediaHandler);
    mediaQuery = null;
    mediaHandler = null;
  }
}
