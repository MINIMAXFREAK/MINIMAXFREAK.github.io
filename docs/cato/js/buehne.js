/* Hauptfenster: Ablauf, Übergänge, Bedienung */
(function () {
  'use strict';
  const C = window.CATO;
  const $ = (id) => document.getElementById(id);

  const view = { scale: 1, ox: 0, oy: 0 };
  function skaliere() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    view.scale = s; view.ox = (innerWidth - 1920 * s) / 2; view.oy = (innerHeight - 1080 * s) / 2;
    $('stage').style.transform = 'translate(' + view.ox + 'px,' + view.oy + 'px) scale(' + s + ')';
  }

  const werkzeuge = new window.VT.Tools(view);
  const kanal = C.kanal();
  const uebersicht = $('uebersicht'), hilfe = $('hilfe');

  let pos = 0, folieEl = null, schirm = null, zahl = '', t0 = null, uhrSichtbar = false, referent = null, letzte = -1e9;

  function aufbau(el, k) {
    el.querySelectorAll('.bau').forEach((b) => b.classList.toggle('da', C.istDa(b, k)));
  }

  /* Nachbarbilder vorab entpacken, damit beim Weiterklicken nichts nachlädt */
  let wechsel = 0;
  const vorrat = new Map();
  function ladeVor(f) {
    [f + 1, f + 2, f - 1].forEach((n) => {
      if (n < 1 || n >= C.folien.length) return;
      (C.folien[n].html.match(/media\/szenen\/\d+\.webp/g) || []).forEach((src) => {
        if (vorrat.has(src)) return;
        const img = new Image();
        img.src = src;
        img.decode().catch(() => null);
        vorrat.set(src, img);
      });
    });
  }

  /* Rauch nur über Bildern, nicht über dem Startbild oder einer noch schwarzen Folie */
  const mitRauch = (z) => z.f > 0 && !(C.folien[z.f].dunkel && z.k === 0);

  /* vor: true = vorwärts (mit Übergang), false = Sprung/zurück (direkt in den Endzustand) */
  function zeige(neu, vor) {
    neu = Math.max(0, Math.min(C.zustaende.length - 1, neu));
    const z = C.zustaende[neu], alt = folieEl && C.zustaende[pos];
    pos = neu;
    werkzeuge.clear();
    if (alt && alt.f === z.f) {
      folieEl.classList.toggle('sofort', !vor);
      aufbau(folieEl, z.k);
      C.rauch.schalte(mitRauch(z), 0);
    } else {
      let art = vor ? C.folien[z.f].uebergang || 'blende' : 'keiner';
      if (art === 'aufloesen' && !(alt && alt.f === 0 && C.hintergrund.aufloesen())) art = 'blende';
      if (art !== 'aufloesen') C.hintergrund.zeige();
      C.rauch.schalte(mitRauch(z), art === 'aufloesen' ? 4500 : 0);
      const el = C.baueFolie(z.f, 0);
      const mein = ++wechsel;
      /* Das neue Bild muss entpackt sein, bevor es einblendet, sonst ruckelt oder flackert der Übergang */
      const fertig = Promise.all([...el.querySelectorAll('img')].map((i) => i.decode().catch(() => null)));
      Promise.race([fertig, new Promise((r) => setTimeout(r, 700))]).then(() => {
        if (mein !== wechsel) return;                   // inzwischen schon weitergeklickt
        el.classList.add('sofort');
        const rest = [...$('dom').children];
        if (art === 'aufloesen') el.classList.add('vor-aufloesen');
        if (art === 'blende') el.classList.add('ein');
        $('dom').append(el);
        C.passeAn(el);
        aufbau(el, z.k);
        el.offsetWidth;                                 // Ausgangslage festschreiben, dann übergehen
        el.classList.remove('sofort', 'vor-aufloesen', 'ein');
        if (!vor || art === 'keiner') el.classList.add('sofort');
        folieEl = el;
        if (art === 'blende') {
          /* Bild über Bild: die alte Folie bleibt darunter stehen. Nur ihr Text (oder das Startbild) blendet aus. */
          rest.forEach((r) => {
            r.classList.remove('sofort');
            if (r.querySelector('.szene')) r.classList.add('geht'); else r.style.opacity = 0;
          });
          setTimeout(() => rest.forEach((r) => r.remove()), 1000);
        }
        else rest.forEach((r) => r.remove());
    
      });
    }
    ladeVor(z.f);
    if (pos > 0 && !t0) t0 = Date.now();
    try { history.replaceState(null, '', '?folie=' + (z.f + 1) + (z.k ? '&schritt=' + z.k : '')); } catch (e) { /* file:// */ }
    melde();
  }

  const zuFolie = (f) => { const i = C.zustaende.findIndex((z) => z.f === f); if (i >= 0) zeige(i, false); };

  function melde() { kanal.sende({ t: 'stand', pos, schirm, t0, zahl }); }
  function setzeSchirm(s) { schirm = s; $('screen').className = s || ''; melde(); }
  function uhr() {
    const el = $('hud-uhr');
    el.classList.toggle('zeigen', uhrSichtbar);
    const s = t0 ? Math.floor((Date.now() - t0) / 1000) : 0;
    el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }
  setInterval(uhr, 500);

  const NAV = ['weiter', 'zurueck', 'anfang', 'ende'];
  function tu(cmd, arg) {
    if (NAV.includes(cmd)) {
      const jetzt = performance.now(), zuSchnell = jetzt - letzte < 250;
      letzte = jetzt;
      if (zuSchnell) return;
      if (schirm) return setzeSchirm(null);           // wie PowerPoint: erst Bild zurück
      C.uebersichtZu(uebersicht); hilfe.classList.remove('offen');
    }
    switch (cmd) {
      case 'weiter': if (pos < C.zustaende.length - 1) zeige(pos + 1, true); return;
      case 'zurueck': if (zahl) { zahl = zahl.slice(0, -1); return melde(); } if (pos > 0) zeige(pos - 1, false); return;
      case 'anfang': t0 = null; return zeige(0, false);
      case 'ende': return zeige(C.zustaende.length - 1, false);
      case 'ziffer': zahl = (zahl + arg).slice(-2); return melde();
      case 'enter': if (zahl) { const n = +zahl; zahl = ''; return zuFolie(Math.max(1, Math.min(C.folien.length, n)) - 1); } return tu('weiter');
      case 'schwarz': return setzeSchirm(schirm === 'black' ? null : 'black');
      case 'weiss': return setzeSchirm(schirm === 'white' ? null : 'white');
      case 'laser': werkzeuge.toggleLaser(); return;
      case 'stift': werkzeuge.togglePen(); return;
      case 'loeschen': return werkzeuge.clear();
      case 'uhr': uhrSichtbar = !uhrSichtbar; return uhr();
      case 'uhrNull': t0 = null; return melde();
      case 'vollbild': if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); return;
      case 'uebersicht':
        if (uebersicht.classList.contains('offen')) return C.uebersichtZu(uebersicht);
        hilfe.classList.remove('offen');
        return C.uebersichtAuf(uebersicht, C.zustaende[pos].f, zuFolie);
      case 'hilfe': C.uebersichtZu(uebersicht); hilfe.classList.toggle('offen'); return;
      case 'referent':
        if (referent && !referent.closed) referent.focus();
        else referent = window.open('presenter.html', 'cato-referent', 'width=1400,height=860');
        return;
      case 'escape':
        zahl = '';
        if (uebersicht.classList.contains('offen')) C.uebersichtZu(uebersicht);
        else if (hilfe.classList.contains('offen')) hilfe.classList.remove('offen');
        else if (schirm) setzeSchirm(null);
        return;
    }
  }

  document.addEventListener('keydown', (e) => {
    const t = C.taste(e);
    if (!t) return;
    e.preventDefault();
    if (!e.repeat) tu(t.a, t.v);
  });
  $('viewport').addEventListener('click', (e) => {
    if (e.button !== 0 || werkzeuge.penOn || e.pointerType === 'touch') return;
    tu('weiter');
  });
  /* Touch (Handy/Tablet): wischen oder tippen; linkes Viertel = zurück */
  let start = null;
  $('viewport').addEventListener('touchstart', (e) => { start = e.changedTouches[0]; }, { passive: true });
  $('viewport').addEventListener('touchend', (e) => {
    if (!start || werkzeuge.penOn) return;
    const p = e.changedTouches[0], dx = p.clientX - start.clientX;
    e.preventDefault();
    if (Math.abs(dx) > 40) tu(dx < 0 ? 'weiter' : 'zurueck');
    else tu(p.clientX < innerWidth / 4 ? 'zurueck' : 'weiter');
  });

  let ruhe = 0;
  const wach = () => { document.body.classList.remove('idle'); clearTimeout(ruhe); ruhe = setTimeout(() => document.body.classList.add('idle'), 2000); };
  addEventListener('mousemove', wach); addEventListener('pointerdown', wach);
  addEventListener('resize', skaliere);

  kanal.hoere((m) => {
    if (m.t === 'hallo') melde();
    else if (m.t === 'cmd') { if (m.c === 'folie') zuFolie(m.a); else tu(m.c, m.a); }
  });

  C.baueHilfe(hilfe);
  skaliere(); wach();
  C.schriftenLaden().then(() => {
    const q = new URLSearchParams(location.search);
    const f = (+q.get('folie') || 1) - 1, k = +q.get('schritt') || 0;
    const i = C.zustaende.findIndex((z) => z.f === f && z.k === k);
    zeige(Math.max(0, i), false);
    /* erst zeigen, dann den Shader vorbereiten (das Übersetzen kann kurz dauern) */
    setTimeout(() => C.hintergrund.bereit(), 250);
  });
})();
