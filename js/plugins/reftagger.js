export const name = 'plugin:reftagger';

export async function init(state, events) {
  events.on('reader:rendered', () => {
    if (document.getElementById('reftagger-script')) {
      window.refTagger?.tag();
    } else {
      window.refTagger = { settings: { bibleVersion: 'RSVCE', tooltips: true } };
      const script = document.createElement('script');
      script.id = 'reftagger-script';
      script.async = true;
      script.src = 'https://api.reftagger.com/v2/RefTagger.js';
      document.head.appendChild(script);
    }
  });
}

export function destroy() {}
