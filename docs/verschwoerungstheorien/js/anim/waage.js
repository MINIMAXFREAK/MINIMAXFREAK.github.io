/* 2D-7 Die Waage: zwei Entscheidungen, beide Schalen enthalten Gründe FÜR die jeweilige Seite (schwerer = gewinnt).
   Rechts "Zugeben": der Zweifel (nichts ist passiert) zieht zuerst nach unten. Links "Weiterglauben": Opfer, Scham, Spott
   gleichen ihn nur aus; erst die Zustimmung anderer lässt "Weiterglauben" gewinnen. */
(function () {
  'use strict';
  const { h, s, ease, Timeline, clamp, lerp } = VT;
  const INK = '#1B1B1F', AMBER = '#E0A030', BLAU = '#3B7DD8', ROT = '#D8402B', PAPIER = '#F4F1EA';
  const PX = 960, PY = 400, L = 520, DROP = 260;

  const txt = (x, y, size, fill, str, anchor) => s('text', { x, y, 'text-anchor': anchor || 'middle', 'font-family': 'Space Grotesk, sans-serif', 'font-weight': 700, 'font-size': size, fill, text: str });

  VT.anims.waage = {
    create(host, cfg) {
      const svg = s('svg', { viewBox: '0 0 1920 1080' });
      const fazit = h('div', { class: 'w-fazit', text: cfg.fazitText || 'Mit Zustimmung wiegt Weiterglauben schwerer.' });
      const root = h('div', { class: 'scene papier waage', 'data-anim': 'waage' }, svg, fazit);
      host.append(root);
      const tl = new Timeline(cfg.dauer || 10.5);
      const T = { zweifel: 0.8, gewichte: 2.2, abstand: 0.8, fall: 0.4, figuren: 5.6, figAbstand: 0.45, hop: 0.6, chip: 5.3, fazit: 8.6 };
      Object.keys(T).forEach((k) => { if (typeof cfg[k] === 'number') T[k] = cfg[k]; });
      const namen = cfg.gewichte_ || cfg.gewichteNamen || ['Opfer', 'Scham', 'Spott'];

      // Ständer
      const stand = s('g', {});
      stand.append(s('rect', { x: PX - 24, y: PY, width: 48, height: 540, fill: INK }));
      stand.append(s('path', { d: 'M' + (PX - 230) + ',960 L' + (PX - 150) + ',900 H' + (PX + 150) + ' L' + (PX + 230) + ',960 Z', fill: INK }));
      svg.append(stand);

      // Waagebalken
      const beam = s('g', {});
      beam.append(s('rect', { x: PX - L - 24, y: PY - 15, width: 2 * L + 48, height: 30, rx: 15, fill: INK }));
      svg.append(beam);
      svg.append(s('circle', { cx: PX, cy: PY, r: 30, fill: AMBER, stroke: INK, 'stroke-width': 8 }));

      // Schalen
      const mkPan = (label, farbe) => {
        const g = s('g', {});
        g.append(s('line', { x1: 0, y1: 0, x2: -175, y2: DROP, stroke: INK, 'stroke-width': 7, 'stroke-linecap': 'round' }));
        g.append(s('line', { x1: 0, y1: 0, x2: 175, y2: DROP, stroke: INK, 'stroke-width': 7, 'stroke-linecap': 'round' }));
        const inhalt = s('g', {});
        g.append(inhalt);
        g.append(s('path', { d: 'M-205,' + DROP + ' H205 L160,' + (DROP + 44) + ' H-160 Z', fill: INK, 'stroke-linejoin': 'round', stroke: INK, 'stroke-width': 6 }));
        g.append(txt(0, DROP + 112, 56, farbe, label));
        svg.append(g);
        return { g, inhalt };
      };
      const links = mkPan(cfg.links || 'Weiterglauben', '#B97A0B');
      const rechts = mkPan(cfg.rechts || 'Zugeben', INK);

      // Zweifel rechts (ein großes, blaues Gewicht: fällt zuerst, die Waage kippt zum Zugeben)
      const ZW = 330, ZH = 150;
      const zweifel = s('g', { opacity: 0 });
      zweifel.append(s('rect', { x: -ZW / 2, y: -ZH, width: ZW, height: ZH, rx: 26, fill: BLAU, stroke: PAPIER, 'stroke-width': 5 }));
      zweifel.append(s('rect', { x: -ZW / 2 + 12, y: -ZH + 12, width: ZW - 24, height: 14, rx: 7, fill: 'rgba(255,255,255,.22)' }));
      zweifel.append(txt(0, -ZH / 2 + 24, 66, PAPIER, cfg.zweifelText || 'Zweifel'));
      rechts.inhalt.append(zweifel);

      // Gewichte links (fallen nacheinander)
      const BW = 250, BH = 104;
      const gewichte = namen.map((n, i) => {
        const g = s('g', {});
        g.append(s('rect', { x: -BW / 2, y: -BH, width: BW, height: BH, rx: 22, fill: INK, stroke: PAPIER, 'stroke-width': 5 }));
        g.append(s('rect', { x: -BW / 2 + 10, y: -BH + 10, width: BW - 20, height: 12, rx: 6, fill: 'rgba(255,255,255,.12)' }));
        g.append(txt(0, -BH / 2 + 20, 56, PAPIER, n));
        links.inhalt.append(g);
        return { g, land: T.gewichte + i * T.abstand + T.fall, start: T.gewichte + i * T.abstand, stapel: -(i * (BH + 6)) };
      });

      // Figuren rechts (hüpfen auf die Schale)
      const FARBEN = [BLAU, AMBER, '#FFFFFF', '#8FB3E8', '#F2C46D'];
      const figs = FARBEN.map((col, i) => {
        const g = s('g', { opacity: 0 });
        g.append(s('rect', { x: -32, y: -150, width: 64, height: 150, rx: 32, fill: col, stroke: INK, 'stroke-width': 7 }));
        g.append(s('circle', { cx: 0, cy: -190, r: 33, fill: col, stroke: INK, 'stroke-width': 7 }));
        g.append(s('circle', { cx: -10, cy: -196, r: 4.5, fill: INK }));
        links.inhalt.append(g);
        const st = T.figuren + i * T.figAbstand;
        return { g, st, land: st + T.hop, x: (i - 2) * 48 };
      });

      // Chip "Zustimmung anderer"
      const chip = h('div', { class: 'w-chip', text: cfg.zustimmung || 'Zustimmung anderer' });
      root.append(chip);

      const winkel = (t) => {
        let wL = 0, wR = 0;
        wR += 3 * ease.outBackSoft(clamp((t - (T.zweifel + T.fall)) / 0.5));                         // Zweifel (rechts)
        gewichte.forEach((w) => { wL += ease.outBackSoft(clamp((t - w.land) / 0.5)); });              // Opfer, Scham, Spott (links)
        figs.forEach((f) => { wL += 0.5 * ease.outBackSoft(clamp((t - f.land) / 0.5)); });            // Zustimmung (links)
        return clamp((wR - wL) * 7, -22, 22);
      };

      tl.each((t) => {
        svg.style.opacity = clamp(t / 0.4);
        const a = winkel(t);
        beam.setAttribute('transform', 'rotate(' + a + ' ' + PX + ' ' + PY + ')');
        const r = (a * Math.PI) / 180;
        links.g.setAttribute('transform', 'translate(' + (PX - L * Math.cos(r)) + ',' + (PY - L * Math.sin(r)) + ')');
        rechts.g.setAttribute('transform', 'translate(' + (PX + L * Math.cos(r)) + ',' + (PY + L * Math.sin(r)) + ')');

        {
          const q = t - T.zweifel;
          if (q < 0) zweifel.setAttribute('opacity', 0);
          else {
            zweifel.setAttribute('opacity', 1);
            const y0 = DROP - 6;
            let y;
            if (q < T.fall) y = y0 - (1 - (q / T.fall) ** 2) * 1000;
            else { const z = q - T.fall; y = y0 - Math.abs(Math.sin(z * 12)) * 26 * Math.exp(-z * 7); }
            zweifel.setAttribute('transform', 'translate(0,' + y + ')');
          }
        }
        gewichte.forEach((w) => {
          const q = t - w.start;
          if (q < 0) { w.g.setAttribute('opacity', 0); return; }
          w.g.setAttribute('opacity', 1);
          const y0 = DROP + w.stapel - 6;
          let y;
          if (q < T.fall) y = y0 - (1 - (q / T.fall) ** 2) * 1000;
          else { const z = q - T.fall; y = y0 - Math.abs(Math.sin(z * 12)) * 26 * Math.exp(-z * 7); }
          w.g.setAttribute('transform', 'translate(0,' + y + ')');
        });

        figs.forEach((f) => {
          const p = clamp((t - f.st) / T.hop);
          if (t < f.st) { f.g.setAttribute('opacity', 0); return; }
          f.g.setAttribute('opacity', 1);
          const x = lerp(640, f.x, ease.outCubic(p));
          const y = lerp(80, DROP - 6 - namen.length * (BH + 6) + 6, p) - Math.sin(p * Math.PI) * 190;   // landen oben auf dem Gewichtsstapel
          f.g.setAttribute('transform', 'translate(' + x + ',' + y + ') scale(0.8)');
        });

        const c = ease.outBack(clamp((t - T.chip) / 0.5));
        chip.style.opacity = clamp((t - T.chip) / 0.2); chip.style.transform = 'scale(' + (0.8 + 0.2 * c) + ')';
        const f = ease.outCubic(clamp((t - T.fazit) / 0.6));
        fazit.style.opacity = f; fazit.style.transform = 'translateY(' + (1 - f) * 20 + 'px)';
      });
      return { tl, root };
    },
  };
})();
