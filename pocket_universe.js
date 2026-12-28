/* ============================================================================
 * 🌍 MY LIFE — КОСМИЧЕСКИЙ ПОРТАЛ 9:16 + ЖИВАЯ ВРАЩАЮЩАЯСЯ ЗЕМЛЯ И ПРИЛОЖЕНИЯ
 * - 100% ленивая загрузка: видео и фото подгружаются только после нажатия на кружок.
 * - Этап 1: полноэкранное 9:16 видео-прибытие через портал (portal_intro.mp4) с кнопкой «Пропустить».
 * - Этап 2: бесшовный переход в оживлённое фото Земли (portal_earth.jpg) с реальным
 *   плавным 3D-вращением, золотым рассветом, инерцией от пальца и живыми звёздами.
 * - Этап 3: парящая полупрозрачная панель со всеми приложениями My Life, счётчиком +1 есеп,
 *   музыкой, мини-игрой «Кольца», режимом «Дыхание 4-4-4», звездопадом и сменой освещения.
 * ============================================================================ */
(function () {
  'use strict';

  const LS_BEST = 'mylife_pocket_universe_best_v1';
  const LS_SHORTCUTS = 'mylife_app_shortcuts_v1';

  const LIGHTING_MODES = [
    { id: 'sunrise', label: 'Рассвет', rim: 'rgba(253, 186, 116, 0.92)', atmo: 'rgba(56, 189, 248, 0.55)', nightAlpha: 0.72, aurora: false },
    { id: 'night', label: 'Ночь и огни', rim: 'rgba(96, 165, 250, 0.75)', atmo: 'rgba(59, 130, 246, 0.45)', nightAlpha: 0.86, aurora: false },
    { id: 'aurora', label: 'Сияние', rim: 'rgba(52, 211, 153, 0.85)', atmo: 'rgba(45, 212, 191, 0.58)', nightAlpha: 0.76, aurora: true }
  ];

  let isOpen = false;
  let phase = 'idle'; // 'idle' | 'video' | 'earth'
  let subMode = 'hub'; // 'hub' | 'game' | 'breath'
  let dockTab = 'apps'; // 'apps' | 'cosmos'
  let cleanSpace = false;
  let lightIdx = 0;

  let rafId = 0;
  let lastTs = 0;
  let canvas = null;
  let ctx = null;
  let width = 390;
  let height = 693;
  let dpr = 1;

  // Assets (loaded lazily on first open)
  let earthImg = null;
  let earthImgReady = false;
  let nebulaBgCanvas = null;
  let earthTexCanvas = null;
  let videoSrcAttached = false;

  // Living Earth rotation physics
  let rotY = 0;
  let rotX = 0;
  let velY = 0.0022;
  let velX = 0;
  let cloudOffset = 0;
  let satOrbitAngle = 0.4;
  let dragging = false;
  let pointerMoved = false;
  let pointerStartX = 0;
  let pointerStartY = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;

  // Stars, pulses, meteors, city lights
  let stars = [];
  let litStarIds = [];
  let pulses = [];
  let meteors = [];
  let cityLights = [];
  let soundOn = true;
  let audioCtx = null;

  // Breathing 4-4-4 mode
  let breathElapsed = 0;

  // Mini-game: «Проведи спутник через кольцо»
  let game = {
    over: false,
    score: 0,
    streak: 0,
    lives: 3,
    best: 0,
    satX: 0,
    satY: 0,
    targetX: 0,
    targetY: 0,
    trail: [],
    rings: [],
    spawnTimer: 0,
    bannerText: '',
    bannerAlpha: 0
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
      osc.frequency.exponentialRampToValueAtTime(freq * 1.09, audioCtx.currentTime + (dur || 0.18));
      gain.gain.setValueAtTime(0.055, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0008, audioCtx.currentTime + (dur || 0.22));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + (dur || 0.24));
    } catch (e) {}
  }

  /* ---------------- Lazy Image Preparation (Extract Earth & Nebula) ---------------- */
  function loadEarthImageLazy() {
    if (earthImg) return;
    earthImg = new Image();
    earthImg.crossOrigin = 'anonymous';
    earthImg.onload = () => {
      earthImgReady = true;
      buildOffscreenTextures(earthImg);
    };
    earthImg.src = './portal_earth.jpg';
  }

  function buildOffscreenTextures(img) {
    const iw = img.naturalWidth || 726;
    const ih = img.naturalHeight || 384;
    // Crop tiny bottom artifact bar (~14px on 384px image)
    const usableH = Math.max(100, ih - Math.round(ih * 0.04));

    // 1. Deep space nebula background (center darkened softly so our spinning globe sits seamlessly)
    const bg = document.createElement('canvas');
    bg.width = iw;
    bg.height = usableH;
    const bctx = bg.getContext('2d');
    bctx.drawImage(img, 0, 0, iw, usableH, 0, 0, iw, usableH);
    const maskGrad = bctx.createRadialGradient(iw * 0.5, usableH * 0.52, usableH * 0.12, iw * 0.5, usableH * 0.52, usableH * 0.49);
    maskGrad.addColorStop(0, 'rgba(5, 9, 20, 0.98)');
    maskGrad.addColorStop(0.76, 'rgba(5, 9, 20, 0.95)');
    maskGrad.addColorStop(1, 'rgba(5, 9, 20, 0)');
    bctx.fillStyle = maskGrad;
    bctx.beginPath();
    bctx.arc(iw * 0.5, usableH * 0.52, usableH * 0.49, 0, Math.PI * 2);
    bctx.fill();
    nebulaBgCanvas = bg;

    // 2. Seamless 2x mirrored cylindrical Earth globe texture from the uploaded Earth sphere
    const earthCx = iw * 0.50;
    const earthCy = ih * 0.52;
    const earthR = ih * 0.385;
    const sq = 384;
    const tex = document.createElement('canvas');
    tex.width = sq * 2;
    tex.height = sq;
    const tctx = tex.getContext('2d');

    // Left half: original sunlit Earth crop
    tctx.drawImage(
      img,
      earthCx - earthR, earthCy - earthR, earthR * 2, earthR * 2,
      0, 0, sq, sq
    );
    // Right half: horizontally mirrored Earth crop for a seamless continuous wrap!
    tctx.save();
    tctx.translate(sq * 2, 0);
    tctx.scale(-1, 1);
    tctx.drawImage(
      img,
      earthCx - earthR, earthCy - earthR, earthR * 2, earthR * 2,
      0, 0, sq, sq
    );
    tctx.restore();

    // Softly blend the seam at x = sq so wrap is completely invisible
    const seamGrad = tctx.createLinearGradient(sq - 28, 0, sq + 28, 0);
    seamGrad.addColorStop(0, 'rgba(29, 78, 216, 0)');
    seamGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.24)');
    seamGrad.addColorStop(1, 'rgba(29, 78, 216, 0)');
    tctx.fillStyle = seamGrad;
    tctx.fillRect(sq - 28, 0, 56, sq);

    earthTexCanvas = tex;
  }

  function initParticles() {
    stars = [];
    for (let i = 0; i < 64; i++) {
      stars.push({
        id: i,
        nx: Math.random(),
        ny: Math.random(),
        z: 0.35 + Math.random() * 0.65,
        size: 0.9 + Math.random() * 1.9,
        phase: Math.random() * Math.PI * 2,
        hue: [195, 215, 260, 45][i % 4],
        lit: false
      });
    }
    cityLights = [];
    for (let i = 0; i < 36; i++) {
      cityLights.push({
        lon: Math.random() * Math.PI * 2,
        lat: (Math.random() - 0.5) * 1.15,
        size: 0.9 + Math.random() * 1.3,
        twinkle: Math.random() * Math.PI * 2
      });
    }
    litStarIds = [];
    pulses = [];
    meteors = [];
  }

  /* ---------------- Bridge Helpers (Works on BOTH Phone Cloud PWA & Desktop) ---------------- */
  function getTodayMathSummary() {
    // Check Desktop MathPrepStorage first
    if (window.MathPrepStorage && typeof window.MathPrepStorage.getDailyStats === 'function') {
      const d = window.MathPrepStorage.getDailyStats('sary_kitap');
      return { done: d.todayDone, goal: d.dailyGoal, mode: 'desktop' };
    }
    // Phone Cloud PWA localStorage (`mylife_cloud_studio3_v3`)
    try {
      const raw = localStorage.getItem('mylife_cloud_studio3_v3');
      if (raw) {
        const d = JSON.parse(raw);
        const today = new Date().toISOString().slice(0, 10);
        const todayCount = (d.mathTodayDate === today) ? (Number(d.mathTodayDone) || 0) : 0;
        return { done: todayCount, goal: 45, total: Number(d.mathDone) || 0, mode: 'mobile' };
      }
    } catch (e) {}
    return { done: 0, goal: 45, mode: 'none' };
  }

  function quickAddMathOne() {
    if (window.App && typeof window.App.addMath === 'function') {
      // Also bump today's counter in mobile storage
      try {
        const raw = localStorage.getItem('mylife_cloud_studio3_v3');
        if (raw) {
          const d = JSON.parse(raw);
          const today = new Date().toISOString().slice(0, 10);
          d.mathTodayDone = (d.mathTodayDate === today ? (Number(d.mathTodayDone) || 0) : 0) + 1;
          d.mathTodayDate = today;
          localStorage.setItem('mylife_cloud_studio3_v3', JSON.stringify(d));
        }
      } catch (e) {}
      window.App.addMath(1);
    } else if (window.switchSection) {
      close();
      window.switchSection('math-prep-block');
      return;
    }
    const cx = width * 0.5;
    const cy = getEarthCenterY();
    pulses.push({ x: cx, y: cy, r: getEarthRadius() * 0.85, maxR: getEarthRadius() * 1.6, alpha: 0.9, color: 'rgba(52, 211, 153, 0.9)' });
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
      const map = {
        myday: 'myday',
        calendar: 'more',
        ai: 'ai',
        focus: 'focus',
        math: 'more',
        errors: 'more',
        finance: 'more',
        apps: 'apps',
        music: 'music'
      };
      window.App.go(map[kind] || 'home');
      return;
    }
    if (typeof window.switchSection === 'function') {
      const map = {
        myday: 'my-day-block',
        calendar: 'calendar-block',
        ai: 'chatgpt-block',
        focus: 'my-day-block',
        math: 'math-prep-block',
        errors: 'error-bank-block',
        finance: 'finance-goals-block',
        apps: 'apps-hub-block',
        music: 'home-block'
      };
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
        background: #030612;
        display: flex; align-items: center; justify-content: center;
        opacity: 0; pointer-events: none;
        transition: opacity 220ms ease;
      }
      .pu-backdrop.open { opacity: 1; pointer-events: auto; }
      .pu-frame {
        position: relative;
        width: 100%; height: 100%;
        background: #040816;
        overflow: hidden;
        transform: scale(0.95); opacity: 0;
        transition: transform 240ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 220ms ease;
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

      /* Phase 1: Full 9:16 Intro Portal Video */
      .pu-video-layer {
        position: absolute; inset: 0; z-index: 30;
        background: #020510;
        opacity: 1; pointer-events: auto;
        transition: opacity 420ms ease;
      }
      .pu-video-layer.hidden { opacity: 0; pointer-events: none; }
      .pu-intro-video {
        width: 100%; height: 100%;
        object-fit: cover; object-position: center center;
        display: block;
      }
      .pu-skip-btn {
        position: absolute;
        right: 16px;
        bottom: calc(22px + env(safe-area-inset-bottom, 0px));
        z-index: 35;
        min-height: 40px; padding: 0 16px; border-radius: 999px;
        background: rgba(8, 14, 30, 0.62);
        border: 1px solid rgba(186, 230, 253, 0.34);
        color: #f8fafc; font-family: inherit; font-size: 0.82rem; font-weight: 700;
        backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
        cursor: pointer;
      }

      /* Phase 2: Living Earth Canvas */
      .pu-canvas {
        position: absolute; inset: 0; z-index: 10;
        width: 100%; height: 100%; display: block;
        touch-action: none; user-select: none; cursor: grab;
      }
      .pu-canvas:active { cursor: grabbing; }

      /* Phase 3: Floating Glass Top Bar & Bottom App Orbit */
      .pu-ui-layer {
        position: absolute; inset: 0; z-index: 20;
        display: flex; flex-direction: column; justify-content: space-between;
        padding: calc(12px + env(safe-area-inset-top, 0px)) 14px calc(14px + env(safe-area-inset-bottom, 0px));
        pointer-events: none;
        opacity: 0; transform: translateY(10px);
        transition: opacity 320ms ease, transform 320ms cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .pu-ui-layer.visible { opacity: 1; transform: translateY(0); }

      .pu-top {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        pointer-events: auto;
      }
      .pu-clock-pill {
        display: flex; flex-direction: column;
        padding: 7px 12px; border-radius: 14px;
        background: rgba(7, 13, 30, 0.54);
        border: 1px solid rgba(186, 230, 253, 0.18);
        backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
      }
      .pu-clock-t { font-size: 1.05rem; font-weight: 900; color: #f8fafc; line-height: 1.05; font-variant-numeric: tabular-nums; }
      .pu-clock-s { font-size: 0.68rem; font-weight: 700; color: #93c5fd; margin-top: 2px; }

      .pu-top-btns { display: flex; align-items: center; gap: 6px; }
      .pu-ico-btn {
        width: 40px; height: 40px; border-radius: 12px;
        border: 1px solid rgba(186, 230, 253, 0.22);
        background: rgba(7, 13, 30, 0.56); color: #f8fafc;
        font-size: 0.95rem; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
        backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
        transition: transform 160ms ease, background-color 160ms ease;
      }
      .pu-ico-btn:active { transform: scale(0.92); }
      .pu-ico-btn.active { background: rgba(59, 130, 246, 0.55); border-color: rgba(147, 197, 253, 0.6); }

      /* Center Breathing / Game HUD Pill (does not block Earth) */
      .pu-mid-hud {
        align-self: center;
        padding: 6px 14px; border-radius: 999px;
        background: rgba(7, 13, 30, 0.62);
        border: 1px solid rgba(147, 197, 253, 0.3);
        color: #f8fafc; font-size: 0.78rem; font-weight: 800;
        backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
        opacity: 0; transition: opacity 200ms ease;
      }
      .pu-mid-hud.show { opacity: 1; }

      /* Bottom Floating Glass App Dock */
      .pu-dock-wrap {
        display: flex; flex-direction: column; gap: 9px;
        pointer-events: auto;
        transition: opacity 220ms ease, transform 220ms ease;
      }
      .pu-frame.clean-space .pu-dock-wrap { opacity: 0; transform: translateY(20px); pointer-events: none; }

      .pu-live-strip {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
      }
      .pu-strip-pill {
        display: inline-flex; align-items: center; gap: 7px;
        padding: 7px 11px; border-radius: 14px;
        background: rgba(8, 15, 34, 0.62);
        border: 1px solid rgba(186, 230, 253, 0.18);
        color: #f8fafc; font-size: 0.76rem; font-weight: 800;
        backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
      }
      .pu-plus1-btn {
        border: none; border-radius: 8px; padding: 4px 9px;
        background: #3b82f6; color: #fff; font-family: inherit;
        font-size: 0.74rem; font-weight: 800; cursor: pointer;
      }
      .pu-plus1-btn:active { transform: scale(0.94); }

      .pu-panel {
        border-radius: 22px; padding: 12px;
        background: rgba(8, 15, 34, 0.64);
        border: 1px solid rgba(186, 230, 253, 0.18);
        backdrop-filter: blur(20px) saturate(1.3); -webkit-backdrop-filter: blur(20px) saturate(1.3);
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45);
      }
      .pu-tabs {
        display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 10px;
      }
      .pu-tab {
        min-height: 36px; border-radius: 11px; border: 1px solid transparent;
        background: rgba(255, 255, 255, 0.06); color: #94a3b8;
        font-family: inherit; font-size: 0.78rem; font-weight: 800; cursor: pointer;
        transition: background-color 160ms ease, color 160ms ease;
      }
      .pu-tab.active {
        background: rgba(59, 130, 246, 0.28); border-color: rgba(147, 197, 253, 0.35); color: #f8fafc;
      }

      .pu-app-grid {
        display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;
      }
      .pu-app-tile {
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
        min-height: 60px; padding: 7px 4px; border-radius: 14px;
        border: 1px solid rgba(255, 255, 255, 0.1);
        background: rgba(255, 255, 255, 0.06);
        color: #f1f5f9; font-family: inherit; font-size: 0.69rem; font-weight: 700;
        cursor: pointer; text-align: center;
        transition: transform 160ms ease, background-color 160ms ease;
      }
      .pu-app-tile:active { transform: scale(0.94); background: rgba(59, 130, 246, 0.25); }
      .pu-app-tile.is-active { background: rgba(59, 130, 246, 0.35); border-color: rgba(147, 197, 253, 0.5); }
      .pu-app-ico { font-size: 1.25rem; line-height: 1; }

      .pu-cosmos-grid {
        display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px;
      }
      .pu-cosmos-btn {
        display: flex; align-items: center; gap: 9px;
        min-height: 48px; padding: 8px 11px; border-radius: 14px;
        border: 1px solid rgba(255, 255, 255, 0.12);
        background: rgba(255, 255, 255, 0.07);
        color: #f8fafc; font-family: inherit; font-size: 0.78rem; font-weight: 700;
        cursor: pointer; text-align: left;
        transition: transform 160ms ease, background-color 160ms ease;
      }
      .pu-cosmos-btn:active { transform: scale(0.96); }
      .pu-cosmos-btn.is-active { background: rgba(59, 130, 246, 0.38); border-color: rgba(147, 197, 253, 0.55); }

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
        <!-- Phase 1: 9:16 Portal Arrival Video -->
        <div class="pu-video-layer" id="puVideoLayer">
          <video id="puIntroVideo" class="pu-intro-video" muted playsinline webkit-playsinline preload="none"></video>
          <button type="button" class="pu-skip-btn" onclick="PocketUniverse.skipVideo()">Пропустить ›</button>
        </div>

        <!-- Phase 2: Living Rotating Photorealistic Earth Canvas -->
        <canvas id="puCanvas" class="pu-canvas"></canvas>

        <!-- Phase 3: Floating Glass UI around Earth -->
        <div class="pu-ui-layer" id="puUiLayer">
          <div class="pu-top">
            <div class="pu-clock-pill">
              <span class="pu-clock-t" id="puClockTime">00:00</span>
              <span class="pu-clock-s" id="puClockSub">Земля • Рассвет</span>
            </div>
            <div class="pu-top-btns">
              <button type="button" id="puCleanBtn" class="pu-ico-btn" onclick="PocketUniverse.toggleCleanSpace()" title="Чистый космос (скрыть кнопки)">👁️</button>
              <button type="button" class="pu-ico-btn" onclick="PocketUniverse.replayIntro()" title="Повторить анимацию портала">🎬</button>
              <button type="button" id="puSoundBtn" class="pu-ico-btn" onclick="PocketUniverse.toggleSound()" title="Звук">🔊</button>
              <button type="button" class="pu-ico-btn" onclick="PocketUniverse.close()" aria-label="Закрыть">✕</button>
            </div>
          </div>

          <div class="pu-mid-hud" id="puMidHud"></div>

          <div class="pu-dock-wrap" id="puDockWrap">
            <div class="pu-live-strip">
              <div class="pu-strip-pill">
                <span>📘</span>
                <span id="puMathStatLbl">0 / 45</span>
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
                <button type="button" class="pu-tab" id="puTabCosmos" onclick="PocketUniverse.setDockTab('cosmos')">Космос и фичи</button>
              </div>
              <div id="puDockBody"></div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(bd);

    canvas = document.getElementById('puCanvas');
    ctx = canvas.getContext('2d');
    bindPointerEvents();
    bindVideoEvents();
  }

  function bindVideoEvents() {
    const vid = document.getElementById('puIntroVideo');
    if (!vid || vid.__puBound) return;
    vid.__puBound = true;

    vid.addEventListener('timeupdate', () => {
      if (phase === 'video' && vid.duration > 1 && (vid.duration - vid.currentTime) <= 0.28) {
        enterEarthPhase();
      }
    });
    vid.addEventListener('ended', () => {
      if (phase === 'video') enterEarthPhase();
    });
    vid.addEventListener('error', () => {
      if (phase === 'video') enterEarthPhase();
    });
  }

  function resizeCanvas() {
    if (!canvas) return;
    const frame = document.getElementById('puFrame');
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    width = Math.max(280, Math.round(rect.width || window.innerWidth));
    height = Math.max(480, Math.round(rect.height || window.innerHeight));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }

  function getEarthCenterY() {
    if (cleanSpace || subMode === 'game' || subMode === 'breath') return height * 0.46;
    return height * 0.36;
  }

  function getEarthRadius() {
    const base = Math.min(width * 0.37, height * 0.21);
    return (cleanSpace || subMode === 'breath') ? base * 1.15 : base;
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

      if (subMode === 'game') {
        if (game.over) startGame();
        else updateGameTarget(p.x, p.y);
      }
    });

    canvas.addEventListener('pointermove', (ev) => {
      if (!dragging) return;
      const p = getCanvasPos(ev);
      const dx = p.x - lastPointerX;
      const dy = p.y - lastPointerY;
      lastPointerX = p.x;
      lastPointerY = p.y;
      if (Math.hypot(p.x - pointerStartX, p.y - pointerStartY) > 6) pointerMoved = true;

      if (subMode === 'game') {
        updateGameTarget(p.x, p.y);
      } else {
        rotY += dx * 0.0085;
        rotX = Math.max(-0.55, Math.min(0.55, rotX + dy * 0.006));
        velY = dx * 0.0038;
        velX = dy * 0.0025;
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
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', () => { dragging = false; });
  }

  function handleSpaceTap(px, py) {
    const cx = width * 0.5;
    const cy = getEarthCenterY();
    const r = getEarthRadius();
    if (Math.hypot(px - cx, py - cy) < r * 1.05) {
      velY += 0.032;
      pulses.push({ x: cx, y: cy, r: r * 0.9, maxR: r * 1.48, alpha: 0.72, color: LIGHTING_MODES[lightIdx].atmo });
      playChime(392, 0.22);
      return;
    }

    // Light closest star or spawn shooting star
    let best = null, bestD = 38;
    for (const s of stars) {
      const sx = s.nx * width;
      const sy = s.ny * height;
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
    const y = startY != null ? startY : Math.random() * height * 0.45;
    const dir = x < width * 0.5 ? 1 : -1;
    meteors.push({
      x, y,
      vx: dir * (5 + Math.random() * 4),
      vy: 1.5 + Math.random() * 2.5,
      life: 1
    });
  }

  function triggerMeteorShower() {
    for (let i = 0; i < 8; i++) {
      setTimeout(() => { if (isOpen) spawnMeteor(); }, i * 160);
    }
    playChime(783.99, 0.25);
  }

  /* ---------------- Mini-Game: «Проведи спутник через кольцо» ---------------- */
  function startGame() {
    subMode = 'game';
    cleanSpace = false;
    game.over = false;
    game.score = 0;
    game.streak = 0;
    game.lives = 3;
    game.satX = 0; game.satY = -0.1;
    game.targetX = 0; game.targetY = -0.1;
    game.trail = [];
    game.rings = [];
    game.spawnTimer = 0.25;
    game.bannerText = 'Веди спутник через кольца!';
    game.bannerAlpha = 1;
    renderDockBody();
    updateHud();
  }

  function stopSubModes() {
    subMode = 'hub';
    renderDockBody();
    updateHud();
  }

  function toggleBreathMode() {
    if (subMode === 'breath') {
      subMode = 'hub';
    } else {
      subMode = 'breath';
      breathElapsed = 0;
    }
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
      game.rings.push({
        x: (Math.random() - 0.5) * 1.08,
        y: -0.45 + Math.random() * 0.65,
        z: 3.6,
        radius: 0.23,
        passed: false,
        missed: false
      });
      game.spawnTimer = Math.max(0.85, 1.5 - Math.min(0.5, game.score * 0.025));
    }

    const speed = 1.45 + Math.min(1.3, game.score * 0.05);
    for (const r of game.rings) {
      const prevZ = r.z;
      r.z -= dt * speed;
      if (!r.passed && !r.missed && prevZ >= 1.0 && r.z < 1.0) {
        const dist = Math.hypot(game.satX - r.x, game.satY - r.y);
        if (dist <= r.radius + 0.1) {
          r.passed = true;
          game.score++;
          game.streak++;
          if (game.score > game.best) {
            game.best = game.score;
            try { localStorage.setItem(LS_BEST, String(game.best)); } catch (e) {}
          }
          pulses.push({ x: satPx, y: satPy, r: 8, maxR: 50, alpha: 0.9, color: 'rgba(52,211,153,0.9)' });
          playChime(523 + Math.min(480, game.streak * 45), 0.15);
          updateHud();
        } else {
          r.missed = true;
          game.streak = 0;
          game.lives--;
          playChime(190, 0.24);
          if (game.lives <= 0) {
            game.over = true;
            game.bannerText = `Финиш! Счёт: ${game.score} • Нажми на космос`;
            game.bannerAlpha = 1;
          }
          updateHud();
        }
      }
    }
    game.rings = game.rings.filter((r) => r.z > 0.22);
  }

  /* ---------------- Render Living Earth Scene ---------------- */
  function drawBackground(ts) {
    if (nebulaBgCanvas) {
      // Cover fit with slow subtle cosmic drift
      const scale = Math.max(width / nebulaBgCanvas.width, height / nebulaBgCanvas.height) * 1.08;
      const dw = nebulaBgCanvas.width * scale;
      const dh = nebulaBgCanvas.height * scale;
      const driftX = reducedMotion() ? 0 : Math.sin(ts * 0.00025) * 10;
      const driftY = reducedMotion() ? 0 : Math.cos(ts * 0.0002) * 8;
      ctx.drawImage(nebulaBgCanvas, (width - dw) / 2 + driftX, (height - dh) / 2 + driftY, dw, dh);
    } else {
      const g = ctx.createRadialGradient(width * 0.5, height * 0.4, 20, width * 0.5, height * 0.5, height * 0.7);
      g.addColorStop(0, '#101d3c');
      g.addColorStop(1, '#030612');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    }

    // Constellations
    if (litStarIds.length >= 2 && subMode !== 'game') {
      ctx.save();
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      litStarIds.forEach((id, i) => {
        const st = stars.find((x) => x.id === id);
        if (!st) return;
        const sx = st.nx * width;
        const sy = st.ny * height;
        if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      });
      ctx.stroke();
      ctx.restore();
    }

    // Twinkling stars
    for (const s of stars) {
      const sx = s.nx * width;
      const sy = s.ny * height;
      const tw = reducedMotion() ? 0.85 : (0.45 + 0.55 * Math.sin(ts * 0.0022 + s.phase));
      ctx.fillStyle = s.lit
        ? `hsla(${s.hue}, 95%, 82%, 0.98)`
        : `hsla(${s.hue}, 70%, 92%, ${(0.25 + 0.65 * tw).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.lit ? s.size * 1.85 : s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Meteors
    for (const m of meteors) {
      ctx.save();
      const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 8, m.y - m.vy * 8);
      grad.addColorStop(0, `rgba(224, 242, 254, ${Math.max(0, m.life)})`);
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * 8, m.y - m.vy * 8);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawLivingEarth(ts) {
    const cx = width * 0.5;
    const cy = getEarthCenterY();
    const r = getEarthRadius();
    const light = LIGHTING_MODES[lightIdx];

    // Breathing halo if breath mode is active
    if (subMode === 'breath') {
      const cycle = breathElapsed % 12; // 0-4 inhale, 4-8 hold, 8-12 exhale
      let k = 0;
      if (cycle < 4) k = cycle / 4;
      else if (cycle < 8) k = 1;
      else k = 1 - (cycle - 8) / 4;
      const haloR = r * (1.12 + k * 0.42);
      const bGrad = ctx.createRadialGradient(cx, cy, r * 0.95, cx, cy, haloR);
      bGrad.addColorStop(0, 'rgba(45, 212, 191, 0.35)');
      bGrad.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Back half of delicate satellite orbit ellipse
    if (subMode === 'hub') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.22);
      ctx.scale(1, 0.32);
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.48, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Outer atmospheric blue halo
    const atmoGrad = ctx.createRadialGradient(cx, cy, r * 0.88, cx, cy, r * 1.28);
    atmoGrad.addColorStop(0, light.atmo);
    atmoGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = atmoGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.28, 0, Math.PI * 2);
    ctx.fill();

    // Clipped Photorealistic Rotating Earth Sphere!
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    if (earthTexCanvas) {
      // Continuously scroll the real Earth texture horizontally across the sphere!
      const texW = earthTexCanvas.width; // 2*sq
      const drawW = r * 4.0;             // 2 full diameters wide
      const drawH = r * 2.18;
      let offX = ((rotY / (Math.PI * 2)) % 1) * drawW;
      if (offX < 0) offX += drawW;
      const offY = cy - drawH * 0.5 + rotX * r * 0.45;

      // Draw wrapped copies so spin is 100% seamless forever
      const startX = cx - r - offX;
      ctx.drawImage(earthTexCanvas, startX, offY, drawW, drawH);
      ctx.drawImage(earthTexCanvas, startX + drawW, offY, drawW, drawH);
      ctx.drawImage(earthTexCanvas, startX - drawW, offY, drawW, drawH);

      // Subtle faster-drifting upper atmospheric cloud shimmer for real 3D parallax
      ctx.globalAlpha = 0.14;
      let cOffX = (((rotY + cloudOffset) / (Math.PI * 2)) % 1) * drawW;
      if (cOffX < 0) cOffX += drawW;
      ctx.drawImage(earthTexCanvas, cx - r - cOffX, offY - 4, drawW, drawH);
      ctx.drawImage(earthTexCanvas, cx - r - cOffX + drawW, offY - 4, drawW, drawH);
      ctx.globalAlpha = 1;
    } else {
      const fb = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
      fb.addColorStop(0, '#38bdf8');
      fb.addColorStop(0.6, '#1d4ed8');
      fb.addColorStop(1, '#071026');
      ctx.fillStyle = fb;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }

    // 3D Spherical shading + Night-side shadow terminator
    const termGrad = ctx.createRadialGradient(cx - r * 0.36, cy - r * 0.25, r * 0.15, cx + r * 0.22, cy + r * 0.18, r * 1.12);
    termGrad.addColorStop(0, 'rgba(255, 255, 255, 0.10)');
    termGrad.addColorStop(0.54, 'rgba(0, 0, 0, 0.04)');
    termGrad.addColorStop(0.84, `rgba(3, 8, 22, ${(light.nightAlpha * 0.85).toFixed(2)})`);
    termGrad.addColorStop(1, `rgba(2, 5, 14, ${light.nightAlpha})`);
    ctx.fillStyle = termGrad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Night-side warm golden city lights (visible on the shadowed right hemisphere!)
    const lightIntensity = light.id === 'night' ? 0.95 : 0.45;
    for (const c of cityLights) {
      const lon = c.lon + rotY;
      const x3 = Math.cos(c.lat) * Math.sin(lon);
      const y3 = Math.sin(c.lat);
      const z3 = Math.cos(c.lat) * Math.cos(lon);
      if (z3 <= 0.08 || x3 < 0.18) continue; // Only on visible right-side night crescent
      const px = cx + x3 * r;
      const py = cy - y3 * r;
      const tw = 0.55 + 0.45 * Math.sin(ts * 0.004 + c.twinkle);
      ctx.fillStyle = `rgba(253, 224, 71, ${(tw * lightIntensity * Math.min(1, (x3 - 0.18) * 2.2)).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, c.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Aurora Borealis shimmer near the north pole in Aurora mode
    if (light.aurora) {
      const aGrad = ctx.createRadialGradient(cx - r * 0.05, cy - r * 0.72, 4, cx, cy - r * 0.66, r * 0.55);
      const pulse = 0.42 + 0.18 * Math.sin(ts * 0.0025);
      aGrad.addColorStop(0, `rgba(52, 211, 153, ${pulse.toFixed(2)})`);
      aGrad.addColorStop(0.55, `rgba(34, 211, 238, ${(pulse * 0.5).toFixed(2)})`);
      aGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aGrad;
      ctx.fillRect(cx - r, cy - r, r * 2, r);
    }

    // Crisp Fresnel inner atmospheric rim
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.34)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 1.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();

    // Signature golden sunrise flare on the right edge (matching user's Earth photo!)
    const flareX = cx + r * 0.99;
    const flareY = cy + r * 0.06;
    const flareGrad = ctx.createRadialGradient(flareX, flareY, 1, flareX, flareY, r * 0.42);
    flareGrad.addColorStop(0, light.rim);
    flareGrad.addColorStop(0.35, light.rim.replace(/[\d.]+\)$/, '0.32)'));
    flareGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = flareGrad;
    ctx.beginPath();
    ctx.arc(flareX, flareY, r * 0.42, 0, Math.PI * 2);
    ctx.fill();

    // Front half of satellite orbit + tiny orbiting satellite
    if (subMode === 'hub') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.22);
      ctx.scale(1, 0.32);
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.24)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.48, 0, Math.PI);
      ctx.stroke();
      ctx.restore();

      const sx = cx + Math.cos(satOrbitAngle) * r * 1.48 * Math.cos(-0.22) - Math.sin(satOrbitAngle) * r * 1.48 * 0.32 * Math.sin(-0.22);
      const sy = cy + Math.cos(satOrbitAngle) * r * 1.48 * Math.sin(-0.22) + Math.sin(satOrbitAngle) * r * 1.48 * 0.32 * Math.cos(-0.22);
      if (Math.sin(satOrbitAngle) > -0.15) {
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.arc(sx, sy, 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.5)';
        ctx.beginPath();
        ctx.arc(sx, sy, 7.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawGameOverlay() {
    const sorted = [...game.rings].sort((a, b) => b.z - a.z);
    for (const r of sorted) {
      const sc = 1 / Math.max(0.25, r.z);
      const sx = width * (0.5 + r.x * 0.44 * sc);
      const sy = height * (0.44 + r.y * 0.36 * sc);
      const rad = Math.min(width, height) * r.radius * sc;
      const al = Math.min(1, Math.max(0.16, (3.8 - r.z) / 2.2));
      ctx.save();
      ctx.strokeStyle = r.passed ? `rgba(52,211,153,${al})` : (r.missed ? `rgba(248,113,113,${al * 0.7})` : `rgba(56,189,248,${al})`);
      ctx.lineWidth = Math.max(2, 5 * sc);
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 1; i < game.trail.length; i++) {
      const a = game.trail[i - 1], b = game.trail[i];
      if (b.life <= 0) continue;
      ctx.strokeStyle = `rgba(96,165,250,${(Math.max(0, b.life) * 0.6).toFixed(2)})`;
      ctx.lineWidth = Math.max(1, i * 0.35);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    const satPx = width * (0.5 + game.satX * 0.44);
    const satPy = height * (0.44 + game.satY * 0.36);
    ctx.save();
    ctx.translate(satPx, satPy);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-15, -3.5, 9, 7);
    ctx.fillRect(6, -3.5, 9, 7);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath(); ctx.arc(0, 0, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    if (game.bannerAlpha > 0.02 || game.over) {
      ctx.save();
      ctx.fillStyle = 'rgba(7, 13, 31, 0.78)';
      const bw = Math.min(width - 32, 300), bh = 40;
      const bx = (width - bw) / 2, by = height * 0.58;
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

    if (!dragging && !reducedMotion()) {
      rotY += velY;
      velY = velY * 0.965 + 0.0022 * 0.035;
      rotX *= 0.96;
      velX *= 0.92;
      cloudOffset += dt * 0.045;
      satOrbitAngle += dt * 0.42;
    }

    if (subMode === 'breath') {
      breathElapsed += dt;
      updateHud();
    } else if (subMode === 'game') {
      updateGame(dt);
    }

    for (const p of pulses) {
      p.r += (p.maxR - p.r) * Math.min(1, dt * 7.5);
      p.alpha -= dt * 1.65;
    }
    pulses = pulses.filter((p) => p.alpha > 0.02);

    for (const m of meteors) {
      m.x += m.vx; m.y += m.vy; m.life -= dt * 1.45;
    }
    meteors = meteors.filter((m) => m.life > 0);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    drawBackground(ts);
    drawLivingEarth(ts);
    if (subMode === 'game') drawGameOverlay();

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

  /* ---------------- UI State & Dock Rendering ---------------- */
  function updateClock() {
    const now = new Date();
    const hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const t = document.getElementById('puClockTime');
    const s = document.getElementById('puClockSub');
    if (t) t.textContent = hm;
    if (s) s.textContent = `Земля • ${LIGHTING_MODES[lightIdx].label}`;
  }

  function updateHud() {
    const hud = document.getElementById('puMidHud');
    if (!hud) return;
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
          <button type="button" class="pu-cosmos-btn" onclick="PocketUniverse.cycleLighting()">
            <span>🌓</span><span>Свет: ${esc(LIGHTING_MODES[lightIdx].label)}</span>
          </button>
          <button type="button" class="pu-cosmos-btn" onclick="PocketUniverse.meteorShower()">
            <span>🌠</span><span>Звездопад</span>
          </button>
        </div>
      `;
    }
    refreshDockStats();
    updateClock();
  }

  /* ---------------- Lifecycle: Video 9:16 -> Living Earth ---------------- */
  function startRenderLoop() {
    resizeCanvas();
    cancelAnimationFrame(rafId);
    lastTs = 0;
    rafId = requestAnimationFrame(frame);
  }

  function enterEarthPhase() {
    if (!isOpen) return;
    phase = 'earth';
    const vLayer = document.getElementById('puVideoLayer');
    const vid = document.getElementById('puIntroVideo');
    const ui = document.getElementById('puUiLayer');
    if (vLayer) vLayer.classList.add('hidden');
    if (vid) setTimeout(() => { try { vid.pause(); } catch (e) {} }, 420);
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

    if (!videoSrcAttached) {
      vid.src = './portal_intro.mp4';
      videoSrcAttached = true;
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

  let clockTimer = null;

  function open() {
    ensureDom();
    loadEarthImageLazy();
    if (!stars.length) initParticles();
    isOpen = true;
    subMode = 'hub';
    cleanSpace = false;
    document.getElementById('puBackdrop')?.classList.add('open');
    setPortalOrbActive(true);
    startRenderLoop();
    playIntroVideo();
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
    const vid = document.getElementById('puIntroVideo');
    if (vid) { try { vid.pause(); } catch (e) {} }
    document.getElementById('puBackdrop')?.classList.remove('open');
    setPortalOrbActive(false);
  }

  window.addEventListener('resize', () => {
    if (isOpen) resizeCanvas();
  });

  window.PocketUniverse = {
    open,
    close,
    toggle: () => (isOpen ? close() : open()),
    skipVideo: enterEarthPhase,
    replayIntro: () => { if (isOpen) { subMode = 'hub'; cleanSpace = false; playIntroVideo(); } },
    setDockTab: (t) => { dockTab = t; renderDockBody(); },
    toggleCleanSpace: () => { cleanSpace = !cleanSpace; renderDockBody(); },
    toggleSound: () => { soundOn = !soundOn; renderDockBody(); },
    toggleGame: () => { if (subMode === 'game') stopSubModes(); else startGame(); },
    toggleBreath: toggleBreathMode,
    cycleLighting: () => { lightIdx = (lightIdx + 1) % LIGHTING_MODES.length; updateClock(); renderDockBody(); playChime(523.25, 0.16); },
    meteorShower: triggerMeteorShower,
    quickAddMath: quickAddMathOne,
    toggleMusic: togglePortalMusic,
    openApp: openSectionFromPortal,
    openShortcut: openUserShortcut
  };
})();
