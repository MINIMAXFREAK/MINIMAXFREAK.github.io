// Carol of the Bells (Leontovych), Arrangement AtinPiano. 3/4-Takt, Viertel = 68.
// Schreibweise: "Töne:Länge", Länge in Achteln, "+" = gleichzeitig, r = Pause. Ein Takt = 6 Achtel.
const SONG = (() => {
  const q = (a, b, c) => `${a}:2 ${b}:2 ${c}:2`;
  const ee = s => s.split(' ').map(n => n + ':1').join(' ');
  const two = (a, b = a) => `${a}:3 ${b}:3`;
  const long = a => `${a}:6`;
  const M = 'Bb5:2 A5:1 Bb5:1 G5:2';
  const Ml = 'Bb4:2 A4:1 Bb4:1 G4:2';
  const T = 'Bb5+D6:2 A5+C6:1 Bb5+D6:1 G5+Bb5:2';
  const Tl = 'Bb4+D5:2 A4+C5:1 Bb4+D5:1 G4+Bb4:2';
  const A = ee('Bb5 D5 A5 Bb5 G5 D5');
  const B = ee('C6 D5 A5 Bb5 A5 D5');
  const S = ee('D4 E4 F#4 G4 A4 Bb4');                    // Lauf rechts
  const C = 'C5:1 D5:1 C5:2 Bb4:2';
  const So = ee('D4+D5 E4+E5 F#4+F#5 G4+G5 A4+A5 Bb4+Bb5'); // Lauf in Oktaven
  const Co = 'C5+C6:1 D5+D6:1 C5+C6:2 Bb4+Bb5:2';
  const L = ee('D3 A3 D4 E4 F#4 G4');                      // Lauf links
  const Lc = 'A4:1 Bb4:1 A4:2 G4:2';
  const Llow = ee('D2 A2 D3 E3 F#3 G3');
  const Lclow = 'A3:1 Bb3:1 A3:2 G3:2';
  const big1 = 'G5+Bb5+D6+G6:2 G5+G6:1 G5+G6:1 F5+F6:1 Eb5+Eb6:1';
  const big2 = 'D5+F5+Bb5+D6:2 D5+D6:1 D5+D6:1 C5+C6:1 Bb4+Bb5:1';
  const big3 = 'C5+Eb5+G5+C6:2 C5+C6:1 C5+C6:1 D5+D6:1 C5+C6:1';
  const big4 = 'Bb4+D5+G5+Bb5:2 A4+A5:1 Bb4+Bb5:1 G4+Bb4+D5+G5:2';
  const walk = [q('G4','D5','Bb4'), q('F4','D5','Bb4'), q('Eb4','C5','G4'), q('D4','Bb4','G4'),
                q('Eb4','Bb4','G4'), q('D4','Bb4','G4'), q('C4','Bb4','G4'), q('G3','G4','D4')];
  const arpL = [ee('G3 D4 G4 D4 Bb4 D4'), ee('F3 D4 G4 D4 Bb4 D4'),
                ee('Eb3 Bb3 Eb4 Bb3 G4 Bb3'), ee('D3 A3 D4 A3 F#4 A3')];
  const c1 = two('G3+Bb3+D4'), c2 = two('G3+Bb3+Eb4'), c3 = two('G3+C4+E4');

  const bars = [];                       // [rechts, links] je Takt
  const add = (r, l) => bars.push([r, l]);
  const rest = 'r:6';

  for (let i = 0; i < 4; i++) add(M, rest);                       // 1-4
  walk.forEach(l => add(M, l));                                   // 5-12
  [q('G4','D5','Bb4'), q('F4','D5','Bb4'), q('E4','C5','G4'), q('D4','C5','G4')]
    .forEach(l => add(T, l));                                     // 13-16
  add('G5+Bb5+D6+G6:2 G6:1 G6:1 F6:1 Eb6:1', q('G3+G4','D5','Bb4'));
  add('F5+Bb5+D6:2 D6:1 D6:1 C6:1 Bb5:1', q('F4','D5','Bb4'));
  add('Eb5+G5+C6:2 C6:1 C6:1 D6:1 C6:1', q('Eb4','C5','G4'));
  add('D5+G5+Bb5:2 A5:1 Bb5:1 G5:2', q('D4','Bb4','G4'));         // 20
  add(S, L); add(C, 'A4:1 G4:1 A4:2 G4:2'); add(So, L); add(Co, Lc); // 21-24
  for (let i = 0; i < 3; i++) add(M, rest);                       // 25-27 (Haltetöne unten)
  add(M, rest);                                                   // 28
  ['G5','F5','Eb5','D5','Eb5+G5','D5+F5','C5+Eb5','G4+D5']
    .forEach(l => add(M, long(l)));                               // 29-36
  ['C5+Eb5','D5+G5','Eb5+G5','D5+G5'].forEach(l => add(M, two(l))); // 37-40
  add(T, two('G4+D5')); add(T, two('G4+E5'));                     // 41-42
  add(T, q('G4+F5','G4+E5','G4+Eb5')); add(T, q('G4+F5','G4+E5','G4+Eb5'));
  add(big1, ee('G3 D4 G4 Bb4 D5 Bb4'));                           // 45
  add(big2, ee('Bb3 F4 Bb4 F4 Bb3 F4'));
  add(big3, ee('C3 G3 C4 Eb4 G4 Eb4'));
  add(big4, 'G2:1 D3:1 G3:1 Bb3:1 G3+D4:2');                      // 48
  add(S, L); add(C, Lc); add(So, long('D2+D3'));                  // 49-51
  add('C5+C6:1 D5+D6:1 Eb5+Eb6:2 F#5+F#6:2', long('D1+D2'));      // 52
  const g = two('G1+G2','D3+G3+Bb3'), f = two('F1+F2','D3+F3+Bb3'), es = two('Eb1+Eb2','Eb3+G3+Bb3');
  add(A, g); add(A, f); add(A, es); add(B, two('D1+D2','D3+F#3+A3'));   // 53-56
  add(A, g); add(A, f); add(A, es); add(B, two('D1+D2','D3+F#3+C4'));   // 57-60
  add(ee('G6 G5 Bb5 G6 F6 Eb6'), g);
  add(ee('D6 F5 Bb5 D6 C6 Bb5'), two('Bb1+Bb2','F3+Bb3+D4'));
  add(ee('C6 Eb5 G5 C6 D6 C6'), two('C2+C3','C3+Eb3+G3+C4'));
  add(A, g);                                                      // 64
  add(S, Llow); add(C, Lclow); add(So, L); add(Co, Lc);           // 65-68
  for (let i = 0; i < 4; i++) add(Ml, two('G2+G3'));              // 69-72
  [c1, c2, c3, c2].forEach(l => add(Ml, l));                      // 73-76
  [c1, c2, c3, c2].forEach(l => add(Tl, l));                      // 77-80
  add('G4+Bb4+D5+G5:2 G4+Bb4+D5+G5:1 G4+Bb4+D5+G5:1 G4+Bb4+D5+F5:1 G4+Bb4+Eb5:1', c1);
  add('G4+Bb4+D5:2 G4+D5:1 G4+D5:1 G4+C5:1 G4+Bb4:1', c2);
  add('G4+C5:2 G4+C5:1 G4+C5:1 G4+D5:1 G4+C5:1', c3);
  add('G4+Bb4:2 A4:1 Bb4:1 G4:2', c1);                            // 84
  add(S, Llow); add(C, Lclow);
  add(ee('D5 E5 F#5 G5 A5 Bb5'), L); add('C6:1 D6:1 C6:2 Bb5:2', Lc); // 85-88
  for (let i = 0; i < 4; i++) add(M, rest);                       // 89-92
  walk.forEach(l => add(M, l));                                   // 93-100
  [A, A, A, B].forEach((r, i) => add(r, arpL[i]));                // 101-104
  [A, A, A, B].forEach((r, i) => add(r, arpL[i]));                // 105-108
  add(big1, ee('G2 D3 G3 D3 Bb3 D3'));
  add(big2, ee('Bb2 F3 Bb3 F3 D4 F3'));
  add(big3, ee('C3 G3 C4 G3 Eb4 G3'));
  add(big4, ee('G2 D3 G3 Bb3 D4 G4'));                            // 112
  add(S, L); add(C, Lc); add(So, long('D2+D3')); add(Co, long('D1+D2')); // 113-116
  for (let i = 0; i < 3; i++) add(M, rest);                       // 117-119
  add('Bb5:2 A5:1 Bb5:1 G5+Bb5+D6+G6:2', rest);                   // 120

  // Über mehrere Takte gehaltene Töne: [Takt, Hand, Töne, Länge]
  const held = [
    [25, 0, 'D5', 18], [25, 1, 'G1+G2', 18], [69, 0, 'D4', 18],
    [89, 1, 'G1+G2', 18], [117, 0, 'D5', 18], [117, 1, 'G1+G2', 24],
  ];

  const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = name => {
    const m = /^([A-G])(#|b?)(\d)$/.exec(name);
    if (!m) throw new Error('Unbekannter Ton ' + name);
    return 12 * (+m[3] + 1) + STEP[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  };

  const notes = [];
  bars.forEach((bar, i) => bar.forEach((text, hand) => {
    let t = 0;
    for (const token of text.split(' ')) {
      const [names, len] = token.split(':');
      if (names !== 'r')
        for (const n of names.split('+')) notes.push({ t: i * 6 + t, d: +len, p: midi(n), hand, bar: i + 1 });
      t += +len;
    }
    if (t !== 6) throw new Error(`Takt ${i + 1}, Hand ${hand}: ${t} statt 6 Achtel`);
  }));
  for (const [bar, hand, names, d] of held)
    for (const n of names.split('+')) notes.push({ t: (bar - 1) * 6, d, p: midi(n), hand, bar });
  notes.sort((a, b) => a.t - b.t || a.p - b.p);

  return { title: 'Carol of the Bells', bpm: 68, barCount: bars.length, notes };
})();
