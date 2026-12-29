import { get, set } from './state.js';
import { active, key, save, mode, identity } from './journey.js';

export const root = document.getElementById('root');
export function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
export function link(text, href, cls) {
  const node = el('a', text, cls);
  node.href = href;
  return node;
}
export function button(text, fn, cls) {
  const node = el('button', text, cls);
  node.type = 'button';
  node.onclick = fn;
  return node;
}
export function toggle(text, id, fn) {
  const label = el('label', null, 'switch');
  const box = el('input');
  box.type = 'checkbox';
  box.checked = !!get(id);
  box.onchange = () => {
    set(id, box.checked);
    fn?.(box.checked);
  };
  label.append(box, text);
  return label;
}
export function select(label, options, value) {
  const field = el('label', label);
  const input = el('select');
  for (const [id, title] of options) input.add(new Option(title, id));
  input.value = value;
  field.append(input);
  return [field, input];
}
export const days = Array.from({ length: 33 }, (_, i) => [i + 1, 'Day ' + (i + 1)]);
export function details(title, ...nodes) {
  const box = el('details');
  box.append(el('summary', title), ...nodes);
  return box;
}
export function confirmAction(title, message, action, fn) {
  const dialog = el('dialog');
  const heading = el('h2', title);
  heading.id = 'confirm-title';
  dialog.setAttribute('aria-labelledby', heading.id);
  dialog.append(
    heading,
    el('p', message),
    button('Cancel', () => dialog.close()),
    button(
      action,
      () => {
        dialog.close();
        fn();
      },
      'primary',
    ),
  );
  dialog.onclose = () => dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
}
export let revision = 0;
let reading = null;
let displayed;
// A mode switch or a same-date restart in another tab invalidates open controls.
// Recheck synchronously as storage events can arrive after a pointer event.
function invalidateStalePage(event) {
  if (!displayed || displayed === identity()) return;
  event?.preventDefault();
  event?.stopImmediatePropagation();
  reading = null;
  displayed = null;
  revision++;
  document.querySelectorAll('dialog').forEach((dialog) => dialog.remove());
  document.querySelector('.nav-day').replaceChildren();
  document.body.classList.remove('quiet');
  document.querySelector('#tools').hidden = true;
  root.replaceChildren(
    el('h1', 'Journey changed in another tab'),
    button('Reload', () => location.reload(), 'primary'),
  );
  root.querySelector('button').focus();
}
window.addEventListener('storage', (e) => {
  if (!e.key || e.key.startsWith('consecration.')) invalidateStalePage();
});
window.addEventListener('pageshow', () => invalidateStalePage());
for (const event of ['click', 'submit', 'change'])
  document.addEventListener(event, invalidateStalePage, true);

function remember() {
  if (!reading || reading.key !== key() || displayed !== identity()) return;
  const trip = active();
  if (!trip || trip.start !== reading.start) return;
  trip.positions[reading.day] = Math.round(scrollY);
  save(trip);
}
history.scrollRestoration = 'manual';
window.addEventListener('pagehide', remember);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) remember();
});
window.addEventListener('routechange', () => {
  remember();
  document.body.dataset.mode = mode().name.split(':')[1];
  reading = null;
  displayed = identity();
  revision++;
  document.body.classList.remove('quiet');
  document.querySelector('.nav-day').replaceChildren();
  document.querySelector('#tools').hidden = true;
  document.querySelector('#menu').open = false;
  root.replaceChildren();
  window.scrollTo(0, 0);
});
export function ready(day) {
  const h = root.querySelector('h1');
  document.title = 'Consecration — ' + h.textContent;
  h.tabIndex = -1;
  h.focus({ preventScroll: true });
  const trip = active();
  if (day && trip) {
    reading = { key: key(), start: trip.start, day };
    window.scrollTo(0, trip.positions[day] || 0);
  }
}
