'use strict';

/* ===== HIER ALLE PERSÖNLICHEN TEXTE ÄNDERN ===== */
const CONFIG = {
  vorname:   'Thoma',
  anlass:    '',                         // optional, z. B. "Frohe Weihnachten"

  impressumUrl: '',                      // leer lassen = kein Link
  countdownSekunden: 3
};
/* ================================================= */

const $ = (id) => document.getElementById(id);
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Platzhalter füllen
document.querySelectorAll('[data-cfg]').forEach((el) => {
  el.textContent = CONFIG[el.dataset.cfg] || '';
});
document.title = 'Für ' + CONFIG.vorname;
if (CONFIG.impressumUrl) {
  $('impressum').href = CONFIG.impressumUrl;
  $('impressum').hidden = false;
}

function showMain() {
  $('reveal').hidden = true;
  $('main').hidden = false;
  $('foot').hidden = false;
  window.scrollTo(0, 0);
  $('main-title').focus({ preventScroll: true });
}

$('open-btn').addEventListener('click', () => {
  $('start').hidden = true;
  if (reduced) { showMain(); return; }

  $('reveal').hidden = false;
  let n = CONFIG.countdownSekunden;
  const count = $('count');
  const tick = () => {
    count.textContent = n;
    count.classList.remove('tick');
    void count.offsetWidth;
    count.classList.add('tick');
  };
  tick();
  const timer = setInterval(() => {
    n -= 1;
    if (n > 0) { tick(); return; }
    clearInterval(timer);
    count.hidden = true;
    $('gift').classList.add('open');
    setTimeout(showMain, 900);
  }, 1000);
});
