import { el, button } from '../core/ui.js';

export const name = 'plugin:reftagger';

// Only references explicitly included in this edition can open a verse.
const pattern = /\b(?:2 Samuel|1 Pet|[A-Z][a-zA-Z]+) \d+:\d+(?:[-–]\d+)?/g;
function showVerse(ref, text) {
  const dialog = el('dialog', null, 'verse-card');
  const title = el('h2', ref);
  title.id = 'verse-title';
  dialog.setAttribute('aria-labelledby', title.id);
  dialog.append(
    title,
    el('p', text, 'sample'),
    el('small', 'Douay–Rheims · 1899 · eBible.org'),
    button('Close', () => dialog.close(), 'primary'),
  );
  dialog.onclose = () => dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
}

function tag(node, verses) {
  const text = node.textContent;
  const fragment = document.createDocumentFragment();
  let index = 0;
  for (const match of text.matchAll(pattern)) {
    const ref = match[0];
    if (!verses[ref]) continue;
    const trigger = button(ref, () => showVerse(ref, verses[ref]), 'verse-link');
    trigger.setAttribute('aria-haspopup', 'dialog');
    fragment.append(text.slice(index, match.index), trigger);
    index = match.index + ref.length;
  }
  if (index) {
    fragment.append(text.slice(index));
    node.replaceChildren(fragment);
  }
}

export async function init(state, events) {
  let library;
  window.addEventListener('routechange', () => document.querySelector('.verse-card')?.close());
  events.on('reader:rendered', async () => {
    if (!state.get('consecration.refs')) return;
    const article = document.querySelector('#root article');
    if (!article) return;
    try {
      library ??= fetch('data/inline.json').then((response) => {
        if (!response.ok) throw Error('Verse library unavailable');
        return response.json();
      });
      const verses = await library;
      if (!article.isConnected) return;
      for (const node of article.querySelectorAll('section > p')) tag(node, verses);
    } catch {
      library = null; // Keep plain citations and retry on the next reading.
    }
  });
}
