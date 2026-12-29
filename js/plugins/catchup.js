import { active, missed, save, today } from '../core/journey.js';
import { el, link, button, root, ready, revision } from '../core/ui.js';
import * as router from '../core/router.js';
import { load, error } from './reader.js';
export const name = 'plugin:catchup';
async function render() {
  if (!active()) return router.navigate('#/');
  const token = revision;
  const remaining = missed(active());
  root.append(el('h1', 'Previous reflections'), link('← Back', '#/', 'shortcut'));
  if (!remaining.length) root.append(el('p', 'There are no unread summaries.'));
  ready();
  for (const n of remaining) {
    try {
      const data = await load(n);
      if (token !== revision) return;
      const item = el('section', null, 'panel');
      const read = button('Mark summary as read', () => {
        const trip = active();
        trip.summaries[n] = today();
        save(trip);
        read.textContent = '✓ Summary read';
        read.disabled = true;
        full.focus();
      });
      const full = link('Day ' + n + ' — ' + data.title, '#/day/' + n);
      const h = el('h2');
      h.append(full);
      item.append(h, el('p', data.catchupSummary), read);
      root.append(item);
    } catch {
      if (token === revision) error(n);
      return;
    }
  }
}
export async function init() {
  router.on('/catchup', render);
}
