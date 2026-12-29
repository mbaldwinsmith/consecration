export const name = 'plugin:reftagger';

export async function init(state, events) {
  events.on('reader:rendered', () => {
    if (!state.get('consecration.refs') || !navigator.onLine) return;
    if (document.getElementById('reftagger-script')) {
      window.refTagger?.tag?.();
    } else {
      window.refTagger = { settings: { bibleVersion: 'RSVCE', tooltips: true } };
      const script = document.createElement('script');
      script.id = 'reftagger-script';
      script.async = true;
      script.referrerPolicy = 'no-referrer';
      script.onerror = () => script.remove();
      script.src = 'https://api.reftagger.com/v2/RefTagger.js';
      document.head.appendChild(script);
    }
  });
}

export function destroy() {}
