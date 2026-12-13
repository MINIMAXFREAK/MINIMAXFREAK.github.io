/* Inhalt der Präsentation. Koordinaten in Folien-Pixeln (1280 x 720), wie im PowerPoint-Original.
   Hier Texte ändern und Sprechnotizen ("notiz") eintragen. */
(function () {
  'use strict';
  const C = (window.CATO = window.CATO || {});

  const px = (x, y, w, h) => 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px';

  /* Textzeilen des Startbilds: x = linker Rand, jede Zeile = [Mitte-y, Zielbreite, Text] */
  const T = (cls, x, size, zeilen) => zeilen.map(([y, w, text]) =>
    '<div class="z ' + cls + '" data-w="' + w + '" style="left:' + x + 'px;top:' + (y - size) + 'px;font-size:' + size +
    'px;line-height:' + 2 * size + 'px">' + text + '</div>').join('');

  /* Aufbau des Startbilds (Folie 1) */
  const startbild =
    T('kopf cato', 161, 133, [[366, 276, 'Cato']]) +
    '<div class="box weiss" style="' + px(161, 479, 101, 3) + '"></div>' +
    T('text', 161, 24, [[534, 289, 'Von Leander, Josef und Luca']]) +
    '<div class="gruppe"><div class="box schwarz" style="' + px(661, 103, 942, 563) + '"></div>' +
    '<img class="bueste" src="media/bueste.png" alt="Marmorbüste" style="' + px(477, 107, 408, 612) + '"></div>';

  /* Bildszenen ab Folie 2.
     bild(nr, lage): media/szenen/NN.webp, lage = sichtbarer Ausschnitt von oben (0) bis unten (100 %).
     text(ort, inhalt): ort = 'lu' links unten, 'ru' rechts unten, 'lo' links oben, 'ro' rechts oben.
     klick(k, inhalt): erscheint beim k-ten Klick. */
  const bild = (nr, lage, cls) => '<div class="szene"><img class="' + (cls || '') + '" src="media/szenen/' + String(nr).padStart(2, '0') +
    '.webp" alt="" style="object-position:50% ' + lage + '%"></div>';
  const text = (ort, inhalt, w) => '<div class="text ' + ort + '"' + (w ? ' style="width:' + w + 'px"' : '') + '>' + inhalt + '</div>';
  const klick = (k, inhalt, bis) => '<div class="bau" data-k="' + k + '"' + (bis != null ? ' data-bis="' + bis + '"' : '') + '>' + inhalt + '</div>';
  const akt = (z) => '<p class="akt">Akt ' + z + '</p>';
  const h = (t) => '<h1>' + t + '</h1>';
  const p = (t, cls) => '<p' + (cls ? ' class="' + cls + '"' : '') + '>' + t + '</p>';
  const schatten = (ort) => '<div class="schatten ' + ort + '"></div>';

  C.folien = [
    { titel: 'Cato', uebergang: 'keiner', klicks: 0, notiz: '',
      html: startbild },

    { titel: 'Utica', uebergang: 'aufloesen', klicks: 1,
      notiz: 'Utica, Nordafrika, 12. April 46 v. Chr.',
      html: bild(2, 0) + klick(1, schatten('r') + text('ro mitte', akt('I') + h('Utica') + p('12. April 46 v. Chr.'), 430)) },

    { titel: 'Cato der Jüngere',
      notiz: 'Leitfrage: Warum wählte er den Tod, statt unter Caesar zu leben?\nMarcus Porcius Cato Uticensis, 95 – 46 v. Chr.\nWer war dieser Mann, der lieber starb, als in einer Welt unter Caesar zu leben?',
      html: bild(3, 25) + schatten('u') + text('lu', akt('I') + h('Cato der Jüngere') + p('Römischer Politiker, 95 – 46 v. Chr.') + p('Verteidiger der Republik, Gegner Caesars'), 620) },

    { titel: 'Kindheit', klicks: 1,
      notiz: '95 v. Chr. geboren, früh verwaist und im Haus seines Onkels aufgewachsen.\nMit 14 fragt er seinen Erzieher, warum niemand den Tyrannen Sulla tötet – und verlangt ein Schwert.\nSchon früh gibt er vor keiner Macht nach.',
      html: bild(4, 10) + schatten('u') + text('ru', akt('II') + h('Kindheit') + klick(1, p('Mit 14 will er den Diktator Sulla töten.')), 470) },

    { titel: 'Stoiker', klicks: 1,
      notiz: 'Für die Stoa zählt nur die Tugend – Reichtum, Macht und Ruhm sind gleichgültig.\nSchäbige Kleidung, barfuß durch Rom: ein lebender Protest gegen den Luxus seiner Zeit.',
      html: bild(5, 0, 'fahrt') + schatten('u') + text('lu', akt('II') + h('Stoiker') + klick(1, p('Einfache Kleidung, barfuß, kein Luxus')), 300) },

    { titel: 'Unbestechlich',
      notiz: 'Stur, unbeugsam und immun gegen Schmeichelei. Kein Geschenk verschiebt seine Haltung.',
      html: bild(6, 5) + schatten('u') + text('lu', akt('II') + h('Unbestechlich') + p('Er nimmt keine Geschenke an.'), 600) },

    { titel: 'Cato gegen Caesar', klicks: 1,
      notiz: 'Cato: der Senat, Republik und Tradition, Prinzipien vor Vorteil, kein Kompromiss.\nCaesar: das Volk und die Legionen, Ehrgeiz und Charme, Bündnisse mit Macht, immer einen Schritt voraus.\nAuch gegen Pompeius blieb Cato der unbequemste Mann im Senat.',
      html: bild(7, 10) + schatten('u') + text('lu', akt('III') + h('Cato') + klick(1, p('Senat und Republik')), 520) +
        text('ru', h('Caesar') + klick(1, p('Volk und Legionen')), 520) },

    { titel: 'Dauerrede im Senat', klicks: 1,
      notiz: '60 v. Chr.: Der Senat tagt nur bis Sonnenuntergang. Caesar braucht einen Beschluss – und die Zeit läuft.\nCato redet stundenlang und bringt die Sitzung zum Platzen.',
      html: bild(8, 30) + schatten('u') + text('lu', akt('III') + h('Dauerrede im Senat') + klick(1, p('60 v. Chr.: Er redet, bis die Sitzung endet.')), 660) },

    { titel: 'Verhaftung',
      notiz: '59 v. Chr.: Caesar lässt ihn kurzzeitig verhaften. Cato steht auf verlorenem Posten – und gibt keinen Zentimeter nach.',
      html: bild(9, 35) + schatten('u') + text('lu', akt('III') + h('Verhaftung') + p('59 v. Chr.: Caesar lässt ihn abführen.'), 700) },

    { titel: 'Bürgerkrieg', klicks: 3,
      notiz: '49 v. Chr.: Caesar und Pompeius ziehen gegeneinander in den Krieg.\n48 v. Chr.: Pompeius wird bei Pharsalos geschlagen, Cato flüchtet nach Nordafrika.\n46 v. Chr.: Die letzte republikanische Armee verliert bei Thapsus.',
      html: bild(10, 5) + schatten('r') + text('ro', akt('IV') + h('Bürgerkrieg') +
        klick(1, p('<b>49 v. Chr.</b> Kriegsbeginn')) + klick(2, p('<b>48 v. Chr.</b> Pharsalos')) + klick(3, p('<b>46 v. Chr.</b> Thapsus')), 450) },

    { titel: 'Nordafrika',
      notiz: 'Nach Pharsalos führt Cato seine Truppen durch Nordafrika.',
      html: bild(11, 50) + schatten('u') + text('ru', akt('IV') + h('Nordafrika') + p('Marsch durch die Wüste'), 520) },

    { titel: 'Evakuierung',
      notiz: 'Er lehnt den Oberbefehl ab – trotz seiner Beliebtheit.\nEr organisiert die Evakuierung der Stadt.',
      html: bild(12, 50) + schatten('u') + text('lu', akt('IV') + h('Evakuierung') + p('Er bringt die Bewohner Uticas in Sicherheit.'), 620) },

    { titel: 'Tod in Utica', klicks: 1,
      notiz: 'Zitat (nur überliefert): „Nur Tyrannen haben Gnade auszuüben.“\nNach Thapsus wählt er den Freitod statt der Begnadigung durch Caesar.\nDas Zitat ist nur der Überlieferung nach von ihm.',
      html: bild(13, 50) + schatten('u') + text('lu', akt('IV') + h('Tod in Utica') + klick(1, p('„Nur Tyrannen haben Gnade auszuüben.“', 'zitat') + p('Selbstmord statt Begnadigung durch Caesar') + p('Zitat nach der Überlieferung', 'klein')), 820) },

    { titel: 'Dante', klicks: 1,
      notiz: 'Dante setzt Cato als Wächter an den Läuterungsberg – ein Heide als Hüter der Freiheit.\nFür die Aufklärer ist er das Vorbild des unbeugsamen republikanischen Bürgers.',
      html: bild(14, 50) + schatten('r') + text('ro', akt('V') + h('Dante') + klick(1, p('Cato als Wächter am Läuterungsberg')), 470) },

    { titel: 'USA',
      notiz: 'Addisons Drama „Cato“ begeistert Amerika; Washington lässt es in Valley Forge aufführen.',
      html: bild(15, 50) + schatten('u') + text('lu', akt('V') + h('USA') + p('1778: Washington lässt das Drama „Cato“ aufführen.'), 760) },

    { titel: 'Held oder Starrkopf?', klicks: 1,
      notiz: 'Tragischer Held der Freiheit: Er stirbt für die Republik und wird zum Symbol des Widerstands gegen die Alleinherrschaft.\nRealitätsferner Starrkopf: Für Theodor Mommsen war er ein Prinzipienreiter, der die Wirklichkeit nicht sehen wollte.',
      html: bild(16, 50) +
        klick(0, '<div class="frageblock">' + akt('V') + h('Held oder Starrkopf?') + '<div class="seiten">' +
          '<div><h2>Held</h2>' + p('Stirbt für die Republik') + p('Symbol gegen Alleinherrschaft') + '</div>' +
          '<div><h2>Starrkopf</h2>' + p('Kein Kompromiss') + p('Laut Mommsen realitätsfern') + '</div></div></div>', 0) +
        klick(1, '<div class="frageblock schluss">' + h('Fazit') + p('Cato scheiterte politisch,<br>blieb aber ein Vorbild.') + '</div>') },
  ];

  /* Alle Klick-Zustände der Reihe nach: { f: Folie, k: Aufbauschritt } */
  C.zustaende = [];
  C.folien.forEach((folie, f) => { for (let k = 0; k <= (folie.klicks || 0); k++) C.zustaende.push({ f, k }); });

  C.name = (z) => {
    const folie = C.folien[z.f];
    return 'Folie ' + (z.f + 1) + (folie.klicks ? ' (' + z.k + '/' + folie.klicks + ')' : '') + ': ' + folie.titel;
  };
})();
