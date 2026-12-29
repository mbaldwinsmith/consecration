import { active, actDate, anniversary, mode, pretty, save, today } from '../core/journey.js';
import { button, details, el, link, root, ready, confirmAction } from '../core/ui.js';

export function printOptions(block) {
  const controls = el('div', null, 'print-controls');
  const label = el('label', null, 'switch');
  const checkbox = el('input');
  checkbox.type = 'checkbox';
  label.append(checkbox, 'Include signature and date lines');
  const lines = el('div', null, 'signatures');
  lines.append(el('div', 'Signature'), el('div', 'Date'));
  checkbox.onchange = () => lines.classList.toggle('include', checkbox.checked);
  controls.append(
    label,
    button(
      'Print Act',
      () => {
        document.body.classList.add('printing');
        try {
          window.print();
        } finally {
          document.body.classList.remove('printing');
        }
      },
      'print',
    ),
  );
  block.append(controls, lines);
}

export function occasion() {
  const area = el('div', null, 'occasion');
  const lead = el(
    'p',
    'What small act of love could give expression to your consecration today?',
    'invitation',
  );
  const record = el('div');
  const status = el('p', null, 'centre');
  status.setAttribute('role', 'status');
  function refresh() {
    const trip = active();
    record.replaceChildren();
    if (trip.consecrated) {
      const renewal = anniversary(trip.consecrated);
      status.textContent = 'Consecration recorded · ' + pretty(trip.consecrated);
      record.append(el('p', 'First anniversary · ' + pretty(renewal), 'centre'));
      if (today() >= renewal) record.append(link('Prepare for renewal', '#/start', 'primary'));
      record.append(
        button(
          'Remove saved date',
          () => {
            confirmAction(
              'Remove saved date?',
              'This only removes the date on this device. Your reading history will remain.',
              'Remove date',
              () => {
                const latest = active();
                delete latest.consecrated;
                save(latest);
                refresh();
                status.textContent = 'Saved date removed.';
                record.querySelector('summary').focus();
              },
            );
          },
          'shortcut',
        ),
      );
    } else {
      const label = el('label', 'Date I made the Act');
      const date = el('input');
      date.type = 'date';
      date.required = true;
      date.max = today();
      date.min = trip.start;
      date.value = today();
      label.append(date);
      const form = el('form');
      const submit = el('button', 'Save date on this device', 'primary');
      form.append(
        el('p', 'Optional. Only the date is stored, on this device.', 'hint'),
        label,
        submit,
      );
      form.onsubmit = (e) => {
        e.preventDefault();
        if (!form.reportValidity()) return;
        const latest = active();
        latest.consecrated = date.value;
        save(latest);
        refresh();
        status.tabIndex = -1;
        status.focus();
      };
      if (trip.start <= today()) record.append(details('Record my consecration', form));
    }
  }
  area.append(lead, status, record);
  refresh();
  return area;
}

export function celebration(block) {
  const article = el('article', null, 'celebration');
  const header = el('header');
  const date = actDate(active());
  header.append(
    link(mode().label, '#/journey', 'eyebrow'),
    el('h1', 'Consecration Day'),
    el(
      'p',
      (today() < date ? 'Preview · ' : '') +
        (active().feast ? active().feast + ' · ' : '') +
        pretty(date),
    ),
  );
  article.append(header, block);
  if (today() >= date) article.append(occasion());
  article.append(
    link('Return to Day 33', '#/day/33', 'shortcut'),
    link('Journey', '#/journey', 'shortcut'),
  );
  root.append(article);
  document.querySelector('#tools').hidden = false;
  ready();
}
