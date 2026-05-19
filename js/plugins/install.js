export const name = 'plugin:install';

let button = null;
let deferredPrompt = null;

function removeButton() {
  button?.remove();
  button = null;
}

export async function init(state, events) {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;

    if (!button) {
      button = document.createElement('button');
      button.className = 'btn--icon';
      button.textContent = '⬇️';
      button.setAttribute('aria-label', 'Install app');

      button.addEventListener('click', async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        deferredPrompt = null;
        removeButton();
      });

      document.querySelector('.header-actions')?.appendChild(button);
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    removeButton();
  });
}

export function destroy() {
  removeButton();
}
