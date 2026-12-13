/* Referentenansicht: aktuelle und nächste Folie, Notizen, Stoppuhr, Fernbedienung */
(function () {
  'use strict';
  const C = window.CATO;
  const $ = (id) => document.getElementById(id);
  const kanal = C.kanal();
  const uebersicht = $('uebersicht'), hilfe = $('hilfe');
  let stand = null, gezeigt = -1;
  const cmd = (c, a) => kanal.sende({ t: 'cmd', c, a });

  function zeichne(neu) {
    if (!stand) return;
    if (neu || stand.pos !== gezeigt) {
      gezeigt = stand.pos;
      const z = C.zustaende[stand.pos], n = C.zustaende[stand.pos + 1];
      $('nr').textContent = 'Folie ' + (z.f + 1) + ' von ' + C.folien.length;
      $('name').textContent = C.name(z);
      C.vorschau($('jetzt'), z);
      if (n) C.vorschau($('danach'), n); else $('danach').replaceChildren(C.el('div', 'schlusstext', 'Ende'));
      $('notiz').textContent = C.folien[z.f].notiz || 'Keine Notizen. Eintragen in site/js/folien.js, Feld „notiz“.';
    }
    $('warn').textContent = stand.schirm ? 'Bildschirm ist ' + (stand.schirm === 'black' ? 'schwarz' : 'weiß') : stand.zahl ? 'Folie ' + stand.zahl + ' … Enter' : '';
  }

  setInterval(() => {
    const s = stand && stand.t0 ? Math.floor((Date.now() - stand.t0) / 1000) : 0;
    $('uhr').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    if (!stand) kanal.sende({ t: 'hallo' });
  }, 500);

  const zuFolie = (f) => cmd('folie', f);
  const toggleUebersicht = () => {
    if (uebersicht.classList.contains('offen')) C.uebersichtZu(uebersicht);
    else C.uebersichtAuf(uebersicht, stand ? C.zustaende[stand.pos].f : 0, zuFolie);
  };

  document.addEventListener('keydown', (e) => {
    const t = C.taste(e);
    if (!t) return;
    e.preventDefault();
    if (e.repeat) return;
    if (t.a === 'uebersicht') return toggleUebersicht();
    if (t.a === 'hilfe') return void hilfe.classList.toggle('offen');
    if (t.a === 'escape') { C.uebersichtZu(uebersicht); hilfe.classList.remove('offen'); }
    if (['vollbild', 'referent', 'laser', 'stift', 'uhr'].includes(t.a)) return;
    cmd(t.a, t.v);
  });
  document.querySelectorAll('button[data-cmd]').forEach((b) => { b.onclick = () => { b.blur(); cmd(b.dataset.cmd); }; });
  $('b-uebersicht').onclick = toggleUebersicht;

  let groesse = 24;
  const schrift = (d) => { groesse = Math.max(14, Math.min(48, groesse + d)); $('notiz').style.fontSize = groesse + 'px'; };
  $('minus').onclick = () => schrift(-2); $('plus').onclick = () => schrift(2); schrift(0);
  addEventListener('resize', () => zeichne(true));

  C.baueHilfe(hilfe);
  C.schriftenLaden().then(() => {
    kanal.hoere((m) => { if (m.t === 'stand') { stand = m; zeichne(); } });
    kanal.sende({ t: 'hallo' });
  });
})();
