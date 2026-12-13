/* Rauch über den Bildern: leise, langsam aufsteigende Schwaden für etwas Bewegung (WebGL1, eine Ebene, grobe Auflösung).
   Stellschrauben: STAERKE (Deckkraft), TEMPO (wie schnell er zieht), FARBE. */
(function () {
  'use strict';
  const C = window.CATO;
  const STAERKE = 0.5;                  // 0 = aus, 1 = kräftig
  const TEMPO = 1.0;
  const FARBE = [0.90, 0.84, 0.76];     // warmer Marmorton
  const B = 640, H = 360;               // Rechenauflösung, wird weich auf die Bühne gezogen
  const FPS = 30;

  const FS = `precision highp float;
    uniform vec2 uGr; uniform float uT; uniform vec3 uFarbe;
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float rausch(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
    }
    float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * rausch(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }
    void main() {
      vec2 uv = gl_FragCoord.xy / uGr;                    // y nach oben
      vec2 p = vec2(uv.x * 1.78, uv.y) * 1.5;
      float t = uT;
      vec2 w = vec2(fbm(p * 0.9 + vec2(0.0, -t * 0.045)), fbm(p * 0.9 + vec2(5.2, 1.3 - t * 0.035)));
      float d = fbm(p * 1.3 + 2.1 * w + vec2(t * 0.012, -t * 0.07));
      float schwaden = smoothstep(0.34, 0.74, d);
      /* unten und an den Rändern dichter, in der Mitte oben lichter: Gesichter bleiben frei */
      float unten = mix(1.0, 0.45, smoothstep(0.05, 0.85, uv.y));
      float rand = 0.55 + 0.7 * pow(abs(uv.x - 0.5) * 2.0, 2.0);
      float dichte = schwaden * unten * rand;
      float a = clamp(dichte * 1.1 + (hash(gl_FragCoord.xy + t) - 0.5) / 160.0, 0.0, 1.0);   // Rauschen gegen Farbstufen
      gl_FragColor = vec4(uFarbe * a, a);                    // vormultipliziert
    }`;

  let cv = null, gl = null, loc = null, raf = 0, an = false, letzter = 0, t0 = performance.now(), ok = null;

  function start() {
    cv = document.getElementById('rauch');
    gl = cv && cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return false;
    cv.width = B; cv.height = H;
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }'], [gl.FRAGMENT_SHADER, FS]].forEach(([typ, src]) => {
      const s = gl.createShader(typ); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.useProgram(p);
    loc = { gr: gl.getUniformLocation(p, 'uGr'), t: gl.getUniformLocation(p, 'uT'), f: gl.getUniformLocation(p, 'uFarbe') };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.viewport(0, 0, B, H);
    gl.uniform2f(loc.gr, B, H); gl.uniform3fv(loc.f, FARBE);
    cv.style.setProperty('--staerke', STAERKE);
    return true;
  }

  function male(sek) { gl.uniform1f(loc.t, sek * TEMPO); gl.drawArrays(gl.TRIANGLES, 0, 3); }

  function bild(jetzt) {
    raf = 0;
    if (!an || document.hidden) return;
    if (jetzt - letzter >= 1000 / FPS - 2) { letzter = jetzt; male((jetzt - t0) / 1000 + 40); }
    raf = requestAnimationFrame(bild);
  }
  const laufe = () => { if (!raf && an && !document.hidden) raf = requestAnimationFrame(bild); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else laufe(); });

  C.rauch = {
    /* ein = true: sanft einblenden (nach "verzoegerung" ms), false: ausblenden und anhalten */
    schalte(ein, verzoegerung) {
      if (ok === null) { try { ok = start(); } catch (e) { ok = false; console.warn('Rauch nicht verfügbar:', e); } }
      if (!ok) return;
      clearTimeout(this.z);
      if (ein) {
        if (!an) { an = true; male(40); }               // beim Folienwechsel nicht neu starten (sonst springt der Rauch)
        laufe();
        cv.style.transitionDelay = (verzoegerung || 0) + 'ms';
        cv.classList.add('an');
      } else {
        cv.style.transitionDelay = '0ms';
        cv.classList.remove('an');
        this.z = setTimeout(() => { an = false; cancelAnimationFrame(raf); raf = 0; }, 1600);
      }
    },
    /* Standbild zum Prüfen */
    standbild(sek) { if (ok === null) ok = start(); an = false; cancelAnimationFrame(raf); cv.classList.add('an'); cv.style.transitionDelay = '0ms'; male(sek); },
  };
})();
