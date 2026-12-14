/* Shader "Waves" in WebGL1, dazu die Auflösung der Startfolie in diesen Shader.
   Beim Weiterklicken zerfließt Folie 1 in die Wellen, die dann ins Schwarze ausblenden.
   Danach ruht der Shader. */
(function () {
  'use strict';
  const C = window.CATO;
  const DAUER = 4.0;         // Sekunden für die Auflösung
  const HELL = 0.38;         // Helligkeit der Wellen hinter den Folien (1 = wie im Shader, weißer Text wäre dann unlesbar)

  const VS = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }';

  /* Der Auflöse-Shader ist der Waves-Shader selbst: sein main() liefert die Wellenfarbe, darüber liegt die Folie.
     Die Folie ist freigestellt (Textur mit Deckkraft, vormultipliziert), deshalb entsteht kein dunkler Rand.
     Sie wird nur ganz sanft weicher, treibt ein kleines Stück und verblasst, während die Wellen leise erscheinen. */
  const AUFLOESEN = () => window.CATO_WAVES.replace('void main()', 'void wellen()') + `
uniform sampler2D u_folie;
uniform vec3 u_buehne;        // linke untere Ecke der Bühne (Pixel) und Pixel je Bühnen-Pixel
uniform float u_lauf;         // 0..1
uniform float u_hell;

vec4 folie(vec2 s) {
  vec2 uv = vec2(s.x / 1920.0, s.y / 1080.0);
  vec2 drin = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  return texture2D(u_folie, uv) * drin.x * drin.y;
}

void main() {
  wellen();
  vec3 welle = gl_FragColor.rgb;
  float l = u_lauf;
  vec2 s = (gl_FragCoord.xy - u_buehne.xy) / u_buehne.z;      // Bühnen-Pixel, y nach oben
  vec2 q = s / 1080.0;
  float t = u_time;
  float kraft = smoothstep(0.05, 1.0, l);
  /* leichtes Treiben in großen, ruhigen Bögen */
  vec2 zug = vec2(fbm(q * 1.3 + vec2(-t * 0.08, 0.0)) - 0.5, fbm(q * 1.3 + vec2(5.2, t * 0.08)) - 0.5);
  vec2 weg = (zug * 70.0 + vec2(-14.0, 10.0)) * kraft * kraft;
  float radius = 26.0 * kraft * kraft;
  float dreh = grainHash(gl_FragCoord.xy) * 6.2831853;
  vec4 bild = vec4(0.0);
  for (int i = 0; i < 16; i++) {
    float w = float(i) * 2.39996 + dreh * step(0.001, radius);
    float k = sqrt((float(i) + 0.5) / 16.0);
    bild += folie(s - weg + vec2(cos(w), sin(w)) * k * radius);
  }
  bild /= 16.0;
  bild = mix(folie(s), bild, smoothstep(0.0, 0.3, l));         // am Anfang gestochen scharf
  /* Verblassen: breit und weich, nur wenig ortsabhängig */
  float ab = 0.08 + 0.3 * smoothstep(0.3, 0.7, fbm(q * 1.1 + vec2(3.0, t * 0.03)));
  bild *= 1.0 - smoothstep(ab, ab + 0.55, l);
  /* Die Wellen steigen direkt auf ihre Hintergrund-Helligkeit, ohne aufzuleuchten */
  vec3 grund = welle * u_hell * smoothstep(0.0, 0.95, l);
  gl_FragColor = vec4(bild.rgb + grund * (1.0 - bild.a), 1.0);
}`;

  const bueste = new Image();
  bueste.src = window.CATO_BUESTE;

  let canvas = null, gl = null, wellenP = null, aufP = null, textur = null, raf = 0;
  let sichtbar = false;               // läuft der Shader gerade?
  let beginn = null;                  // Startzeit der Auflösung
  const t0 = performance.now();

  /* Folie 1 genau wie im DOM auf eine Zeichenfläche malen */
  function maleStartbild() {
    const mess = C.baueFolie(0, 0, true);
    mess.style.visibility = 'hidden';
    document.body.append(mess);
    C.passeAn(mess);
    const c = document.createElement('canvas');
    c.width = 1920; c.height = 1080;
    const x = c.getContext('2d');
    x.scale(1.5, 1.5);
    x.fillStyle = '#fff'; x.fillRect(161, 479, 101, 3);
    mess.querySelectorAll(':scope > .z').forEach((z) => {
      const stil = getComputedStyle(z);
      const probe = document.createElement('span');
      probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
      z.append(probe);
      const grundlinie = z.offsetTop + probe.offsetTop;
      probe.remove();
      const m = /matrix\(([^,]+)/.exec(stil.transform);
      x.save();
      x.translate(z.offsetLeft, grundlinie);
      x.scale(m ? +m[1] : 1, 1);
      x.font = stil.fontStyle + ' ' + stil.fontSize + ' ' + stil.fontFamily;
      if ('letterSpacing' in x) x.letterSpacing = stil.letterSpacing === 'normal' ? '0px' : stil.letterSpacing;
      x.fillStyle = stil.color;
      x.fillText(stil.textTransform === 'uppercase' ? z.textContent.toUpperCase() : z.textContent, 0, 0);
      x.restore();
    });
    /* Büste zuletzt: liegt im Original über dem Hintergrund */
    x.drawImage(bueste, 477, 107, 408, 612);
    mess.remove();
    return c;
  }

  function programm(fs) {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]].forEach(([typ, src]) => {
      const s = gl.createShader(typ); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    ['u_colors', 'u_scene', 'u_shape', 'u_surface', 'u_finish', 'u_transform', 'u_space', 'u_cursor', 'u_folie', 'u_buehne', 'u_lauf', 'u_hell']
      .forEach((n) => { u[n] = gl.getUniformLocation(p, n); });
    /* Werte genau nach der Vorgabe des Shaders */
    gl.useProgram(p);
    gl.uniform3fv(u.u_colors, new Float32Array([
      0.063, 0.063, 0.063,  0.961, 0.961, 0.961,  0.690, 0.690, 0.690,  0.227, 0.227, 0.227,
      0, 0, 0,  0, 0, 0,  0, 0, 0,  0, 0, 0]));
    gl.uniform4f(u.u_shape, 2.50, 0.60, 0.50, 0.40);
    gl.uniform4f(u.u_surface, 2.34, 0.81, 0.00, 1.00);
    gl.uniform4f(u.u_finish, 0.00, 0.00, 0.000, 0.00);
    gl.uniform4f(u.u_transform, 635.0, 0.00, 0.00, 0.0);
    gl.uniform4f(u.u_space, 0.00, 0.00, 0.00, 0.00);
    gl.uniform4f(u.u_cursor, 0.0, 2.0, 0.65, 0.46);          // Cursor aus
    return { p, u };
  }

  function groesse() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const b = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== b || canvas.height !== h) { canvas.width = b; canvas.height = h; }
  }

  function male(lauf) {
    groesse();
    const b = canvas.width, h = canvas.height;
    const prog = lauf == null ? wellenP : aufP;
    gl.viewport(0, 0, b, h);
    gl.useProgram(prog.p);
    gl.uniform4f(prog.u.u_scene, b, h, (performance.now() - t0) / 1000 * 0.97, 4.0);
    if (lauf != null) {
      const s = Math.min(b / 1920, h / 1080);
      gl.bindTexture(gl.TEXTURE_2D, textur);
      gl.uniform1i(prog.u.u_folie, 0);
      gl.uniform3f(prog.u.u_buehne, (b - 1920 * s) / 2, (h - 1080 * s) / 2, s);
      gl.uniform1f(prog.u.u_lauf, lauf);
      gl.uniform1f(prog.u.u_hell, HELL);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function bild() {
    raf = 0;
    if (!sichtbar || document.hidden) return;
    const s = (performance.now() - beginn) / 1000;
    if (s > DAUER + 1.6) return ruhe();
    /* Folie 2 ist danach schwarz: die Wellen blenden sanft aus */
    canvas.style.opacity = Math.max(0, Math.min(1, (DAUER + 1.5 - s) / 2));
    male(Math.min(1, s / DAUER));
    raf = requestAnimationFrame(bild);
  }
  function ruhe() { beginn = null; sichtbar = false; halte(); canvas.style.opacity = 0; }
  function laufe() { if (!raf && sichtbar && !document.hidden) raf = requestAnimationFrame(bild); }
  function halte() { cancelAnimationFrame(raf); raf = 0; }

  document.addEventListener('visibilitychange', () => { if (document.hidden) halte(); else laufe(); });

  function starteGL(startbild) {
    canvas = document.getElementById('waves');
    gl = canvas.getContext('webgl', { alpha: false, antialias: false });
    if (!gl) return false;
    wellenP = programm(window.CATO_WAVES); aufP = programm(AUFLOESEN());
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);   // ein Dreieck, ganzer Schirm
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    textur = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, textur);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
     [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([n, w]) => gl.texParameteri(gl.TEXTURE_2D, n, w));
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, startbild);
    return true;
  }

  let bereit = null, an = false;

  C.hintergrund = {
    bereit() {
      if (!bereit) {
        bereit = bueste.decode().then(() => { an = starteGL(maleStartbild()); })
          .catch((e) => { an = false; console.warn('Shader-Hintergrund nicht verfügbar:', e); });
      }
      return bereit;
    },
    /* Folienwechsel ohne Auflösung: Shader aus */
    zeige() { if (an) ruhe(); },
    /* Startfolie in die Wellen auflösen; false = nicht möglich */
    aufloesen() {
      if (!an || gl.isContextLost()) return false;
      sichtbar = true; beginn = performance.now();
      male(0);                                       // erstes Bild sofort, damit nichts aufblitzt
      canvas.style.opacity = 1;
      laufe();
      return true;
    },
    /* Standbild der Auflösung (zum Prüfen) */
    standbild(lauf) { halte(); sichtbar = true; canvas.style.opacity = 1; male(lauf); return true; },
  };
})();
