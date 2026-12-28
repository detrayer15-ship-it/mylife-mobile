/* ============================================================================
 * 🪐 MY LIFE — КАРМАННАЯ ВСЕЛЕННАЯ (POCKET UNIVERSE PORTAL)
 * Самостоятельное лёгкое 3D-развлечение в окне 4:3.
 * - Ленивая инициализация: ничего не рендерится до нажатия на кружок-портал.
 * - При закрытии анимационный цикл полностью останавливается (0% батареи).
 * - Вращение 3D-планеты пальцем/мышкой с инерцией и реалистичным светом/кольцом.
 * - Нажатие на звёзды зажигает созвездия и мягкий космический звон.
 * - Короткая мини-игра: «Проведи спутник через кольцо».
 * - Никаких задач, календаря и личных данных.
 * ============================================================================ */
(function () {
  'use strict';

  const LS_BEST = 'mylife_pocket_universe_best_v1';

  const PLANETS = [
    {
      id: 'azure',
      name: 'Азура',
      base: '#1e40af',
      mid: '#2563eb',
      land: '#34d399',
      land2: '#059669',
      atmo: 'rgba(96, 165, 250, 0.55)',
      ring: 'rgba(186, 230, 253, 0.42)',
      ringInner: 'rgba(125, 211, 252, 0.18)',
      hasRings: true,
      bands: false
    },
    {
      id: 'saturn',
      name: 'Сатурн',
      base: '#92400e',
      mid: '#d97706',
      land: '#fde68a',
      land2: '#b45309',
      atmo: 'rgba(251, 191, 36, 0.45)',
      ring: 'rgba(253, 230, 138, 0.52)',
      ringInner: 'rgba(245, 158, 11, 0.22)',
      hasRings: true,
      bands: true
    },
    {
      id: 'nebula',
      name: 'Лира',
      base: '#4c1d95',
      mid: '#7c3aed',
      land: '#f472b6',
      land2: '#38bdf8',
      atmo: 'rgba(192, 132, 252, 0.55)',
      ring: 'rgba(244, 114, 182, 0.44)',
      ringInner: 'rgba(168, 85, 247, 0.2)',
      hasRings: true,
      bands: true
    }
  ];

  // Pre-generated surface continent patches on unit sphere (lat, lon, radius)
  const PATCHES = [
    { lat: 0.35, lon: 0.2, r: 0.42 },
    { lat: 0.15, lon: 0.65, r: 0.34 },
    { lat: -0.3, lon: 1.4, r: 0.46 },
    { lat: 0.45, lon: 2.3, r: 0.38 },
    { lat: -0.15, lon: 2.9, r: 0.32 },
    { lat: 0.2, lon: 3.9, r: 0.45 },
    { lat: -0.45, lon: 4.6, r: 0.36 },
    { lat: 0.5, lon: 5.3, r: 0.31 },
    { lat: -0.1, lon: 5.8, r: 0.39 }
  ];

  let isOpen = false;
  let rafId = 0;
  let lastTs = 0;
  let canvas = null;
  let ctx = null;
  let width = 480;
  let height = 360;
  let dpr = 1;

  // Explore state
  let planetIdx = 0;
  let rotY = 0.4;
  let rotX = 0.22;
  let velY = 0.004;
  let velX = 0;
  let dragging = false;
  let pointerMoved = false;
  let pointerStartX = 0;
  let pointerStartY = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;

  // Interactive stars & constellations
  let stars = [];
  let litStarIds = [];
  let pulses = []; // { x, y, r, alpha, color }
  let shootingStars = []; // { x, y, vx, vy, life }
  let soundOn = true;
  let audioCtx = null;

  // Mini-game: «Проведи спутник через кольцо»
  let mode = 'explore'; // 'explore' | 'game'
  let game = {
    active: false,
    over: false,
    score: 0,
    streak: 0,
    lives: 3,
    best: 0,
    satX: 0,      // normalized -1..1
    satY: 0,      // normalized -1..1
    targetX: 0,
    targetY: 0,
    trail: [],
    rings: [],    // { x, y, z, radius, passed, missed, flash }
    spawnTimer: 0,
    bannerText: '',
    bannerAlpha: 0
  };

  try { game.best = Math.max(0, Number(localStorage.getItem(LS_BEST)) || 0); } catch (e) {}

  function prefersReducedMotion() {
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
      osc.frequency.exponentialRampToValueAtTime(freq * 1.12, audioCtx.currentTime + (dur || 0.18));
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0008, audioCtx.currentTime + (dur || 0.22));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + (dur || 0.24));
    } catch (e) {}
  }

  function initStars() {
    stars = [];
    for (let i = 0; i < 68; i++) {
      stars.push({
        id: i,
        nx: (Math.random() - 0.5) * 1.9,
        ny: (Math.random() - 0.5) * 1.9,
        z: 0.3 + Math.random() * 0.7,
        size: 1.1 + Math.random() * 2.1,
        phase: Math.random() * Math.PI * 2,
        hue: [200, 220, 265, 45, 185][i % 5],
        lit: false
      });
    }
    litStarIds = [];
    pulses = [];
    shootingStars = [];
  }

  function injectStyles() {
    if (document.getElementById('mlPocketUniverseStyles')) return;
    const st = document.createElement('style');
    st.id = 'mlPocketUniverseStyles';
    st.textContent = `
      .pu-backdrop {
        position: fixed; inset: 0; z-index: 290000;
        background: rgba(4, 7, 18, 0.72);
        display: flex; align-items: center; justify-content: center;
        padding: calc(14px + env(safe-area-inset-top, 0px)) 14px calc(18px + env(safe-area-inset-bottom, 0px));
        opacity: 0; pointer-events: none;
        transition: opacity 210ms ease;
      }
      .pu-backdrop.open { opacity: 1; pointer-events: auto; }
      .pu-portal {
        width: 100%; max-width: 560px;
        border-radius: 24px; overflow: hidden;
        background: #070d1f;
        border: 1px solid rgba(148, 163, 184, 0.24);
        box-shadow: 0 28px 70px rgba(0, 0, 0, 0.65);
        transform: translateY(20px) scale(0.92); opacity: 0;
        transition: transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 200ms ease;
      }
      .pu-backdrop.open .pu-portal { transform: translateY(0) scale(1); opacity: 1; }
      .pu-head {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 12px 14px; background: rgba(12, 19, 38, 0.96);
        border-bottom: 1px solid rgba(148, 163, 184, 0.16);
      }
      .pu-title { display: flex; align-items: center; gap: 8px; color: #f8fafc; font-size: 0.94rem; font-weight: 800; }
      .pu-head-acts { display: flex; align-items: center; gap: 6px; }
      .pu-chip {
        min-height: 36px; padding: 0 11px; border-radius: 10px;
        border: 1px solid rgba(148, 163, 184, 0.22);
        background: rgba(30, 41, 59, 0.75); color: #e2e8f0;
        font-family: inherit; font-size: 0.78rem; font-weight: 700; cursor: pointer;
        transition: transform 160ms ease, background-color 160ms ease;
      }
      .pu-chip:active { transform: scale(0.95); }
      .pu-chip.active { background: #3b82f6; border-color: #3b82f6; color: #ffffff; }
      .pu-stage {
        position: relative; width: 100%; aspect-ratio: 4 / 3;
        background: radial-gradient(ellipse at 50% 42%, #111c3a 0%, #050915 76%);
        touch-action: none; user-select: none; overflow: hidden;
      }
      .pu-stage canvas { width: 100%; height: 100%; display: block; cursor: grab; }
      .pu-stage canvas:active { cursor: grabbing; }
      .pu-hud {
        position: absolute; top: 10px; left: 10px; right: 10px;
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        pointer-events: none;
      }
      .pu-hud-pill {
        padding: 5px 10px; border-radius: 999px;
        background: rgba(7, 13, 31, 0.72); border: 1px solid rgba(148, 163, 184, 0.24);
        color: #e2e8f0; font-size: 0.74rem; font-weight: 700;
      }
      .pu-foot {
        display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
        padding: 11px 14px; background: rgba(12, 19, 38, 0.96);
        border-top: 1px solid rgba(148, 163, 184, 0.16);
      }
      .pu-hint { font-size: 0.76rem; color: #94a3b8; font-weight: 600; }
      .pu-foot-btns { display: flex; align-items: center; gap: 8px; }
      .pu-btn {
        min-height: 40px; padding: 0 13px; border-radius: 11px;
        border: 1px solid rgba(148, 163, 184, 0.25);
        background: rgba(30, 41, 59, 0.8); color: #f8fafc;
        font-family: inherit; font-size: 0.8rem; font-weight: 700; cursor: pointer;
        transition: transform 160ms ease;
      }
      .pu-btn:active { transform: scale(0.96); }
      .pu-btn.primary { background: #3b82f6; border-color: #3b82f6; color: #ffffff; }
      @media (prefers-reduced-motion: reduce) {
        .pu-backdrop, .pu-portal, .pu-chip, .pu-btn { transition: none !important; }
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
    bd.setAttribute('aria-label', 'Карманная вселенная');
    bd.onclick = (e) => { if (e.target === bd) close(); };
    bd.innerHTML = `
      <div class="pu-portal" onclick="event.stopPropagation()">
        <div class="pu-head">
          <div class="pu-title"><span>🪐</span><span>Карманная вселенная</span></div>
          <div class="pu-head-acts">
            <button type="button" id="puSoundBtn" class="pu-chip" onclick="PocketUniverse.toggleSound()" title="Звук">🔊</button>
            <button type="button" class="pu-chip" onclick="PocketUniverse.close()" aria-label="Закрыть">✕</button>
          </div>
        </div>
        <div class="pu-stage" id="puStage">
          <canvas id="puCanvas"></canvas>
          <div class="pu-hud">
            <span class="pu-hud-pill" id="puHudLeft">Планета: Азура</span>
            <span class="pu-hud-pill" id="puHudRight">Рекорд: 0</span>
          </div>
        </div>
        <div class="pu-foot">
          <div class="pu-hint" id="puHint">Вращай планету пальцем • Нажимай на звёзды</div>
          <div class="pu-foot-btns">
            <button type="button" id="puPlanetBtn" class="pu-btn" onclick="PocketUniverse.nextPlanet()">Планета ↻</button>
            <button type="button" id="puGameBtn" class="pu-btn primary" onclick="PocketUniverse.toggleGame()">🛰️ Кольца</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(bd);

    canvas = document.getElementById('puCanvas');
    ctx = canvas.getContext('2d');
    bindPointerEvents();
  }

  function resizeCanvas() {
    if (!canvas) return;
    const stage = document.getElementById('puStage');
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    width = Math.max(260, Math.round(rect.width || 480));
    height = Math.max(195, Math.round(rect.height || Math.round(width * 0.75)));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }

  function getCanvasPos(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * width,
      y: ((ev.clientY - rect.top) / rect.height) * height
    };
  }

  function bindPointerEvents() {
    if (!canvas || canvas.__puBound) return;
    canvas.__puBound = true;

    canvas.addEventListener('pointerdown', (ev) => {
      canvas.setPointerCapture?.(ev.pointerId);
      const p = getCanvasPos(ev);
      dragging = true;
      pointerMoved = false;
      pointerStartX = lastPointerX = p.x;
      pointerStartY = lastPointerY = p.y;

      if (mode === 'game') {
        if (game.over) {
          startGame();
        } else {
          updateGameTarget(p.x, p.y);
        }
      }
    });

    canvas.addEventListener('pointermove', (ev) => {
      if (!dragging) return;
      const p = getCanvasPos(ev);
      const dx = p.x - lastPointerX;
      const dy = p.y - lastPointerY;
      lastPointerX = p.x;
      lastPointerY = p.y;

      if (Math.hypot(p.x - pointerStartX, p.y - pointerStartY) > 6) {
        pointerMoved = true;
      }

      if (mode === 'game') {
        updateGameTarget(p.x, p.y);
      } else {
        rotY += dx * 0.011;
        rotX = Math.max(-1.05, Math.min(1.05, rotX + dy * 0.009));
        velY = dx * 0.0045;
        velX = dy * 0.0035;
      }
    });

    const endDrag = (ev) => {
      if (!dragging) return;
      dragging = false;
      if (mode === 'explore' && !pointerMoved) {
        const p = getCanvasPos(ev);
        handleStarTap(p.x, p.y);
      }
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', () => { dragging = false; });
  }

  function updateGameTarget(px, py) {
    game.targetX = Math.max(-0.82, Math.min(0.82, (px / width) * 2 - 1));
    game.targetY = Math.max(-0.78, Math.min(0.78, (py / height) * 2 - 1));
  }

  function starScreenPos(s) {
    const parX = -rotY * 18 * s.z;
    const parY = -rotX * 14 * s.z;
    const rawX = ((s.nx * 0.5 + 0.5) * width + parX) % width;
    const rawY = ((s.ny * 0.5 + 0.5) * height + parY) % height;
    return {
      x: rawX < 0 ? rawX + width : rawX,
      y: rawY < 0 ? rawY + height : rawY
    };
  }

  function handleStarTap(px, py) {
    const cx = width * 0.5;
    const cy = height * 0.5;
    const planetR = Math.min(width, height) * 0.24;

    // Tapping planet gives a gentle spin + pulse
    if (Math.hypot(px - cx, py - cy) < planetR * 1.05) {
      velY += 0.045;
      pulses.push({ x: cx, y: cy, r: planetR * 0.85, maxR: planetR * 1.5, alpha: 0.7, color: PLANETS[planetIdx].atmo });
      playChime(392, 0.22);
      return;
    }

    // Find closest star
    let best = null;
    let bestDist = 40;
    for (const s of stars) {
      const pos = starScreenPos(s);
      const d = Math.hypot(pos.x - px, pos.y - py);
      if (d < bestDist) {
        bestDist = d;
        best = { s, pos };
      }
    }

    if (best) {
      best.s.lit = true;
      if (!litStarIds.includes(best.s.id)) {
        litStarIds.push(best.s.id);
        if (litStarIds.length > 7) {
          const oldId = litStarIds.shift();
          const old = stars.find((x) => x.id === oldId);
          if (old) old.lit = false;
        }
      }
      pulses.push({ x: best.pos.x, y: best.pos.y, r: 4, maxR: 34, alpha: 0.9, color: `hsla(${best.s.hue}, 90%, 75%, 0.9)` });
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      playChime(notes[litStarIds.length % notes.length], 0.2);
    } else {
      // Launch a shooting star from tap
      pulses.push({ x: px, y: py, r: 3, maxR: 26, alpha: 0.65, color: 'rgba(125,211,252,0.85)' });
      shootingStars.push({
        x: px, y: py,
        vx: (px < cx ? 1 : -1) * (4.5 + Math.random() * 2.5),
        vy: -1.8 + Math.random() * 3.6,
        life: 1
      });
      playChime(659.25, 0.15);
    }
  }

  /* ---------------- Mini-game: «Проведи спутник через кольцо» ---------------- */
  function startGame() {
    mode = 'game';
    game.active = true;
    game.over = false;
    game.score = 0;
    game.streak = 0;
    game.lives = 3;
    game.satX = 0;
    game.satY = 0;
    game.targetX = 0;
    game.targetY = 0;
    game.trail = [];
    game.rings = [];
    game.spawnTimer = 0.2;
    game.bannerText = 'Веди спутник через кольца!';
    game.bannerAlpha = 1;
    syncUi();
  }

  function stopGame() {
    mode = 'explore';
    game.active = false;
    game.over = false;
    syncUi();
  }

  function spawnRing() {
    game.rings.push({
      x: (Math.random() - 0.5) * 1.12,
      y: (Math.random() - 0.5) * 0.96,
      z: 3.6,
      radius: 0.25,
      passed: false,
      missed: false,
      flash: 0
    });
  }

  function updateGame(dt) {
    // Smooth magnetic satellite movement
    const follow = Math.min(1, dt * 13);
    game.satX += (game.targetX - game.satX) * follow;
    game.satY += (game.targetY - game.satY) * follow;

    if (game.bannerAlpha > 0) game.bannerAlpha = Math.max(0, game.bannerAlpha - dt * 0.55);

    const satPx = width * (0.5 + game.satX * 0.44);
    const satPy = height * (0.5 + game.satY * 0.42);
    game.trail.push({ x: satPx, y: satPy, life: 1 });
    if (game.trail.length > 18) game.trail.shift();
    game.trail.forEach((t) => { t.life -= dt * 2.8; });

    if (game.over) return;

    game.spawnTimer -= dt;
    if (game.spawnTimer <= 0) {
      spawnRing();
      const speedFactor = Math.min(0.55, game.score * 0.025);
      game.spawnTimer = Math.max(0.85, 1.55 - speedFactor);
    }

    const speed = 1.45 + Math.min(1.4, game.score * 0.055);
    for (const r of game.rings) {
      const prevZ = r.z;
      r.z -= dt * speed;
      if (r.flash > 0) r.flash = Math.max(0, r.flash - dt * 2.5);

      // Ring crosses satellite plane at z = 1.0
      if (!r.passed && !r.missed && prevZ >= 1.0 && r.z < 1.0) {
        const dist = Math.hypot(game.satX - r.x, game.satY - r.y);
        if (dist <= r.radius + 0.09) {
          r.passed = true;
          r.flash = 1;
          game.score++;
          game.streak++;
          if (game.score > game.best) {
            game.best = game.score;
            try { localStorage.setItem(LS_BEST, String(game.best)); } catch (e) {}
          }
          pulses.push({ x: satPx, y: satPy, r: 8, maxR: 52, alpha: 0.9, color: 'rgba(52, 211, 153, 0.9)' });
          playChime(523.25 + Math.min(500, game.streak * 45), 0.16);
          syncHud();
        } else {
          r.missed = true;
          game.streak = 0;
          game.lives--;
          playChime(190, 0.25);
          if (game.lives <= 0) {
            game.over = true;
            game.bannerText = `Финиш! Счёт: ${game.score} • Нажми, чтобы ещё`;
            game.bannerAlpha = 1;
          }
          syncHud();
        }
      }
    }

    game.rings = game.rings.filter((r) => r.z > 0.22);
  }

  /* ---------------- 3D Render Pipeline ---------------- */
  function drawStarfield(ts) {
    // Draw constellation lines between lit stars
    if (mode === 'explore' && litStarIds.length >= 2) {
      ctx.save();
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.42)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      litStarIds.forEach((id, i) => {
        const st = stars.find((x) => x.id === id);
        if (!st) return;
        const p = starScreenPos(st);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
      ctx.restore();
    }

    for (const s of stars) {
      const p = starScreenPos(s);
      const twinkle = prefersReducedMotion() ? 0.85 : (0.55 + 0.45 * Math.sin(ts * 0.002 + s.phase));
      const rad = s.lit ? s.size * 1.9 : s.size;
      ctx.fillStyle = s.lit
        ? `hsla(${s.hue}, 95%, 82%, 0.98)`
        : `hsla(${s.hue}, 70%, 88%, ${(0.35 + 0.55 * twinkle).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shooting stars
    for (const sh of shootingStars) {
      ctx.save();
      ctx.strokeStyle = `rgba(186, 230, 253, ${Math.max(0, sh.life)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sh.x, sh.y);
      ctx.lineTo(sh.x - sh.vx * 5, sh.y - sh.vy * 5);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawRingArc(cx, cy, r, tilt, frontHalf, planet) {
    if (!planet.hasRings) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.24);
    ctx.scale(1, Math.max(0.18, Math.abs(Math.sin(tilt)) * 0.44 + 0.22));
    ctx.beginPath();
    const start = frontHalf ? 0 : Math.PI;
    const end = frontHalf ? Math.PI : Math.PI * 2;
    ctx.arc(0, 0, r * 1.62, start, end);
    ctx.strokeStyle = planet.ring;
    ctx.lineWidth = r * 0.24;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, r * 1.38, start, end);
    ctx.strokeStyle = planet.ringInner;
    ctx.lineWidth = r * 0.09;
    ctx.stroke();
    ctx.restore();
  }

  function drawPlanet(cx, cy, r) {
    const planet = PLANETS[planetIdx];

    // Back half of planetary rings
    drawRingArc(cx, cy, r, rotX, false, planet);

    // Outer atmospheric glow
    const glow = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r * 1.35);
    glow.addColorStop(0, planet.atmo);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.35, 0, Math.PI * 2);
    ctx.fill();

    // Planet sphere clip
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // Base ocean / gas gradient (lit from upper-left)
    const grad = ctx.createRadialGradient(cx - r * 0.34, cy - r * 0.34, r * 0.12, cx, cy, r * 1.08);
    grad.addColorStop(0, planet.mid);
    grad.addColorStop(0.62, planet.base);
    grad.addColorStop(1, '#040816');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    if (planet.bands) {
      // Gas-giant atmospheric bands shifted by rotX
      for (let b = -3; b <= 3; b++) {
        const yOff = cy + (b * r * 0.26) + Math.sin(rotX) * r * 0.22;
        ctx.fillStyle = b % 2 === 0 ? planet.land : planet.land2;
        ctx.globalAlpha = 0.22;
        ctx.beginPath();
        ctx.ellipse(cx, yOff, r * 1.15, r * 0.12, -0.08, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      // True 3D projected spherical continents rotating with rotY & rotX
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      for (const p of PATCHES) {
        const lon = p.lon + rotY;
        const x3 = Math.cos(p.lat) * Math.sin(lon);
        const y3 = Math.sin(p.lat);
        const z3 = Math.cos(p.lat) * Math.cos(lon);
        // Apply X tilt
        const yRot = y3 * cosX - z3 * sinX;
        const zRot = y3 * sinX + z3 * cosX;
        if (zRot <= -0.15) continue;

        const sx = cx + x3 * r;
        const sy = cy - yRot * r;
        const foreshorten = Math.max(0.25, zRot);
        ctx.fillStyle = zRot > 0.2 ? planet.land : planet.land2;
        ctx.globalAlpha = Math.min(0.82, 0.25 + zRot * 0.65);
        ctx.beginPath();
        ctx.ellipse(sx, sy, r * p.r * foreshorten, r * p.r * 0.78, lon * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Terminator night shadow
    const shadow = ctx.createRadialGradient(cx - r * 0.42, cy - r * 0.38, r * 0.25, cx + r * 0.18, cy + r * 0.15, r * 1.18);
    shadow.addColorStop(0, 'rgba(255,255,255,0.14)');
    shadow.addColorStop(0.55, 'rgba(0,0,0,0)');
    shadow.addColorStop(1, 'rgba(2, 6, 20, 0.78)');
    ctx.fillStyle = shadow;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    ctx.restore();

    // Front half of planetary rings
    drawRingArc(cx, cy, r, rotX, true, planet);
  }

  function drawGameScene() {
    // Soft background planet further away
    drawPlanet(width * 0.5, height * 0.56, Math.min(width, height) * 0.18);

    // Draw approaching 3D rings (back to front)
    const sorted = [...game.rings].sort((a, b) => b.z - a.z);
    for (const r of sorted) {
      const scale = 1 / Math.max(0.25, r.z);
      const sx = width * (0.5 + r.x * 0.44 * scale);
      const sy = height * (0.5 + r.y * 0.42 * scale);
      const rad = Math.min(width, height) * r.radius * scale;
      const alpha = Math.min(1, Math.max(0.15, (3.8 - r.z) / 2.2));

      ctx.save();
      ctx.strokeStyle = r.passed
        ? `rgba(52, 211, 153, ${alpha})`
        : (r.missed ? `rgba(248, 113, 113, ${alpha * 0.7})` : `rgba(56, 189, 248, ${alpha})`);
      ctx.lineWidth = Math.max(2, 5.5 * scale);
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.stroke();

      // Inner target shimmer
      ctx.strokeStyle = `rgba(255, 255, 255, ${(alpha * 0.32).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(sx, sy, rad * 0.86, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Satellite ion trail
    for (let i = 1; i < game.trail.length; i++) {
      const a = game.trail[i - 1];
      const b = game.trail[i];
      if (b.life <= 0) continue;
      ctx.strokeStyle = `rgba(96, 165, 250, ${(Math.max(0, b.life) * 0.55).toFixed(2)})`;
      ctx.lineWidth = Math.max(1, i * 0.35);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Satellite body
    const satPx = width * (0.5 + game.satX * 0.44);
    const satPy = height * (0.5 + game.satY * 0.42);
    ctx.save();
    ctx.translate(satPx, satPy);
    // Solar panels
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-16, -3.5, 10, 7);
    ctx.fillRect(6, -3.5, 10, 7);
    // Core capsule
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Banner / Game Over message
    if (game.bannerAlpha > 0.02 || game.over) {
      ctx.save();
      ctx.fillStyle = `rgba(7, 13, 31, ${(game.over ? 0.76 : game.bannerAlpha * 0.65).toFixed(2)})`;
      const bw = Math.min(width - 28, 310);
      const bh = 42;
      const bx = (width - bw) / 2;
      const by = height - 62;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(bx, by, bw, bh, 12) : ctx.rect(bx, by, bw, bh);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(game.bannerText, width / 2, by + bh / 2);
      ctx.restore();
    }
  }

  function frame(ts) {
    if (!isOpen || !ctx) return;
    const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
    lastTs = ts;

    // Physics update
    if (mode === 'explore') {
      if (!dragging) {
        rotY += prefersReducedMotion() ? 0 : (velY || 0.004);
        rotX = Math.max(-1.05, Math.min(1.05, rotX + velX));
        velY = velY * 0.96 + 0.004 * 0.04;
        velX *= 0.92;
      }
    } else {
      rotY += dt * 0.25;
      updateGame(dt);
    }

    // Update pulses & shooting stars
    for (const p of pulses) {
      p.r += (p.maxR - p.r) * Math.min(1, dt * 8);
      p.alpha -= dt * 1.8;
    }
    pulses = pulses.filter((p) => p.alpha > 0.02);

    for (const sh of shootingStars) {
      sh.x += sh.vx;
      sh.y += sh.vy;
      sh.life -= dt * 1.7;
    }
    shootingStars = shootingStars.filter((sh) => sh.life > 0);

    // Render
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    drawStarfield(ts);

    if (mode === 'game') {
      drawGameScene();
    } else {
      drawPlanet(width * 0.5, height * 0.5, Math.min(width, height) * 0.24);
    }

    // Pulses on top
    for (const p of pulses) {
      ctx.save();
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    rafId = requestAnimationFrame(frame);
  }

  function syncHud() {
    const left = document.getElementById('puHudLeft');
    const right = document.getElementById('puHudRight');
    if (mode === 'game') {
      if (left) left.textContent = `Счёт: ${game.score}  •  ${'❤️'.repeat(Math.max(0, game.lives))}`;
      if (right) right.textContent = `Рекорд: ${game.best}`;
    } else {
      if (left) left.textContent = `Планета: ${PLANETS[planetIdx].name}`;
      if (right) right.textContent = litStarIds.length ? `Созвездие: ${litStarIds.length} ★` : `Рекорд: ${game.best}`;
    }
  }

  function syncUi() {
    const hint = document.getElementById('puHint');
    const gBtn = document.getElementById('puGameBtn');
    const pBtn = document.getElementById('puPlanetBtn');
    const sBtn = document.getElementById('puSoundBtn');
    if (sBtn) sBtn.textContent = soundOn ? '🔊' : '🔇';
    if (mode === 'game') {
      if (hint) hint.textContent = 'Веди спутник пальцем через синие кольца';
      if (gBtn) { gBtn.textContent = '← К планете'; gBtn.classList.remove('primary'); }
      if (pBtn) pBtn.style.display = 'none';
    } else {
      if (hint) hint.textContent = 'Вращай планету пальцем • Нажимай на звёзды';
      if (gBtn) { gBtn.textContent = '🛰️ Кольца'; gBtn.classList.add('primary'); }
      if (pBtn) pBtn.style.display = '';
    }
    syncHud();
  }

  function setPortalOrbActive(active) {
    document.querySelectorAll('#saasBottomNav .bnav-plus, #centerOrbBtn').forEach((b) => {
      b.classList.toggle('is-open', Boolean(active));
      b.classList.toggle('open', Boolean(active));
      b.setAttribute('aria-expanded', active ? 'true' : 'false');
    });
  }

  function open() {
    ensureDom();
    if (!stars.length) initStars();
    mode = 'explore';
    isOpen = true;
    lastTs = 0;
    document.getElementById('puBackdrop')?.classList.add('open');
    setPortalOrbActive(true);
    syncUi();
    requestAnimationFrame(() => {
      resizeCanvas();
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(frame);
    });
    playChime(440, 0.2);
  }

  function close() {
    isOpen = false;
    cancelAnimationFrame(rafId);
    rafId = 0;
    document.getElementById('puBackdrop')?.classList.remove('open');
    setPortalOrbActive(false);
  }

  function toggle() {
    if (isOpen) close();
    else open();
  }

  function nextPlanet() {
    planetIdx = (planetIdx + 1) % PLANETS.length;
    velY += 0.05;
    syncHud();
    playChime(523.25, 0.16);
  }

  function toggleGame() {
    if (mode === 'game') stopGame();
    else startGame();
  }

  function toggleSound() {
    soundOn = !soundOn;
    syncUi();
  }

  window.addEventListener('resize', () => {
    if (isOpen) resizeCanvas();
  });

  window.PocketUniverse = {
    open,
    close,
    toggle,
    nextPlanet,
    toggleGame,
    toggleSound
  };
})();
