(() => {
  let deferredPrompt = null;

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch((err) => {
        console.warn('Service Worker non registrato:', err);
      });
    });
  }

  function showToast(msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'bg-indigo-900/95 border-2 border-cyan-400 text-white font-bold text-sm px-4 py-2.5 rounded-2xl shadow-xl text-center';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  function findHeaderControls() {
    const soundBtn = document.getElementById('btn-toggle-sound');
    return soundBtn ? soundBtn.parentElement : document.querySelector('header');
  }

  function createInstallButton() {
    const controls = findHeaderControls();
    if (!controls || document.getElementById('btn-install-app')) return null;

    const btn = document.createElement('button');
    btn.id = 'btn-install-app';
    btn.type = 'button';
    btn.className = 'game-btn btn-cyan rounded-2xl px-2.5 sm:px-3.5 py-1.5 sm:py-2 font-bold text-xs sm:text-base flex items-center gap-1 text-white';
    btn.setAttribute('aria-label', 'Installa la app sul dispositivo');
    btn.innerHTML = '<span aria-hidden="true">📲</span><span class="hidden sm:inline">Installa</span>';
    controls.prepend(btn);
    return btn;
  }

  function showIosGuide() {
    let dialog = document.getElementById('ios-install-dialog');
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.id = 'ios-install-dialog';
      dialog.className = 'rounded-3xl bg-slate-900 text-white border-4 border-cyan-400 p-6 max-w-sm w-[92%] shadow-2xl backdrop:bg-slate-950/80';
      dialog.setAttribute('aria-labelledby', 'ios-install-title');
      dialog.innerHTML = `
        <h2 id="ios-install-title" class="text-xl font-bold text-cyan-300 mb-3">Installa su iPhone o iPad</h2>
        <ol class="list-decimal list-inside space-y-2 text-sm text-slate-200 mb-5">
          <li>Tocca il pulsante Condividi nella barra di Safari.</li>
          <li>Scorri verso il basso e seleziona Aggiungi alla schermata Home.</li>
          <li>Conferma toccando Aggiungi in alto a destra.</li>
        </ol>
        <button type="button" id="close-ios-dialog" class="game-btn btn-purple w-full py-2.5 rounded-2xl font-bold text-white">Ho capito</button>
      `;
      document.body.appendChild(dialog);
      dialog.querySelector('#close-ios-dialog').addEventListener('click', () => dialog.close());
    }
    dialog.showModal();
  }

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    const btn = createInstallButton();
    if (btn) {
      btn.addEventListener('click', async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          showToast('Installazione avviata! Controlla la schermata Home.');
        }
        deferredPrompt = null;
        btn.remove();
      });
    }
  });

  window.addEventListener('appinstalled', () => {
    const btn = document.getElementById('btn-install-app');
    if (btn) btn.remove();
    showToast('Fabbrica dei Mostri installata con successo!');
  });

  if (isIos && !isStandalone) {
    window.addEventListener('DOMContentLoaded', () => {
      const btn = createInstallButton();
      if (btn) btn.addEventListener('click', showIosGuide);
    });
  }
})();
