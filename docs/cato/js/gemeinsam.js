/* Gemeinsam für Bühne und Referentenfenster: Folie zeichnen, Tasten, Verbindung, Übersicht, Hilfe */
(function () {
  'use strict';
  const C = window.CATO;

  C.el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  /* Zeilen auf die Originalbreite bringen: Überschriften über den Buchstabenabstand, Fließtext über scaleX */
  C.passeAn = function (wurzel) {
    wurzel.querySelectorAll('.z').forEach((z) => {
      const soll = +z.dataset.w;
      z.style.letterSpacing = ''; z.style.transform = '';
      let ist = z.offsetWidth;
      if (!ist) return;
      if (z.matches('.kopf, .akt-label')) {
        const n = z.textContent.length;
        const basis = parseFloat(getComputedStyle(z).letterSpacing) || 0;
        const ls = Math.max(0, basis + (soll - (ist - basis)) / Math.max(1, n - 1));
        z.style.letterSpacing = ls + 'px';
        ist = z.offsetWidth - ls;                    // Abstand hinter dem letzten Zeichen zählt nicht
      }
      const s = soll / ist;
      if (Math.abs(s - 1) > 0.005) z.style.transform = 'scaleX(' + s.toFixed(4) + ')';
    });
  };

  /* Ist ein Aufbauteil im Schritt k zu sehen? (data-bis: verschwindet danach wieder) */
  C.istDa = (b, k) => +b.dataset.k <= k && (b.dataset.bis == null || k <= +b.dataset.bis);

  /* Folie f im Aufbauschritt k als Element. standbild: ohne laufende Animation (Vorschaubilder) */
  C.baueFolie = function (f, k, standbild) {
    const folie = C.folien[f];
    const el = C.el('div', 'folie f' + (f + 1));
    el.innerHTML = folie.html;
    el.querySelectorAll('.bau').forEach((b) => b.classList.toggle('da', C.istDa(b, k)));
    if (standbild) el.querySelectorAll('img[data-stand]').forEach((i) => { i.src = i.dataset.stand; });
    return el;
  };

  /* Verkleinerte Folie in einen Kasten setzen (Kasten muss schon im Dokument hängen) */
  C.vorschau = function (box, z) {
    const innen = C.el('div', 'innen');
    const folie = C.baueFolie(z.f, z.k, true);
    folie.classList.add('sofort');
    innen.append(folie);
    box.replaceChildren(innen);
    innen.style.transform = 'scale(' + (box.clientWidth || 260) / 1280 + ')';
    C.passeAn(folie);
  };

  C.schriftenLaden = () => Promise.all(['16px CatoKopf', '16px CatoText', 'italic 16px CatoText']
    .map((f) => document.fonts.load(f).catch(() => null)));

  C.taste = function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return null;
    const k = e.key;
    if (k.length === 1 && k >= '0' && k <= '9') return { a: 'ziffer', v: k };
    switch (k) {
      case ' ': case 'ArrowRight': case 'ArrowDown': case 'PageDown': return { a: 'weiter' };
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp': return { a: 'zurueck' };
      case 'Enter': return { a: 'enter' };
      case 'Backspace': return { a: 'zurueck' };
      case 'Home': return { a: 'anfang' };
      case 'End': return { a: 'ende' };
      case 'Escape': return { a: 'escape' };
      case '?': case 'F1': return { a: 'hilfe' };
      case '.': return { a: 'schwarz' };
      case ',': return { a: 'weiss' };
    }
    const m = { f: 'vollbild', g: 'uebersicht', b: 'schwarz', w: 'weiss', h: 'hilfe', l: 'laser', d: 'stift', e: 'loeschen', p: 'referent', t: 'uhr' };
    return m[k.toLowerCase()] ? { a: m[k.toLowerCase()] } : null;
  };

  C.kanal = function () {
    const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('cato-praesentation') : null;
    return {
      sende: (m) => { if (bc) bc.postMessage(m); },
      hoere: (fn) => { if (bc) bc.onmessage = (e) => fn(e.data); },
    };
  };

  const HILFE = [
    ['Klick · Leertaste · Enter · → · Bild ab', 'weiter'],
    ['← · Bild auf · Rücktaste', 'zurück'],
    ['Pos1 / Ende', 'erste / letzte Folie'],
    ['Foliennummer, dann Enter', 'zu dieser Folie springen'],
    ['F', 'Vollbild'],
    ['G', 'Übersicht aller Folien'],
    ['B · . / W · ,', 'schwarzer / weißer Bildschirm'],
    ['L', 'Laserpointer'],
    ['D / E', 'Stift / Striche löschen'],
    ['P', 'Referentenansicht'],
    ['T', 'Stoppuhr ein/aus'],
    ['H · ?', 'diese Hilfe'],
    ['Esc', 'schließen'],
  ];

  C.baueHilfe = function (el) {
    const zu = C.el('button', 'schliessen', 'Schließen (Esc)');
    zu.onclick = () => el.classList.remove('offen');
    const t = C.el('table');
    HILFE.forEach(([a, b]) => { const tr = C.el('tr'); tr.append(C.el('td', null, a), C.el('td', null, b)); t.append(tr); });
    el.replaceChildren(zu, C.el('h2', null, 'Tastenkürzel'), t);
  };

  C.uebersichtZu = (el) => { el.classList.remove('offen'); el.replaceChildren(); };
  C.uebersichtAuf = function (el, aktuell, waehle) {
    const zu = C.el('button', 'schliessen', 'Schließen (Esc)');
    zu.onclick = () => C.uebersichtZu(el);
    const raster = C.el('div', 'raster');
    el.replaceChildren(zu, C.el('h2', null, 'Übersicht'), raster);
    el.classList.add('offen');
    C.folien.forEach((folie, f) => {
      const k = C.el('button', 'kachel' + (f === aktuell ? ' aktuell' : ''));
      const bild = C.el('div', 'bild');
      k.append(bild, C.el('div', 'unter', (f + 1) + ' · ' + folie.titel));
      k.onclick = () => { C.uebersichtZu(el); waehle(f); };
      raster.append(k);
      C.vorschau(bild, { f, k: folie.klicks || 0 });
    });
  };
})();
