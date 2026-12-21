'use strict';

/* ===== HIER ALLE PERSÖNLICHEN TEXTE ÄNDERN ===== */
const CONFIG = {
  vorname:   '[VORNAME]',
  anlass:    '[ANLASS]',                 // z. B. "Frohe Weihnachten"; leer lassen = nichts anzeigen
  absender:  '[MEIN NAME]',
  nachricht: '[MEINE PERSÖNLICHE NACHRICHT]',

  terminText: '[DATUM, ORT]',            // z. B. "Samstag, 27. Dezember, bei mir im Keller"
  terminStart: '2026-12-27T14:00',       // lokale Zeit (Format JJJJ-MM-TTThh:mm)
  terminDauerStunden: 4,
  terminTitel: 'SpaceMouse-Bau',
  terminOrt: '[ORT]',

  impressumUrl: '/impressum/',           // leer lassen = kein Link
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

// Kalenderdatei (.ics) erzeugen
function pad(x) { return String(x).padStart(2, '0'); }
function icsLocal(d) {
  return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) +
         'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00';
}
function icsEscape(s) { return String(s).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n'); }

$('ics-btn').addEventListener('click', () => {
  const start = new Date(CONFIG.terminStart);
  if (isNaN(start)) return;
  const end = new Date(start.getTime() + CONFIG.terminDauerStunden * 3600000);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//geschenk//DE', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:' + stamp + '-spacemouse@geschenk',
    'DTSTAMP:' + stamp,
    'DTSTART;TZID=Europe/Berlin:' + icsLocal(start),
    'DTEND;TZID=Europe/Berlin:' + icsLocal(end),
    'SUMMARY:' + icsEscape(CONFIG.terminTitel),
    'LOCATION:' + icsEscape(CONFIG.terminOrt),
    'DESCRIPTION:' + icsEscape('Wir bauen zusammen eine SpaceMouse.'),
    'END:VEVENT', 'END:VCALENDAR'
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'spacemouse-bau.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
