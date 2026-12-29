import * as state from './core/state.js';
import * as events from './core/events.js';
import * as plugin from './core/plugin.js';
import * as router from './core/router.js';

import * as audio from './plugins/audio.js';
import * as reader from './plugins/reader.js';
import * as theme from './plugins/theme.js';
import * as streaks from './plugins/streaks.js';
import * as catchup from './plugins/catchup.js';
import * as reminders from './plugins/reminders.js';
import * as install from './plugins/install.js';
import * as liturgical from './plugins/liturgical.js';
import * as reftagger from './plugins/reftagger.js';
import * as settings from './plugins/settings.js';

import * as traditional from './modes/traditional.js';
import * as contemporary from './modes/contemporary.js';
import * as lite from './modes/lite.js';
import * as joseph from './modes/joseph.js';

plugin.register(traditional);
plugin.register(contemporary);
plugin.register(lite);
plugin.register(joseph);

plugin.register(theme);
plugin.register(streaks);
plugin.register(catchup);
plugin.register(reminders);
plugin.register(install);
plugin.register(liturgical);
plugin.register(reader);
plugin.register(audio);
plugin.register(reftagger);
plugin.register(settings);

await plugin.init(state, events);
router.init();

const menu = document.querySelector('#menu');
const quiet = document.querySelector('#quiet');
const exit = document.querySelector('#exit');
quiet.onclick = () => {
  document.body.classList.add('quiet');
  exit.focus({ preventScroll: true });
};
exit.onclick = () => {
  document.body.classList.remove('quiet');
  quiet.focus({ preventScroll: true });
};
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
    if (document.body.classList.contains('quiet')) exit.click();
  }
});
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) menu.open = false;
});
menu.addEventListener('focusout', (e) => {
  if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false;
});
const status = document.querySelector('#offline');
if ('serviceWorker' in navigator) {
  status.textContent = 'Preparing offline library…';
  navigator.serviceWorker
    .register('/sw.js')
    .then((reg) => {
      const worker = reg.installing;
      if (worker)
        worker.addEventListener('statechange', () => {
          if (worker.state === 'redundant')
            status.textContent = 'Offline download failed · Reload to retry';
        });
      navigator.serviceWorker.ready.then(async (registration) => {
        const channel = new MessageChannel();
        channel.port1.onmessage = (e) => {
          status.textContent = e.data ? 'Offline library ready' : 'Offline library unavailable';
        };
        registration.active.postMessage('check', [channel.port2]);
      });
    })
    .catch(() => {
      status.textContent = 'Offline library unavailable';
    });
} else status.textContent = 'Offline library unavailable';
