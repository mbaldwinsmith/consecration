export const name = 'plugin:audio';

let activeUtterance = null;
let liveRegion = null;

function stopSpeech() {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  activeUtterance = null;
}

function getSectionText(sectionEl) {
  const clone = sectionEl.cloneNode(true);
  clone.querySelectorAll('button').forEach(b => b.remove());
  return clone.textContent.trim();
}

function addAudioButton(sectionEl) {
  const btn = document.createElement('button');
  btn.className = 'btn btn--ghost btn--audio';
  btn.setAttribute('aria-label', 'Play narration');
  btn.textContent = '▶ Listen';

  btn.addEventListener('click', () => {
    const synth = window.speechSynthesis;

    if (btn._utterance && synth.speaking && !synth.paused) {
      synth.pause();
      btn.textContent = '▶ Listen';
      btn.setAttribute('aria-label', 'Play narration');
      return;
    }

    if (btn._utterance && synth.paused) {
      synth.resume();
      btn.textContent = '⏸ Pause';
      btn.setAttribute('aria-label', 'Pause narration');
      if (liveRegion) liveRegion.textContent = 'Narration playing';
      return;
    }

    // Start new narration — cancel any active speech first
    stopSpeech();
    document.querySelectorAll('.btn--audio').forEach(b => {
      b.textContent = '▶ Listen';
      b.setAttribute('aria-label', 'Play narration');
      b._utterance = null;
    });

    const utterance = new SpeechSynthesisUtterance(getSectionText(sectionEl));
    btn._utterance = utterance;
    activeUtterance = utterance;

    utterance.onend = () => {
      if (activeUtterance === utterance) activeUtterance = null;
      btn._utterance = null;
      btn.textContent = '▶ Listen';
      btn.setAttribute('aria-label', 'Play narration');
      if (liveRegion) liveRegion.textContent = 'Narration complete';
    };

    btn.textContent = '⏸ Pause';
    btn.setAttribute('aria-label', 'Pause narration');
    if (liveRegion) liveRegion.textContent = 'Narration playing';
    synth.speak(utterance);
  });

  sectionEl.appendChild(btn);
}

export async function init(state, events) {
  if (!window.speechSynthesis) return;

  liveRegion = document.createElement('div');
  liveRegion.setAttribute('aria-live', 'polite');
  liveRegion.setAttribute('aria-atomic', 'true');
  liveRegion.className = 'sr-only';
  document.body.appendChild(liveRegion);

  events.on('reader:rendered', () => {
    stopSpeech();
    document.querySelectorAll('#root [data-audio-key]').forEach(addAudioButton);
  });
}

export function destroy() {
  stopSpeech();
  liveRegion?.remove();
  liveRegion = null;
}
