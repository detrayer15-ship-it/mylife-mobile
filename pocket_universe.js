/* ============================================================================
 * 🌍 MY LIFE — КОСМИЧЕСКИЙ ПОРТАЛ 9:16 + НАСТОЯЩАЯ 3D WEBGL ЗЕМЛЯ И ПРИЛОЖЕНИЯ
 * - 100% ленивая загрузка: запускается только после нажатия на центральный кружок.
 * - Синхронный старт 9:16 видео на iOS/Android прямо в обработчике тапа.
 * - Бесшовный переход в настоящий GPU-шейдер 3D-Земли (WebGL 1.0, 1024x512 Blue Marble):
 *   • Настоящее 3D-вращение пальцем во все стороны (360°) с плавной инерцией
 *   • Блики солнца на океанах, облака, голубая атмосфера и золотой рассвет справа
 *   • Ночные огни городов на теневой стороне и полярное сияние
 *   • Кнопка «🇰🇿 Казахстан» — плавный поворот глобуса к Петропавловску
 * - Парящая панель всех приложений My Life, живой счётчик +1 есеп (из 45), музыка,
 *   мини-игра «Проведи спутник через кольцо», «Дыхание 4-4-4» и звездопад.
 * ============================================================================ */
(function () {
  'use strict';

  const LS_BEST = 'mylife_pocket_universe_best_v1';
  const LS_SHORTCUTS = 'mylife_app_shortcuts_v1';
  const LS_MATH_TODAY = 'mylife_math_today_v1';

  const LIGHTING_MODES = [
    { id: 'sunrise', label: 'Рассвет', modeNum: 0, rimCss: 'rgba(253,186,116,0.9)' },
    { id: 'night',   label: 'Ночь и огни', modeNum: 1, rimCss: 'rgba(96,165,250,0.85)' },
    { id: 'aurora',  label: 'Сияние', modeNum: 2, rimCss: 'rgba(52,211,153,0.9)' }
  ];

  // Vertex & Fragment shaders for GPU-raytraced photorealistic 3D Earth Sphere
  const VERT_SRC = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uEarthTex;
    uniform vec2 uRes;
    uniform vec2 uCenter;
    uniform float uRadius;
    uniform float uRotY;
    uniform float uRotX;
    uniform float uTime;
    uniform float uMode; // 0 = sunrise, 1 = night, 2 = aurora
    uniform float uTexReady;

    const float PI = 3.14159265359;

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    void main() {
      vec2 fragPx = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
      vec2 d = (fragPx - uCenter) / max(1.0, uRadius);
      float r2 = dot(d, d);
      float r = sqrt(r2);

      // Compute atmospheric halo color for seamless rim blending
      float distOut = max(0.0, r - 1.0);
      if (distOut > 0.45) discard;
      float halo = exp(-distOut * 7.2) * 0.62;
      vec3 atmoCol = uMode > 1.5
        ? vec3(0.18, 0.85, 0.72)
        : (uMode > 0.5 ? vec3(0.22, 0.48, 0.96) : vec3(0.24, 0.66, 1.0));
      float rightSide = smoothstep(0.55, 1.0, d.x / max(0.001, r)) * exp(-abs(d.y - 0.05) * 4.5);
      float flare = exp(-distOut * 9.5) * rightSide * (uMode > 0.5 ? 0.35 : 0.95);
      vec3 flareCol = uMode > 1.5 ? vec3(0.32, 0.96, 0.78) : vec3(1.0, 0.76, 0.45);
      vec3 outerCol = atmoCol * halo + flareCol * flare;
      float outerAlpha = clamp(halo + flare, 0.0, 1.0);

      if (r >= 1.005) {
        gl_FragColor = vec4(outerCol, outerAlpha);
        return;
      }

      // True 3D unit sphere normal
      float nz = sqrt(max(0.0, 1.0 - min(1.0, r2)));
      vec3 N = vec3(d.x, -d.y, nz);

      // Rotate around X (vertical tilt) then Y (planetary spin)
      float cx = cos(uRotX), sx = sin(uRotX);
      vec3 n1 = vec3(N.x, N.y * cx - N.z * sx, N.y * sx + N.z * cx);
      float cy = cos(uRotY), sy = sin(uRotY);
      vec3 rotN = vec3(n1.x * cy + n1.z * sy, n1.y, -n1.x * sy + n1.z * cy);

      // Exact spherical equirectangular coordinates (seamless 360 deg wrap)
      float lon = atan(rotN.x, rotN.z); // -PI..PI
      float lat = asin(clamp(rotN.y, -1.0, 1.0)); // -PI/2..PI/2
      float u = fract(0.5 + lon / (2.0 * PI));
      float v = clamp(0.5 - lat / PI, 0.002, 0.998);

      vec3 albedo;
      if (uTexReady > 0.5) {
        albedo = texture2D(uEarthTex, vec2(u, v)).rgb;
        // Subtle drifting translucent cloud whisper layer
        float cu = fract(u + uTime * 0.0035);
        vec3 cSamp = texture2D(uEarthTex, vec2(cu, v)).rgb;
        float cloudMask = smoothstep(0.68, 0.92, min(cSamp.r, min(cSamp.g, cSamp.b)));
        albedo = mix(albedo, vec3(0.97, 0.98, 1.0), cloudMask * 0.22);
      } else {
        // Clean ocean-blue fallback while texture finishes decoding (<80ms)
        albedo = mix(vec3(0.07, 0.22, 0.58), vec3(0.16, 0.48, 0.85), nz);
      }

      // Directional sunlight (matches user's Earth photo: lit upper-left, dark right crescent)
      vec3 sunDir = normalize(uMode > 0.5 && uMode < 1.5
        ? vec3(-0.78, 0.20, 0.58)
        : vec3(-0.56, 0.26, 0.78));
      float ndotl = dot(N, sunDir);
      float dayFactor = smoothstep(-0.14, 0.34, ndotl);

      // Ocean detection for realistic sunlit specular glint
      float isOcean = smoothstep(0.03, 0.14, albedo.b - max(albedo.r, albedo.g) * 0.92);
      vec3 H = normalize(sunDir + vec3(0.0, 0.0, 1.0));
      float spec = pow(max(0.0, dot(N, H)), 38.0) * isOcean * dayFactor * 0.48;

      // Day & Night base illumination
      float ambient = uMode > 0.5 && uMode < 1.5 ? 0.035 : 0.065;
      vec3 dayCol = albedo * (ambient + dayFactor * 1.12) + vec3(0.85, 0.94, 1.0) * spec;

      // Warm twilight band right along the day/night terminator
      float twilight = exp(-pow((ndotl + 0.02) * 7.0, 2.0));
      dayCol += vec3(0.95, 0.46, 0.18) * twilight * 0.16;

      // Twinkling golden city lights on the dark night hemisphere (land areas only!)
      float nightMask = smoothstep(0.08, -0.22, ndotl);
      float isLand = (1.0 - isOcean) * smoothstep(0.18, 0.55, 1.0 - abs(rotN.y));
      vec2 grid = floor(vec2(u * 210.0, v * 105.0));
      float cityRnd = hash21(grid);
      float citySpark = step(0.90, cityRnd) * (0.65 + 0.35 * sin(uTime * 2.4 + cityRnd * 40.0));
      float cityBoost = (uMode > 0.5 && uMode < 1.5) ? 1.55 : 0.85;
      dayCol += vec3(1.0, 0.82, 0.42) * citySpark * isLand * nightMask * cityBoost;

      // Polar Aurora Borealis ribbon in mode 2
      if (uMode > 1.5) {
        float polarBand = exp(-pow((rotN.y - 0.82) * 9.0, 2.0));
        float wave = 0.5 + 0.5 * sin(lon * 5.0 + uTime * 1.8 + sin(lon * 2.0) * 2.0);
        vec3 aurCol = mix(vec3(0.12, 0.96, 0.62), vec3(0.28, 0.72, 1.0), wave);
        dayCol += aurCol * polarBand * wave * 0.78;
      }

      // Rayleigh blue Fresnel atmospheric rim
      float fresnel = pow(1.0 - nz, 3.0);
      vec3 rimCol = uMode > 1.5 ? vec3(0.26, 0.92, 0.78) : vec3(0.32, 0.72, 1.0);
      dayCol += rimCol * fresnel * (0.48 + dayFactor * 0.48);

      // Right-limb golden sunrise edge highlight (matching user photo)
      float rightEdge = smoothstep(0.74, 0.99, d.x) * exp(-abs(d.y - 0.05) * 4.5) * pow(1.0 - nz, 1.8);
      vec3 sunRimCol = uMode > 1.5 ? vec3(0.35, 0.98, 0.82) : vec3(1.0, 0.82, 0.52);
      dayCol += sunRimCol * rightEdge * (uMode > 0.5 ? 0.5 : 1.15);

      // Seamless anti-aliased blend from Earth sphere directly into glowing outer atmosphere (zero dark outline!)
      float rimMix = smoothstep(0.975, 1.005, r);
      vec3 finalCol = mix(dayCol, outerCol, rimMix);
      float finalAlpha = mix(1.0, outerAlpha, rimMix);
      gl_FragColor = vec4(finalCol, finalAlpha);
    }
  `;

  // State
  let isOpen = false;
  let phase = 'idle'; // 'idle' | 'video' | 'earth'
  let subMode = 'hub'; // 'hub' | 'game' | 'breath'
  let dockTab = 'apps'; // 'apps' | 'cosmos'
  let cleanSpace = false;
  let lightIdx = 0;

  let rafId = 0;
  let lastTs = 0;
  let clockTimer = null;

  let width = 390;
  let height = 693;
  let dpr = 1;

  // Canvases & WebGL
  let bgCanvas = null, bgCtx = null;
  let glCanvas = null, gl = null, glProg = null, glLoc = null, glTex = null;
  let gameCanvas = null, gameCtx = null;
  let texReady = false;
  let earthTexLoaded = false;
  let nebulaImg = null, nebulaBgCanvas = null;

  // 3D Globe Rotation (starts facing Americas to match final video frame!)
  let rotY = -1.62;
  let rotX = 0.24;
  let velY = 0.0024;
  let velX = 0;
  let targetRotY = null;
  let targetRotX = null;
  let kzBeaconAlpha = 0;

  let dragging = false;
  let pointerMoved = false;
  let pointerStartX = 0, pointerStartY = 0;
  let lastPointerX = 0, lastPointerY = 0;

  // Particles & Audio
  let stars = [], litStarIds = [], pulses = [], meteors = [];
  let satOrbitAngle = 0.4;
  let soundOn = true, audioCtx = null;
  let breathElapsed = 0;

  // Mini-game state
  let game = {
    over: false, score: 0, streak: 0, lives: 3, best: 0,
    satX: 0, satY: -0.1, targetX: 0, targetY: -0.1,
    trail: [], rings: [], spawnTimer: 0, bannerText: '', bannerAlpha: 0
  };
  try { game.best = Math.max(0, Number(localStorage.getItem(LS_BEST)) || 0); } catch (e) {}

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function playChime(freq, dur) {
    if (!soundOn) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.08, audioCtx.currentTime + (dur || 0.18));
      gain.gain.setValueAtTime(0.055, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0008, audioCtx.currentTime + (dur || 0.22));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + (dur || 0.24));
    } catch (e) {}
  }

  /* ---------------- WebGL Initialization ---------------- */
  function initWebGL() {
    if (!glCanvas || gl) return Boolean(gl);
    try {
      gl = glCanvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false })
        || glCanvas.getContext('experimental-webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
      if (!gl) return false;

      const compile = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          console.error('PU Shader error:', gl.getShaderInfoLog(sh));
          return null;
        }
        return sh;
      };
      const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) { gl = null; return false; }

      glProg = gl.createProgram();
      gl.attachShader(glProg, vs);
      gl.attachShader(glProg, fs);
      gl.linkProgram(glProg);
      if (!gl.getProgramParameter(glProg, gl.LINK_STATUS)) {
        gl = null; return false;
      }

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      const aPos = gl.getAttribLocation(glProg, 'aPos');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      glLoc = {
        uEarthTex: gl.getUniformLocation(glProg, 'uEarthTex'),
        uRes: gl.getUniformLocation(glProg, 'uRes'),
        uCenter: gl.getUniformLocation(glProg, 'uCenter'),
        uRadius: gl.getUniformLocation(glProg, 'uRadius'),
        uRotY: gl.getUniformLocation(glProg, 'uRotY'),
        uRotX: gl.getUniformLocation(glProg, 'uRotX'),
        uTime: gl.getUniformLocation(glProg, 'uTime'),
        uMode: gl.getUniformLocation(glProg, 'uMode'),
        uTexReady: gl.getUniformLocation(glProg, 'uTexReady')
      };

      // Placeholder 1x1 texture
      glTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, glTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([25, 75, 165, 255]));
      return true;
    } catch (e) {
      gl = null;
      return false;
    }
  }

  function loadAssetsLazy() {
    // 1. Load 1024x512 Power-of-Two NASA Blue Marble Earth texture for WebGL
    if (!earthTexLoaded) {
      earthTexLoaded = true;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (gl && glTex) {
          gl.bindTexture(gl.TEXTURE_2D, glTex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          // Use gl.LINEAR (not mipmap) to eliminate the 1px atan() derivative seam on the Pacific!
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          texReady = true;
        }
      };
      img.src = './earth_texture_1k.jpg?v=17';
    }

    // 2. Load user's uploaded deep-space nebula photo (portal_earth.jpg) cleanly masked for background
    if (!nebulaImg) {
      nebulaImg = new Image();
      nebulaImg.crossOrigin = 'anonymous';
      nebulaImg.onload = () => {
        const iw = nebulaImg.naturalWidth || 726;
        const ih = nebulaImg.naturalHeight || 384;
        const usableH = Math.max(120, ih - Math.round(ih * 0.045));
        const bg = document.createElement('canvas');
        bg.width = iw; bg.height = usableH;
        const bctx = bg.getContext('2d');
        bctx.drawImage(nebulaImg, 0, 0, iw, usableH, 0, 0, iw, usableH);
        const mask = bctx.createRadialGradient(iw * 0.5, usableH * 0.52, usableH * 0.08, iw * 0.5, usableH * 0.52, usableH * 0.48);
        mask.addColorStop(0, 'rgba(4, 8, 20, 0.98)');
        mask.addColorStop(0.75, 'rgba(4, 8, 20, 0.94)');
        mask.addColorStop(1, 'rgba(4, 8, 20, 0)');
        bctx.fillStyle = mask;
        bctx.beginPath();
        bctx.arc(iw * 0.5, usableH * 0.52, usableH * 0.48, 0, Math.PI * 2);
        bctx.fill();
        nebulaBgCanvas = bg;
      };
      nebulaImg.src = './portal_earth.jpg';
    }
  }

  function initParticles() {
    stars = [];
    for (let i = 0; i < 64; i++) {
      stars.push({
        id: i,
        nx: Math.random(),
        ny: Math.random(),
        size: 0.9 + Math.random() * 1.9,
        phase: Math.random() * Math.PI * 2,
        hue: [195, 215, 265, 45][i % 4],
        lit: false
      });
    }
    litStarIds = [];
    pulses = [];
    meteors = [];
  }

  /* ---------------- Bridge Helpers (Phone PWA + Desktop) ---------------- */
  function todayIsoLocal() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  function getTodayMathSummary() {
    if (window.MathPrepStorage && typeof window.MathPrepStorage.getDailyStats === 'function') {
      const d = window.MathPrepStorage.getDailyStats('sary_kitap');
      return { done: d.todayDone, goal: d.dailyGoal };
    }
    try {
      const raw = localStorage.getItem(LS_MATH_TODAY);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && obj.date === todayIsoLocal()) {
          return { done: Math.max(0, Number(obj.count) || 0), goal: 45 };
        }
      }
    } catch (e) {}
    return { done: 0, goal: 45 };
  }

  function quickAddMathOne() {
    if (window.MathPrepStorage && typeof window.MathPrepStorage.getDailyStats === 'function') {
      close();
      if (typeof window.switchSection === 'function') window.switchSection('math-prep-block');
      return;
    }
    const today = todayIsoLocal();
    const cur = getTodayMathSummary().done + 1;
    try {
      localStorage.setItem(LS_MATH_TODAY, JSON.stringify({ date: today, count: cur }));
    } catch (e) {}
    if (window.App && typeof window.App.addMath === 'function') {
      try { window.App.addMath(1); } catch (e) {}
    }
    pulses.push({ x: width * 0.5, y: getEarthCenterY(), r: getEarthRadius() * 0.85, maxR: getEarthRadius() * 1.6, alpha: 0.92, color: 'rgba(52, 211, 153, 0.92)' });
    playChime(659.25, 0.18);
    refreshDockStats();
  }

  function togglePortalMusic() {
    if (window.App && typeof window.App.musicToggle === 'function') {
      window.App.musicToggle();
    } else if (window.HomeHub && typeof window.HomeHub.pureMusicToggle === 'function') {
      window.HomeHub.pureMusicToggle();
    }
    playChime(523.25, 0.14);
    setTimeout(refreshDockStats, 160);
  }

  function openSectionFromPortal(kind) {
    close();
    if (window.App && typeof window.App.go === 'function') {
      const map = { myday: 'myday', calendar: 'more', ai: 'ai', focus: 'focus', math: 'more', errors: 'more', finance: 'more', apps: 'apps', music: 'music' };
      window.App.go(map[kind] || 'home');
      return;
    }
    if (typeof window.switchSection === 'function') {
      const map = { myday: 'my-day-block', calendar: 'calendar-block', ai: 'chatgpt-block', focus: 'my-day-block', math: 'math-prep-block', errors: 'error-bank-block', finance: 'finance-goals-block', apps: 'apps-hub-block', music: 'home-block' };
      window.switchSection(map[kind] || 'home-block');
    }
  }

  function loadUserShortcuts() {
    try {
      const a = JSON.parse(localStorage.getItem(LS_SHORTCUTS) || '[]');
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }

  function openUserShortcut(id) {
    const s = loadUserShortcuts().find((x) => x.id === id);
    if (!s) return;
    const primary = (s.appUrl || '').trim();
    const web = (s.webUrl || '').trim();
    if (primary && !/^https?:\/\//i.test(primary)) {
      const t0 = Date.now();
      window.location.href = primary;
      if (web) setTimeout(() => { if (Date.now() - t0 < 1800 && !document.hidden) window.open(web, '_blank', 'noopener,noreferrer'); }, 900);
    } else {
      window.open(primary || web, '_blank', 'noopener,noreferrer');
    }
  }

  /* ---------------- Styles & DOM ---------------- */
  function injectStyles() {
    if (document.getElementById('mlPocketUniverseStyles')) return;
    const st = document.createElement('style');
    st.id = 'mlPocketUniverseStyles';
    st.textContent = `
      .pu-backdrop {
        position: fixed; inset: 0; z-index: 295000;
        background: #020510;
        display: flex; align-items: center; justify-content: center;
        opacity: 0; pointer-events: none;
        transition: opacity 220ms ease;
      }
      .pu-backdrop.open { opacity: 1; pointer-events: auto; }
      .pu-frame {
        position: relative; width: 100%; height: 100%;
        background: #030714; overflow: hidden;
        transform: scale(0.96); opacity: 0;
        transition: transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 200ms ease;
      }
      .pu-backdrop.open .pu-frame { transform: scale(1); opacity: 1; }
      @media (min-width: 640px) {
        .pu-backdrop { background: rgba(2, 5, 14, 0.86); padding: 18px; }
        .pu-frame {
          width: auto; height: min(92vh, 840px);
          aspect-ratio: 9 / 16; max-width: 96vw;
          border-radius: 30px;
          border: 1px solid rgba(148, 163, 184, 0.26);
          box-shadow: 0 32px 90px rgba(0, 0, 0, 0.78);
        }
      }

      /* Fullscreen 9:16 Intro Video Layer */
      .pu-video-layer {
        position: absolute; inset: 0; z-index: 40;
        background: #020510;
        opacity: 1; pointer-events: auto;
        transition: opacity 460ms ease;
      }
      .pu-video-layer.hidden { opacity: 0; pointer-events: none; }
      .pu-intro-video {
        width: 100%; height: 100%;
        object-fit: cover; object-position: center center;
        display: block;
      }
      .pu-skip-btn {
        position: absolute; right: 16px;
        bottom: calc(22px + env(safe-area-inset-bottom, 0px));
        z-index: 45; min-height: 42px; padding: 0 18px; border-radius: 999px;
        background: rgba(8, 14, 30, 0.64);
        border: 1px solid rgba(186, 230, 253, 0.36);
        color: #f8fafc; font-family: inherit; font-size: 0.84rem; font-weight: 700;
        backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
        cursor: pointer;
      }

      /* Stacked 3D Canvases */
      .pu-layer-canvas {
        position: absolute; inset: 0; width: 100%; height: 100%; display: block;
      }
      #puBgCanvas   { z-index: 5; pointer-events: none; }
      #puWebglCanvas { z-index: 10; pointer-events: none; }
      #puGameCanvas  { z-index: 15; touch-action: none; user-select: none; cursor: grab; }
      #puGameCanvas:active { cursor: grabbing; }

      /* Floating Glass UI */
      .pu-ui-layer {
        position: absolute; inset: 0; z-index: 25;
        display: flex; flex-direction: column; justify-content: space-between;
        padding: calc(12px + env(safe-area-inset-top, 0px)) 14px calc(14px + env(safe-area-inset-bottom, 0px));
        pointer-events: none;
        opacity: 0; transform: translateY(10px);
        transition: opacity 320ms ease, transform 320ms cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .pu-ui-layer.visible { opacity: 1; transform: translateY(0); }

      .pu-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; pointer-events: auto; }
      .pu-clock-pill {
        display: flex; flex-direction: column; padding: 7px 12px; border-radius: 14px;
        background: rgba(7, 13, 30, 0.56); border: 1px solid rgba(186, 230, 253, 0.2);
        backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); cursor: pointer;
      }
      .pu-clock-t { font-size: 1.06rem; font-weight: 900; color: #f8fafc; line-height: 1.05; font-variant-numeric: tabular-nums; }
      .pu-clock-s { font-size: 0.7rem; font-weight: 700; color: #93c5fd; margin-top: 2px; }

      .pu-top-btns { display: flex; align-items: center; gap: 6px; }
      .pu-ico-btn {
        width: 40px; height: 40px; border-radius: 12px;
        border: 1px solid rgba(186, 230, 253, 0.24);
        background: rgba(7, 13, 30, 0.58); color: #f8fafc; font-size: 0.96rem;
        cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
        backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
        transition: transform 160ms ease, background-color 160ms ease;
      }
      .pu-ico-btn:active { transform: scale(0.92); }
      .pu-ico-btn.active { background: rgba(59, 130, 246, 0.55); border-color: rgba(147, 197, 253, 0.65); }

      .pu-mid-hud {
        align-self: center; padding: 6px 14px; border-radius: 999px;
        background: rgba(7, 13, 30, 0.66); border: 1px solid rgba(147, 197, 253, 0.34);
        color: #f8fafc; font-size: 0.78rem; font-weight: 800;
        backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
        opacity: 0; transition: opacity 200ms ease;
      }
      .pu-mid-hud.show { opacity: 1; }

      .pu-dock-wrap {
        display: flex; flex-direction: column; gap: 8px; pointer-events: auto;
        transition: opacity 220ms ease, transform 220ms ease;
      }
      .pu-frame.clean-space .pu-dock-wrap { opacity: 0; transform: translateY(20px); pointer-events: none; }

      .pu-live-strip { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .pu-strip-pill {
        display: inline-flex; align-items: center; gap: 7px; padding: 7px 11px; border-radius: 14px;
        background: rgba(8, 15, 34, 0.64); border: 1px solid rgba(186, 230, 253, 0.2);
        color: #f8fafc; font-size: 0.76rem; font-weight: 800;
        backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
      }
      .pu-plus1-btn {
        border: none; border-radius: 8px; padding: 4px 10px;
        background: #3b82f6; color: #fff; font-family: inherit;
        font-size: 0.75rem; font-weight: 800; cursor: pointer;
      }
      .pu-plus1-btn:active { transform: scale(0.94); }

      .pu-panel {
        border-radius: 22px; padding: 11px;
        background: rgba(8, 15, 34, 0.66);
        border: 1px solid rgba(186, 230, 253, 0.18);
        backdrop-filter: blur(20px) saturate(1.3); -webkit-backdrop-filter: blur(20px) saturate(1.3);
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45);
      }
      .pu-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 9px; }
      .pu-tab {
        min-height: 36px; border-radius: 11px; border: 1px solid transparent;
        background: rgba(255, 255, 255, 0.06); color: #94a3b8;
        font-family: inherit; font-size: 0.78rem; font-weight: 800; cursor: pointer;
      }
      .pu-tab.active {
        background: rgba(59, 130, 246, 0.3); border-color: rgba(147, 197, 253, 0.38); color: #f8fafc;
      }
      .pu-app-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; }
      .pu-app-tile {
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
        min-height: 58px; padding: 6px 4px; border-radius: 14px;
        border: 1px solid rgba(255, 255, 255, 0.1); background: rgba(255, 255, 255, 0.06);
        color: #f1f5f9; font-family: inherit; font-size: 0.7rem; font-weight: 700;
        cursor: pointer; text-align: center; transition: transform 160ms ease;
      }
      .pu-app-tile:active { transform: scale(0.94); background: rgba(59, 130, 246, 0.28); }
      .pu-app-ico { font-size: 1.22rem; line-height: 1; }

      .pu-cosmos-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
      .pu-cosmos-btn {
        display: flex; align-items: center; gap: 8px; min-height: 46px; padding: 8px 10px; border-radius: 14px;
        border: 1px solid rgba(255, 255, 255, 0.12); background: rgba(255, 255, 255, 0.07);
        color: #f8fafc; font-family: inherit; font-size: 0.78rem; font-weight: 700; cursor: pointer; text-align: left;
      }
      .pu-cosmos-btn:active { transform: scale(0.96); }
      .pu-cosmos-btn.is-active { background: rgba(59, 130, 246, 0.4); border-color: rgba(147, 197, 253, 0.55); }

      @media (prefers-reduced-motion: reduce) {
        .pu-backdrop, .pu-frame, .pu-video-layer, .pu-ui-layer, .pu-dock-wrap { transition: none !important; }
      }
    `;
    document.head.appendChild(st);
  }

  function ensureDom() {
    injectStyles();
    if (document.getElementById('puBackdrop')) return;
    const bd = document.createElement('div');
    bd.id = 'puBackdrop';
    bd.className = 'pu-backdrop';
    bd.setAttribute('role', 'dialog');
    bd.setAttribute('aria-modal', 'true');
    bd.setAttribute('aria-label', 'Космический портал My Life');
    bd.onclick = (e) => { if (e.target === bd) close(); };

    bd.innerHTML = `
      <div class="pu-frame" id="puFrame" onclick="event.stopPropagation()">
        <div class="pu-video-layer" id="puVideoLayer">
          <video id="puIntroVideo" class="pu-intro-video" muted playsinline webkit-playsinline preload="none"></video>
          <button type="button" class="pu-skip-btn" onclick="PocketUniverse.skipVideo()">Пропустить ›</button>
        </div>

        <canvas id="puBgCanvas" class="pu-layer-canvas"></canvas>
        <canvas id="puWebglCanvas" class="pu-layer-canvas"></canvas>
        <canvas id="puGameCanvas" class="pu-layer-canvas"></canvas>

        <div class="pu-ui-layer" id="puUiLayer">
          <div class="pu-top">
            <div class="pu-clock-pill" onclick="PocketUniverse.cycleLighting()" title="Нажмите для смены освещения Земли">
              <span class="pu-clock-t" id="puClockTime">00:00</span>
              <span class="pu-clock-s" id="puClockSub">Земля • Рассвет</span>
            </div>
            <div class="pu-top-btns">
              <button type="button" id="puCleanBtn" class="pu-ico-btn" onclick="PocketUniverse.toggleCleanSpace()" title="Чистый космос">👁️</button>
              <button type="button" class="pu-ico-btn" onclick="PocketUniverse.replayIntro()" title="Повтор 9:16 портала">🎬</button>
              <button type="button" id="puSoundBtn" class="pu-ico-btn" onclick="PocketUniverse.toggleSound()" title="Звук">🔊</button>
              <button type="button" class="pu-ico-btn" onclick="PocketUniverse.close()" aria-label="Закрыть">✕</button>
            </div>
          </div>

          <div class="pu-mid-hud" id="puMidHud"></div>

          <div class="pu-dock-wrap" id="puDockWrap">
            <div class="pu-live-strip">
              <div class="pu-strip-pill">
                <span>📘</span>
                <span id="puMathStatLbl">Есеп: 0 / 45</span>
                <button type="button" class="pu-plus1-btn" onclick="PocketUniverse.quickAddMath()">+1</button>
              </div>
              <button type="button" class="pu-strip-pill" style="cursor:pointer;" onclick="PocketUniverse.toggleMusic()">
                <span id="puMusicIco">🎵</span>
                <span id="puMusicLbl">Музыка</span>
              </button>
            </div>

            <div class="pu-panel">
              <div class="pu-tabs">
                <button type="button" class="pu-tab active" id="puTabApps" onclick="PocketUniverse.setDockTab('apps')">Приложения</button>
                <button type="button" class="pu-tab" id="puTabCosmos" onclick="PocketUniverse.setDockTab('cosmos')">Космос</button>
              </div>
              <div id="puDockBody"></div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(bd);

    bgCanvas = document.getElementById('puBgCanvas');
    bgCtx = bgCanvas.getContext('2d');
    glCanvas = document.getElementById('puWebglCanvas');
    gameCanvas = document.getElementById('puGameCanvas');
    gameCtx = gameCanvas.getContext('2d');

    initWebGL();
    bindPointerEvents();
    bindVideoEvents(document.getElementById('puIntroVideo'));
  }

  function bindVideoEvents(vid) {
    if (!vid || vid.__puBound) return;
    vid.__puBound = true;
    vid.addEventListener('timeupdate', () => {
      if (phase === 'video' && vid.duration > 1 && (vid.duration - vid.currentTime) <= 0.30) {
        enterEarthPhase();
      }
    });
    vid.addEventListener('ended', () => { if (phase === 'video') enterEarthPhase(); });
    vid.addEventListener('error', () => { if (phase === 'video') enterEarthPhase(); });
  }

  function resizeCanvases() {
    const frame = document.getElementById('puFrame');
    if (!frame || !bgCanvas || !glCanvas || !gameCanvas) return;
    const rect = frame.getBoundingClientRect();
    width = Math.max(280, Math.round(rect.width || window.innerWidth));
    height = Math.max(480, Math.round(rect.height || window.innerHeight));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const pw = Math.round(width * dpr);
    const ph = Math.round(height * dpr);
    [bgCanvas, glCanvas, gameCanvas].forEach((c) => {
      c.width = pw; c.height = ph;
    });
    if (gl) gl.viewport(0, 0, pw, ph);
  }

  function getEarthCenterY() {
    if (cleanSpace || subMode === 'game' || subMode === 'breath') return height * 0.45;
    return height * 0.36;
  }

  function getEarthRadius() {
    const base = Math.min(width * 0.36, height * 0.205);
    return (cleanSpace || subMode === 'breath') ? base * 1.18 : base;
  }

  function getCanvasPos(ev) {
    const rect = gameCanvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * width,
      y: ((ev.clientY - rect.top) / rect.height) * height
    };
  }

  function bindPointerEvents() {
    if (!gameCanvas || gameCanvas.__puBound) return;
    gameCanvas.__puBound = true;

    gameCanvas.addEventListener('pointerdown', (ev) => {
      gameCanvas.setPointerCapture?.(ev.pointerId);
      const p = getCanvasPos(ev);
      dragging = true;
      pointerMoved = false;
      targetRotY = null; targetRotX = null;
      pointerStartX = lastPointerX = p.x;
      pointerStartY = lastPointerY = p.y;
      if (subMode === 'game') {
        if (game.over) startGame();
        else updateGameTarget(p.x, p.y);
      }
    });

    gameCanvas.addEventListener('pointermove', (ev) => {
      if (!dragging) return;
      const p = getCanvasPos(ev);
      const dx = p.x - lastPointerX;
      const dy = p.y - lastPointerY;
      lastPointerX = p.x; lastPointerY = p.y;
      if (Math.hypot(p.x - pointerStartX, p.y - pointerStartY) > 6) pointerMoved = true;

      if (subMode === 'game') {
        updateGameTarget(p.x, p.y);
      } else {
        rotY -= dx * 0.011;
        rotX = Math.max(-1.05, Math.min(1.05, rotX - dy * 0.009));
        velY = -dx * 0.0042;
        velX = -dy * 0.0032;
      }
    });

    const endDrag = (ev) => {
      if (!dragging) return;
      dragging = false;
      if (subMode !== 'game' && !pointerMoved) {
        const p = getCanvasPos(ev);
        handleSpaceTap(p.x, p.y);
      }
    };
    gameCanvas.addEventListener('pointerup', endDrag);
    gameCanvas.addEventListener('pointercancel', () => { dragging = false; });
  }

  function handleSpaceTap(px, py) {
    const cx = width * 0.5, cy = getEarthCenterY(), r = getEarthRadius();
    if (Math.hypot(px - cx, py - cy) < r * 1.05) {
      velY -= 0.036;
      pulses.push({ x: cx, y: cy, r: r * 0.92, maxR: r * 1.5, alpha: 0.72, color: LIGHTING_MODES[lightIdx].rimCss });
      playChime(392, 0.2);
      return;
    }

    let best = null, bestD = 38;
    for (const s of stars) {
      const sx = s.nx * width, sy = s.ny * height;
      const d = Math.hypot(sx - px, sy - py);
      if (d < bestD) { bestD = d; best = { s, sx, sy }; }
    }
    if (best) {
      best.s.lit = true;
      if (!litStarIds.includes(best.s.id)) {
        litStarIds.push(best.s.id);
        if (litStarIds.length > 7) {
          const old = stars.find((x) => x.id === litStarIds.shift());
          if (old) old.lit = false;
        }
      }
      pulses.push({ x: best.sx, y: best.sy, r: 3, maxR: 32, alpha: 0.9, color: `hsla(${best.s.hue}, 90%, 75%, 0.9)` });
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
      playChime(notes[litStarIds.length % notes.length], 0.18);
    } else {
      spawnMeteor(px, py);
      playChime(659.25, 0.14);
    }
  }

  function spawnMeteor(startX, startY) {
    const x = startX != null ? startX : Math.random() * width;
    const y = startY != null ? startY : Math.random() * height * 0.44;
    const dir = x < width * 0.5 ? 1 : -1;
    meteors.push({ x, y, vx: dir * (5 + Math.random() * 4), vy: 1.5 + Math.random() * 2.5, life: 1 });
  }

  function focusKazakhstan() {
    // Petropavl / Kazakhstan: lat ~54.8°N (0.95 rad), lon ~69.1°E (1.21 rad)
    subMode = 'hub';
    targetRotY = 1.18;
    targetRotX = -0.62;
    velY = 0; velX = 0;
    kzBeaconAlpha = 1;
    pulses.push({ x: width * 0.5, y: getEarthCenterY(), r: 10, maxR: getEarthRadius() * 1.4, alpha: 0.9, color: 'rgba(56, 189, 248, 0.95)' });
    playChime(587.33, 0.24);
    renderDockBody();
    updateHud('🇰🇿 Казахстан • Петропавловск');
  }

  /* ---------------- Mini-Game: «Проведи спутник через кольцо» ---------------- */
  function startGame() {
    subMode = 'game';
    cleanSpace = false;
    game.over = false; game.score = 0; game.streak = 0; game.lives = 3;
    game.satX = 0; game.satY = -0.1; game.targetX = 0; game.targetY = -0.1;
    game.trail = []; game.rings = []; game.spawnTimer = 0.25;
    game.bannerText = 'Веди спутник через кольца!';
    game.bannerAlpha = 1;
    renderDockBody();
    updateHud();
  }

  function updateGameTarget(px, py) {
    game.targetX = Math.max(-0.82, Math.min(0.82, (px / width) * 2 - 1));
    game.targetY = Math.max(-0.72, Math.min(0.32, (py / height) * 2 - 1));
  }

  function updateGame(dt) {
    const f = Math.min(1, dt * 13);
    game.satX += (game.targetX - game.satX) * f;
    game.satY += (game.targetY - game.satY) * f;
    if (game.bannerAlpha > 0) game.bannerAlpha = Math.max(0, game.bannerAlpha - dt * 0.5);

    const satPx = width * (0.5 + game.satX * 0.44);
    const satPy = height * (0.44 + game.satY * 0.36);
    game.trail.push({ x: satPx, y: satPy, life: 1 });
    if (game.trail.length > 18) game.trail.shift();
    game.trail.forEach((t) => { t.life -= dt * 2.8; });

    if (game.over) return;
    game.spawnTimer -= dt;
    if (game.spawnTimer <= 0) {
      game.rings.push({ x: (Math.random() - 0.5) * 1.06, y: -0.45 + Math.random() * 0.62, z: 3.6, radius: 0.23, passed: false, missed: false });
      game.spawnTimer = Math.max(0.85, 1.5 - Math.min(0.5, game.score * 0.025));
    }

    const speed = 1.45 + Math.min(1.3, game.score * 0.05);
    for (const r of game.rings) {
      const prevZ = r.z;
      r.z -= dt * speed;
      if (!r.passed && !r.missed && prevZ >= 1.0 && r.z < 1.0) {
        if (Math.hypot(game.satX - r.x, game.satY - r.y) <= r.radius + 0.1) {
          r.passed = true; game.score++; game.streak++;
          if (game.score > game.best) { game.best = game.score; try { localStorage.setItem(LS_BEST, String(game.best)); } catch (e) {} }
          pulses.push({ x: satPx, y: satPy, r: 8, maxR: 50, alpha: 0.9, color: 'rgba(52,211,153,0.9)' });
          playChime(523 + Math.min(480, game.streak * 45), 0.15);
          updateHud();
        } else {
          r.missed = true; game.streak = 0; game.lives--;
          playChime(190, 0.24);
          if (game.lives <= 0) { game.over = true; game.bannerText = `Финиш! Счёт: ${game.score} • Нажми ещё`; game.bannerAlpha = 1; }
          updateHud();
        }
      }
    }
    game.rings = game.rings.filter((r) => r.z > 0.22);
  }

  /* ---------------- Main 60 FPS Render Loop ---------------- */
  function drawBackground(ts) {
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bgCtx.clearRect(0, 0, width, height);

    if (nebulaBgCanvas) {
      const sc = Math.max(width / nebulaBgCanvas.width, height / nebulaBgCanvas.height) * 1.08;
      const dw = nebulaBgCanvas.width * sc, dh = nebulaBgCanvas.height * sc;
      const dx = reducedMotion() ? 0 : Math.sin(ts * 0.00025) * 10;
      const dy = reducedMotion() ? 0 : Math.cos(ts * 0.0002) * 8;
      bgCtx.drawImage(nebulaBgCanvas, (width - dw) / 2 + dx, (height - dh) / 2 + dy, dw, dh);
    } else {
      const g = bgCtx.createRadialGradient(width * 0.5, height * 0.4, 20, width * 0.5, height * 0.5, height * 0.72);
      g.addColorStop(0, '#0e1b3a'); g.addColorStop(1, '#020510');
      bgCtx.fillStyle = g; bgCtx.fillRect(0, 0, width, height);
    }

    // Constellations
    if (litStarIds.length >= 2 && subMode !== 'game') {
      bgCtx.save();
      bgCtx.strokeStyle = 'rgba(125, 211, 252, 0.46)';
      bgCtx.lineWidth = 1.25;
      bgCtx.beginPath();
      litStarIds.forEach((id, i) => {
        const st = stars.find((x) => x.id === id);
        if (!st) return;
        const sx = st.nx * width, sy = st.ny * height;
        if (i === 0) bgCtx.moveTo(sx, sy); else bgCtx.lineTo(sx, sy);
      });
      bgCtx.stroke();
      bgCtx.restore();
    }

    // Twinkling stars
    for (const s of stars) {
      const tw = reducedMotion() ? 0.85 : (0.42 + 0.58 * Math.sin(ts * 0.0022 + s.phase));
      bgCtx.fillStyle = s.lit
        ? `hsla(${s.hue}, 95%, 82%, 0.98)`
        : `hsla(${s.hue}, 70%, 92%, ${(0.28 + 0.62 * tw).toFixed(2)})`;
      bgCtx.beginPath();
      bgCtx.arc(s.nx * width, s.ny * height, s.lit ? s.size * 1.85 : s.size, 0, Math.PI * 2);
      bgCtx.fill();
    }

    // Meteors
    for (const m of meteors) {
      bgCtx.save();
      const grad = bgCtx.createLinearGradient(m.x, m.y, m.x - m.vx * 8, m.y - m.vy * 8);
      grad.addColorStop(0, `rgba(224, 242, 254, ${Math.max(0, m.life)})`);
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      bgCtx.strokeStyle = grad; bgCtx.lineWidth = 2.2;
      bgCtx.beginPath(); bgCtx.moveTo(m.x, m.y); bgCtx.lineTo(m.x - m.vx * 8, m.y - m.vy * 8); bgCtx.stroke();
      bgCtx.restore();
    }

    // Back orbit ring behind 3D Earth
    const cx = width * 0.5, cy = getEarthCenterY(), r = getEarthRadius();
    if (subMode === 'hub') {
      bgCtx.save();
      bgCtx.translate(cx, cy);
      bgCtx.rotate(-0.22);
      bgCtx.scale(1, 0.30);
      bgCtx.strokeStyle = 'rgba(147, 197, 253, 0.18)';
      bgCtx.lineWidth = 1.5;
      bgCtx.beginPath();
      bgCtx.arc(0, 0, r * 1.48, Math.PI, Math.PI * 2);
      bgCtx.stroke();
      bgCtx.restore();
    }

    // Breathing halo behind Earth
    if (subMode === 'breath') {
      const cycle = breathElapsed % 12;
      const k = cycle < 4 ? cycle / 4 : (cycle < 8 ? 1 : 1 - (cycle - 8) / 4);
      const haloR = r * (1.14 + k * 0.44);
      const bGrad = bgCtx.createRadialGradient(cx, cy, r * 0.96, cx, cy, haloR);
      bGrad.addColorStop(0, 'rgba(45, 212, 191, 0.38)');
      bGrad.addColorStop(1, 'rgba(45, 212, 191, 0)');
      bgCtx.fillStyle = bGrad;
      bgCtx.beginPath(); bgCtx.arc(cx, cy, haloR, 0, Math.PI * 2); bgCtx.fill();
      bgCtx.strokeStyle = 'rgba(94, 234, 212, 0.6)';
      bgCtx.lineWidth = 2;
      bgCtx.beginPath(); bgCtx.arc(cx, cy, haloR, 0, Math.PI * 2); bgCtx.stroke();
    }
  }

  function drawWebGLEarth(ts) {
    if (!gl || !glProg) return;
    const cx = width * 0.5 * dpr;
    const cy = getEarthCenterY() * dpr;
    const r = getEarthRadius() * dpr;

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(glProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, glTex);

    gl.uniform1i(glLoc.uEarthTex, 0);
    gl.uniform2f(glLoc.uRes, width * dpr, height * dpr);
    gl.uniform2f(glLoc.uCenter, cx, cy);
    gl.uniform1f(glLoc.uRadius, r);
    gl.uniform1f(glLoc.uRotY, rotY);
    gl.uniform1f(glLoc.uRotX, rotX);
    gl.uniform1f(glLoc.uTime, ts * 0.001);
    gl.uniform1f(glLoc.uMode, LIGHTING_MODES[lightIdx].modeNum);
    gl.uniform1f(glLoc.uTexReady, texReady ? 1.0 : 0.0);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  function drawForegroundOverlay() {
    gameCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gameCtx.clearRect(0, 0, width, height);

    const cx = width * 0.5, cy = getEarthCenterY(), r = getEarthRadius();

    // Front half of orbital ring + tiny satellite
    if (subMode === 'hub') {
      gameCtx.save();
      gameCtx.translate(cx, cy);
      gameCtx.rotate(-0.22);
      gameCtx.scale(1, 0.30);
      gameCtx.strokeStyle = 'rgba(147, 197, 253, 0.25)';
      gameCtx.lineWidth = 1.5;
      gameCtx.beginPath();
      gameCtx.arc(0, 0, r * 1.48, 0, Math.PI);
      gameCtx.stroke();
      gameCtx.restore();

      const ox = Math.cos(satOrbitAngle) * r * 1.48;
      const oy = Math.sin(satOrbitAngle) * r * 1.48 * 0.30;
      const sx = cx + ox * Math.cos(-0.22) - oy * Math.sin(-0.22);
      const sy = cy + ox * Math.sin(-0.22) + oy * Math.cos(-0.22);
      if (Math.sin(satOrbitAngle) > -0.15) {
        gameCtx.fillStyle = '#e0f2fe';
        gameCtx.beginPath(); gameCtx.arc(sx, sy, 3.2, 0, Math.PI * 2); gameCtx.fill();
        gameCtx.fillStyle = 'rgba(56, 189, 248, 0.45)';
        gameCtx.beginPath(); gameCtx.arc(sx, sy, 7.5, 0, Math.PI * 2); gameCtx.fill();
      }
    }

    // Kazakhstan beacon pulse on Earth center when highlighted
    if (kzBeaconAlpha > 0.02) {
      gameCtx.save();
      gameCtx.strokeStyle = `rgba(56, 189, 248, ${kzBeaconAlpha.toFixed(2)})`;
      gameCtx.fillStyle = `rgba(56, 189, 248, ${(kzBeaconAlpha * 0.85).toFixed(2)})`;
      gameCtx.lineWidth = 2;
      gameCtx.beginPath(); gameCtx.arc(cx, cy - r * 0.12, 4, 0, Math.PI * 2); gameCtx.fill();
      gameCtx.beginPath(); gameCtx.arc(cx, cy - r * 0.12, 12 + (1 - kzBeaconAlpha) * 18, 0, Math.PI * 2); gameCtx.stroke();
      gameCtx.restore();
    }

    // Mini-game elements
    if (subMode === 'game') {
      const sorted = [...game.rings].sort((a, b) => b.z - a.z);
      for (const ring of sorted) {
        const sc = 1 / Math.max(0.25, ring.z);
        const sx = width * (0.5 + ring.x * 0.44 * sc);
        const sy = height * (0.44 + ring.y * 0.36 * sc);
        const rad = Math.min(width, height) * ring.radius * sc;
        const al = Math.min(1, Math.max(0.16, (3.8 - ring.z) / 2.2));
        gameCtx.save();
        gameCtx.strokeStyle = ring.passed ? `rgba(52,211,153,${al})` : (ring.missed ? `rgba(248,113,113,${al * 0.7})` : `rgba(56,189,248,${al})`);
        gameCtx.lineWidth = Math.max(2, 5 * sc);
        gameCtx.beginPath(); gameCtx.arc(sx, sy, rad, 0, Math.PI * 2); gameCtx.stroke();
        gameCtx.restore();
      }
      for (let i = 1; i < game.trail.length; i++) {
        const a = game.trail[i - 1], b = game.trail[i];
        if (b.life <= 0) continue;
        gameCtx.strokeStyle = `rgba(96,165,250,${(Math.max(0, b.life) * 0.6).toFixed(2)})`;
        gameCtx.lineWidth = Math.max(1, i * 0.35);
        gameCtx.beginPath(); gameCtx.moveTo(a.x, a.y); gameCtx.lineTo(b.x, b.y); gameCtx.stroke();
      }
      const satPx = width * (0.5 + game.satX * 0.44);
      const satPy = height * (0.44 + game.satY * 0.36);
      gameCtx.save();
      gameCtx.translate(satPx, satPy);
      gameCtx.fillStyle = '#38bdf8';
      gameCtx.fillRect(-15, -3.5, 9, 7); gameCtx.fillRect(6, -3.5, 9, 7);
      gameCtx.fillStyle = '#ffffff';
      gameCtx.beginPath(); gameCtx.arc(0, 0, 6, 0, Math.PI * 2); gameCtx.fill();
      gameCtx.fillStyle = '#3b82f6';
      gameCtx.beginPath(); gameCtx.arc(0, 0, 2.8, 0, Math.PI * 2); gameCtx.fill();
      gameCtx.restore();

      if (game.bannerAlpha > 0.02 || game.over) {
        gameCtx.save();
        gameCtx.fillStyle = 'rgba(7, 13, 31, 0.78)';
        const bw = Math.min(width - 32, 300), bh = 40;
        const bx = (width - bw) / 2, by = height * 0.56;
        gameCtx.beginPath();
        gameCtx.roundRect ? gameCtx.roundRect(bx, by, bw, bh, 12) : gameCtx.rect(bx, by, bw, bh);
        gameCtx.fill();
        gameCtx.fillStyle = '#f8fafc';
        gameCtx.font = '700 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        gameCtx.textAlign = 'center'; gameCtx.textBaseline = 'middle';
        gameCtx.fillText(game.bannerText, width / 2, by + bh / 2);
        gameCtx.restore();
      }
    }

    // Tap pulses
    for (const p of pulses) {
      gameCtx.save();
      gameCtx.strokeStyle = p.color;
      gameCtx.globalAlpha = Math.max(0, p.alpha);
      gameCtx.lineWidth = 2;
      gameCtx.beginPath(); gameCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2); gameCtx.stroke();
      gameCtx.restore();
    }
  }

  function frame(ts) {
    if (!isOpen) return;
    const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
    lastTs = ts;

    // Smooth camera pan to target (e.g. Kazakhstan) or gentle spin
    if (targetRotY !== null && targetRotX !== null) {
      rotY += (targetRotY - rotY) * Math.min(1, dt * 6);
      rotX += (targetRotX - rotX) * Math.min(1, dt * 6);
      if (Math.abs(targetRotY - rotY) < 0.01 && Math.abs(targetRotX - rotX) < 0.01) {
        targetRotY = null; targetRotX = null;
      }
    } else if (!dragging && !reducedMotion()) {
      rotY += velY;
      velY = velY * 0.965 + 0.0024 * 0.035;
      rotX = Math.max(-1.05, Math.min(1.05, rotX + velX));
      velX *= 0.92;
      satOrbitAngle += dt * 0.42;
    }

    if (kzBeaconAlpha > 0) kzBeaconAlpha = Math.max(0, kzBeaconAlpha - dt * 0.25);
    if (subMode === 'breath') { breathElapsed += dt; updateHud(); }
    else if (subMode === 'game') updateGame(dt);

    for (const p of pulses) { p.r += (p.maxR - p.r) * Math.min(1, dt * 7.5); p.alpha -= dt * 1.6; }
    pulses = pulses.filter((p) => p.alpha > 0.02);

    for (const m of meteors) { m.x += m.vx; m.y += m.vy; m.life -= dt * 1.45; }
    meteors = meteors.filter((m) => m.life > 0);

    drawBackground(ts);
    drawWebGLEarth(ts);
    drawForegroundOverlay();

    rafId = requestAnimationFrame(frame);
  }

  /* ---------------- UI Updates ---------------- */
  function updateClock() {
    const now = new Date();
    const hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const t = document.getElementById('puClockTime');
    const s = document.getElementById('puClockSub');
    if (t) t.textContent = hm;
    if (s) s.textContent = `Земля • ${LIGHTING_MODES[lightIdx].label}`;
  }

  let customHudTimer = null;
  function updateHud(tempMsg) {
    const hud = document.getElementById('puMidHud');
    if (!hud) return;
    if (tempMsg) {
      hud.textContent = tempMsg;
      hud.classList.add('show');
      clearTimeout(customHudTimer);
      customHudTimer = setTimeout(() => { if (subMode === 'hub') hud.classList.remove('show'); }, 2600);
      return;
    }
    if (subMode === 'game') {
      hud.textContent = `🛰️ Счёт: ${game.score}  •  ${'❤️'.repeat(Math.max(0, game.lives))}  •  Рекорд: ${game.best}`;
      hud.classList.add('show');
    } else if (subMode === 'breath') {
      const c = breathElapsed % 12;
      const step = c < 4 ? `Вдох… ${Math.ceil(4 - c)}` : (c < 8 ? `Пауза… ${Math.ceil(8 - c)}` : `Выдох… ${Math.ceil(12 - c)}`);
      hud.textContent = `🌬️ Дыхание: ${step}`;
      hud.classList.add('show');
    } else {
      hud.classList.remove('show');
    }
  }

  function refreshDockStats() {
    const m = getTodayMathSummary();
    const mLbl = document.getElementById('puMathStatLbl');
    if (mLbl) mLbl.textContent = `Есеп: ${m.done} / ${m.goal}`;

    const audio = document.getElementById('musicPlayerAudio') || document.getElementById('desktopMusicAudio');
    const playing = Boolean(audio && !audio.paused);
    const mIco = document.getElementById('puMusicIco');
    const mTxt = document.getElementById('puMusicLbl');
    if (mIco) mIco.textContent = playing ? '⏸' : '▶';
    if (mTxt) mTxt.textContent = playing ? 'Пауза' : 'Музыка';
  }

  function renderDockBody() {
    const body = document.getElementById('puDockBody');
    if (!body) return;
    document.getElementById('puTabApps')?.classList.toggle('active', dockTab === 'apps');
    document.getElementById('puTabCosmos')?.classList.toggle('active', dockTab === 'cosmos');
    const sBtn = document.getElementById('puSoundBtn');
    if (sBtn) sBtn.textContent = soundOn ? '🔊' : '🔇';
    document.getElementById('puCleanBtn')?.classList.toggle('active', cleanSpace);
    document.getElementById('puFrame')?.classList.toggle('clean-space', cleanSpace);

    if (dockTab === 'apps') {
      const custom = loadUserShortcuts().slice(0, 4);
      body.innerHTML = `
        <div class="pu-app-grid">
          <button type="button" class="pu-app-tile" onclick="PocketUniverse.openApp('myday')"><span class="pu-app-ico">☀️</span><span>Мой день</span></button>
          <button type="button" class="pu-app-tile" onclick="PocketUniverse.openApp('calendar')"><span class="pu-app-ico">📅</span><span>Календарь</span></button>
          <button type="button" class="pu-app-tile" onclick="PocketUniverse.openApp('ai')"><span class="pu-app-ico">✦</span><span>ИИ</span></button>
          <button type="button" class="pu-app-tile" onclick="PocketUniverse.openApp('focus')"><span class="pu-app-ico">⏱️</span><span>Фокус</span></button>
          <button type="button" class="pu-app-tile" onclick="PocketUniverse.openApp('math')"><span class="pu-app-ico">📘</span><span>4200+</span></button>
          <button type="button" class="pu-app-tile" onclick="PocketUniverse.openApp('errors')"><span class="pu-app-ico">📕</span><span>Ошибки</span></button>
          <button type="button" class="pu-app-tile" onclick="PocketUniverse.openApp('finance')"><span class="pu-app-ico">💰</span><span>Копилка</span></button>
          <button type="button" class="pu-app-tile" onclick="PocketUniverse.openApp('apps')"><span class="pu-app-ico">🔗</span><span>Ярлыки</span></button>
          ${custom.map((s) => `
            <button type="button" class="pu-app-tile" onclick="PocketUniverse.openShortcut('${esc(s.id)}')"><span class="pu-app-ico">${esc(s.icon || '🔗')}</span><span>${esc(s.name)}</span></button>
          `).join('')}
        </div>
      `;
    } else {
      body.innerHTML = `
        <div class="pu-cosmos-grid">
          <button type="button" class="pu-cosmos-btn ${subMode === 'game' ? 'is-active' : ''}" onclick="PocketUniverse.toggleGame()">
            <span>🛰️</span><span>${subMode === 'game' ? 'Выйти из игры' : 'Игра «Кольца»'}</span>
          </button>
          <button type="button" class="pu-cosmos-btn ${subMode === 'breath' ? 'is-active' : ''}" onclick="PocketUniverse.toggleBreath()">
            <span>🌬️</span><span>${subMode === 'breath' ? 'Стоп дыхание' : 'Дыхание 4-4-4'}</span>
          </button>
          <button type="button" class="pu-cosmos-btn" onclick="PocketUniverse.focusKz()">
            <span>🇰🇿</span><span>Казахстан</span>
          </button>
          <button type="button" class="pu-cosmos-btn" onclick="PocketUniverse.cycleLighting()">
            <span>🌓</span><span>${esc(LIGHTING_MODES[lightIdx].label)}</span>
          </button>
        </div>
      `;
    }
    refreshDockStats();
    updateClock();
  }

  /* ---------------- Lifecycle (Supports Pre-Started Synchronous iOS Video!) ---------------- */
  function startRenderLoop() {
    resizeCanvases();
    cancelAnimationFrame(rafId);
    lastTs = 0;
    rafId = requestAnimationFrame(frame);
  }

  function enterEarthPhase() {
    if (!isOpen) return;
    phase = 'earth';
    const vLayer = document.getElementById('puVideoLayer');
    const vid = document.getElementById('puIntroVideo');
    const preLayer = document.getElementById('prePortalOverlay');
    const preVid = document.getElementById('prePortalVideo');
    const ui = document.getElementById('puUiLayer');

    if (vLayer) vLayer.classList.add('hidden');
    if (preLayer) preLayer.classList.remove('open');
    if (vid) setTimeout(() => { try { vid.pause(); } catch (e) {} }, 460);
    if (preVid) setTimeout(() => { try { preVid.pause(); } catch (e) {} }, 460);
    if (ui) ui.classList.add('visible');
    renderDockBody();
    updateHud();
    if (!rafId) startRenderLoop();
  }

  function playIntroVideo() {
    const vLayer = document.getElementById('puVideoLayer');
    const vid = document.getElementById('puIntroVideo');
    const ui = document.getElementById('puUiLayer');
    if (!vid || !vLayer || reducedMotion()) {
      enterEarthPhase();
      return;
    }
    phase = 'video';
    if (ui) ui.classList.remove('visible');
    vLayer.classList.remove('hidden');
    if (!vid.getAttribute('src')) {
      vid.src = './portal_intro.mp4';
    }
    try { vid.currentTime = 0; } catch (e) {}
    const p = vid.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => enterEarthPhase());
    }
  }

  function setPortalOrbActive(active) {
    document.querySelectorAll('#saasBottomNav .bnav-plus, #centerOrbBtn').forEach((b) => {
      b.classList.toggle('is-open', Boolean(active));
      b.classList.toggle('open', Boolean(active));
      b.setAttribute('aria-expanded', active ? 'true' : 'false');
    });
  }

  function open(opts) {
    ensureDom();
    loadAssetsLazy();
    if (!stars.length) initParticles();

    // Reset globe to Americas so match-cut from final video frame is seamless
    rotY = -1.62;
    rotX = 0.24;
    velY = 0.0024;
    velX = 0;
    targetRotY = null; targetRotX = null;

    isOpen = true;
    subMode = 'hub';
    cleanSpace = false;
    document.getElementById('puBackdrop')?.classList.add('open');
    setPortalOrbActive(true);
    startRenderLoop();

    // If phone PWA already synchronously started #prePortalVideo inside tap gesture,
    // wait for THAT video to finish instead of restarting!
    const preVid = opts && opts.preVideo;
    if (preVid && !preVid.paused && !preVid.ended) {
      phase = 'video';
      document.getElementById('puVideoLayer')?.classList.add('hidden');
      document.getElementById('puUiLayer')?.classList.remove('visible');
      const onTick = () => {
        if (phase === 'video' && preVid.duration > 1 && (preVid.duration - preVid.currentTime) <= 0.30) {
          preVid.removeEventListener('timeupdate', onTick);
          enterEarthPhase();
        }
      };
      const onEnd = () => {
        preVid.removeEventListener('timeupdate', onTick);
        if (phase === 'video') enterEarthPhase();
      };
      preVid.addEventListener('timeupdate', onTick);
      preVid.addEventListener('ended', onEnd, { once: true });
      preVid.addEventListener('error', onEnd, { once: true });
    } else if (opts && opts.skipVideo) {
      enterEarthPhase();
    } else {
      playIntroVideo();
    }

    clearInterval(clockTimer);
    clockTimer = setInterval(updateClock, 15000);
  }

  function close() {
    isOpen = false;
    phase = 'idle';
    subMode = 'hub';
    cancelAnimationFrame(rafId);
    rafId = 0;
    clearInterval(clockTimer);
    [document.getElementById('puIntroVideo'), document.getElementById('prePortalVideo')].forEach((v) => {
      if (v) { try { v.pause(); } catch (e) {} }
    });
    document.getElementById('prePortalOverlay')?.classList.remove('open');
    document.getElementById('puBackdrop')?.classList.remove('open');
    setPortalOrbActive(false);
  }

  window.addEventListener('resize', () => { if (isOpen) resizeCanvases(); });

  window.PocketUniverse = {
    open,
    close,
    toggle: () => (isOpen ? close() : open()),
    skipVideo: enterEarthPhase,
    replayIntro: () => { if (isOpen) { subMode = 'hub'; cleanSpace = false; playIntroVideo(); } },
    setDockTab: (t) => { dockTab = t; renderDockBody(); },
    toggleCleanSpace: () => { cleanSpace = !cleanSpace; renderDockBody(); },
    toggleSound: () => { soundOn = !soundOn; renderDockBody(); },
    toggleGame: () => { if (subMode === 'game') { subMode = 'hub'; renderDockBody(); updateHud(); } else startGame(); },
    toggleBreath: () => { subMode = (subMode === 'breath') ? 'hub' : 'breath'; breathElapsed = 0; renderDockBody(); updateHud(); },
    focusKz: focusKazakhstan,
    cycleLighting: () => { lightIdx = (lightIdx + 1) % LIGHTING_MODES.length; updateClock(); renderDockBody(); playChime(523.25, 0.16); },
    meteorShower: () => { for (let i = 0; i < 8; i++) setTimeout(() => { if (isOpen) spawnMeteor(); }, i * 160); playChime(783.99, 0.25); },
    quickAddMath: quickAddMathOne,
    toggleMusic: togglePortalMusic,
    openApp: openSectionFromPortal,
    openShortcut: openUserShortcut
  };
})();
