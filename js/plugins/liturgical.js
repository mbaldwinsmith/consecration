import * as router from '../core/router.js';

export const name = 'plugin:liturgical';

let calendar = [];
let eventsRef = null;

export function getSuggestedStartDates(windowDays = 60) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const windowEnd = new Date(now);
  windowEnd.setDate(windowEnd.getDate() + windowDays);

  const suggestions = [];

  for (const feast of calendar) {
    // Check current year and next to cover rolling windows that span year boundaries
    for (let yearOffset = 0; yearOffset <= 1; yearOffset++) {
      const year = now.getFullYear() + yearOffset;
      const feastDate = new Date(year, feast.month - 1, feast.day);
      const startDate = new Date(feastDate);
      startDate.setDate(startDate.getDate() - 33);

      if (startDate >= now && startDate <= windowEnd) {
        const fmt = (d) =>
          `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        suggestions.push({
          feastName: feast.feast,
          feastDate: fmt(feastDate),
          startDate: fmt(startDate),
        });
      }
    }
  }

  return suggestions.sort((a, b) => a.startDate.localeCompare(b.startDate));
}

function renderSuggestedDates(container) {
  const section = document.createElement('section');
  section.className = 'card';

  const h2 = document.createElement('h2');
  h2.textContent = 'Suggested Start Dates';
  section.appendChild(h2);

  const suggestions = getSuggestedStartDates(60);

  if (suggestions.length === 0) {
    const p = document.createElement('p');
    p.className = 'prose';
    p.textContent = 'No feast days in the next 60 days.';
    section.appendChild(p);
  } else {
    for (const { feastName, feastDate, startDate } of suggestions) {
      const row = document.createElement('p');
      row.className = 'prose';
      const start = new Date(`${startDate}T00:00:00`);
      const feast = new Date(`${feastDate}T00:00:00`);
      row.textContent =
        `Start ${start.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} ` +
        `to finish on ${feastName}, ${feast.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`;
      section.appendChild(row);
    }
  }

  container.appendChild(section);
}

export async function init(state, events) {
  eventsRef = events;

  try {
    const res = await fetch('data/liturgical-calendar.json');
    if (res.ok) calendar = await res.json();
  } catch {
    // Offline or file absent — suggestions will be empty
  }

  // Contribute the Suggested Start Dates section whenever the settings view is rendered
  events.on('route:settings', ({ container }) => {
    renderSuggestedDates(container);
  });

  // Provide a basic settings route so #/settings works now; Phase 8 will expand this
  router.on('/settings', () => {
    const root = document.getElementById('root');
    if (!root) return;
    root.innerHTML = '';

    const h1 = document.createElement('h1');
    h1.className = 'anim-enter';
    h1.textContent = 'Settings';
    root.appendChild(h1);

    // Let all contributors (including ourselves) render their sections
    events.emit('route:settings', { container: root });

    const backLink = document.createElement('a');
    backLink.href = '#/';
    backLink.className = 'btn btn--ghost';
    backLink.style.marginTop = 'var(--space-lg)';
    backLink.style.display = 'inline-flex';
    backLink.textContent = '← Back';
    root.appendChild(backLink);
  });
}

export function destroy() {}
