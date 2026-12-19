(function (global) {
  'use strict';

  var E = global.StudySprintEngine;
  var S = global.StudySprintSVGs;
  if (!E || !S) {
    if (global.console && typeof global.console.error === 'function') {
      global.console.error('[StudySprintApp] Required module missing (engine.js / svg-assets.js).');
    }
    return;
  }

  // ---------------------------------------------------------------------------
  // Constants & Configuration
  // ---------------------------------------------------------------------------

  var ENTRANCE_SESSION_KEY = 'studysprint_entered_v1';

  var WALLPAPERS = [
    { id: 'tahoe-mist', name: 'Tahoe Mist', polarity: 'light', themeColor: '#e6eef7' },
    { id: 'sonoma-dawn', name: 'Sonoma Dawn', polarity: 'light', themeColor: '#f5ede6' },
    { id: 'sequoia-dusk', name: 'Sequoia Dusk', polarity: 'dark', themeColor: '#10161d' },
    { id: 'obsidian-prism', name: 'Obsidian Prism', polarity: 'dark', themeColor: '#0b0e14' },
    { id: 'arctic-silk', name: 'Arctic Silk', polarity: 'light', themeColor: '#edf4f8' },
    { id: 'midnight-aurora', name: 'Midnight Aurora', polarity: 'dark', themeColor: '#08121a' },
    { id: 'kyoto-paper', name: 'Kyoto Paper', polarity: 'light', themeColor: '#f2eee5' },
    { id: 'solar-flare', name: 'Solar Flare', polarity: 'dark', themeColor: '#16100e' },
    { id: 'monochrome-noir', name: 'Monochrome Noir', polarity: 'dark', themeColor: '#0d0e11' }
  ];

  var WALLPAPER_MAP = Object.create(null);
  for (var wi = 0; wi < WALLPAPERS.length; wi++) {
    WALLPAPER_MAP[WALLPAPERS[wi].id] = WALLPAPERS[wi];
  }

  var DESK_SURFACE_SWATCHES = [
    { id: 'obsidian', label: 'Obsidian', hex: '#17191e' },
    { id: 'walnut', label: 'Walnut', hex: '#3e2f24' },
    { id: 'ash', label: 'Ash', hex: '#d6d1c8' },
    { id: 'porcelain', label: 'Porcelain', hex: '#eef1f5' }
  ];

  var CONFIDENCE_LABELS = {
    1: 'Lost',
    2: 'Shaky',
    3: 'Okay',
    4: 'Solid',
    5: 'Mastered'
  };

  var STUDY_THOUGHTS = Object.freeze([
    'Clarity beats intensity. One focused hour understood deeply outlasts four hours skimmed.',
    'Confusion is not failure—it is the exact place where learning begins.',
    'You do not rise to the size of your syllabus; you rise to the rhythm of your daily sessions.',
    'What gets measured gets mastered. Track the quiet hours nobody sees.',
    'The hardest part of studying is never the chapter—it is opening the page.',
    'Weak subjects stay weak only because they are avoided. Face the lowest score first.',
    'Small, unremarkable sessions compound into unshakeable command.',
    'Re-reading creates the illusion of knowing; recalling from memory builds real grasp.',
    'Protect your attention like oxygen—every context switch taxes the mind.',
    'Consistency on ordinary days turns exam week from panic into review.',
    'Understand the principle once, and you won’t have to memorize a hundred exceptions.',
    'Momentum does not arrive before you start; it arrives ten minutes after.',
    'A short honest session today beats a perfect five-hour plan reserved for tomorrow.',
    'Slow down on the concepts that feel shaky—speed follows depth, never the reverse.',
    'Discipline is simply keeping the promise you made to yourself when you were calm.',
    'Every question you struggle through today is one less surprise when it counts.',
    'Rest is part of retention; study hard when the timer runs, step away when it ends.',
    'Curiosity turns obligation into craft. Ask why before memorizing what.',
    'Progress rarely announces itself—you notice it only when hard problems suddenly feel familiar.',
    'Don’t wait for the mood to study; let the first five minutes build the mood.',
    'Teach a concept aloud in plain words—where you hesitate is where to revise.',
    'The gap between knowing and guessing is closed by deliberate practice.',
    'Guard the first hour of focus; it sets the standard for the rest of your day.',
    'Mistakes caught in practice are gifts paid forward to your future self.',
    'Mastery is quiet. It looks like returning to the same desk, one clean sprint at a time.',
    'Compare yourself only to what you understood yesterday.',
    'Structure frees the mind—when your plan is clear, your energy goes purely into thinking.',
    'Finish what you start, even if it is only twenty-five uninterrupted minutes.',
    'Depth is a superpower in a distracted world. Stay with one problem until it yields.',
    'Hard chapters are just unfamiliar languages; stay with them long enough and they become fluent.',
    'Show up, lock in, log honestly, and let the numbers prove what you are capable of.'
  ]);

  var LP_STEP_SUBTITLES = {
    1: 'Step 1 of 4 · Daily briefing',
    2: 'Step 2 of 4 · Pick your focus',
    3: 'Step 3 of 4 · Run a focus sprint',
    4: 'Step 4 of 4 · Rate grasp & seal'
  };

  var RING_CIRCUMFERENCE = 2 * Math.PI * 25;
  var HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
  var EXIT_DURATION_MS = 160;
  var MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  var mobileMQ = global.matchMedia ? global.matchMedia('(max-width: 639px)') : null;

  // ---------------------------------------------------------------------------
  // UI State
  // ---------------------------------------------------------------------------

  var initSettings = E.getState().settings;
  var ui = {
    activeView: 'pulse',
    chartScope: '7d',
    filters: { search: '', subject: 'ALL', fromDate: '', toDate: '' },
    quickLog: { editId: null, confidence: 3, addToCourseKit: true, isSubmitting: false },
    courseKit: { selectedColor: E.APPLE_COLORS[0] },
    studioTab: 'appearance',
    chrono: {
      mode: 'countdown',
      durationMinutes: initSettings.defaultMinutes || 25,
      face: initSettings.timerFace || 'digital',
      subject: '',
      topic: '',
      chimeFiredStartMs: null
    },
    launchpad: {
      step: 1,
      subject: '',
      topic: '',
      addToCourseKit: true,
      durationMinutes: initSettings.defaultMinutes || 25,
      face: initSettings.timerFace || 'digital',
      confidence: 3,
      loggedMinutes: initSettings.defaultMinutes || 25
    },
    openModalStack: [],
    modalExitTimers: Object.create(null),
    lastFocused: Object.create(null),
    liveTimerInterval: null,
    timerRAF: null,
    activeToast: null,
    toastTimer: null,
    latestCoach: null,
    deskPointerBound: false,
    deskZoomTimer: null,
    thoughtIndex: (new Date().getDate() - 1) % STUDY_THOUGHTS.length,
    audioCtx: null
  };

  // ---------------------------------------------------------------------------
  // DOM Cache
  // ---------------------------------------------------------------------------

  var dom = {};

  function cacheDOM() {
    var ids = [
      'meta-theme-color',
      'desk-entrance-root',
      'desk-entrance-stage',
      'desk-svg-host',
      'desk-thought-text',
      'desk-thought-cycle',
      'desk-start-btn',
      'brand-mark',
      'status-progress-pill',
      'status-progress-text',
      'status-progress-fill',
      'live-timer-pill',
      'live-timer-label',
      'live-timer-time',
      'status-horizon-pill',
      'status-horizon-icon',
      'status-horizon-text',
      'status-desk-replay-btn',
      'status-faq-btn',
      'status-alert-btn',
      'status-alert-icon',
      'status-alert-badge',
      'workspace-primary',
      'view-pulse',
      'view-chronicle',
      'chrono-panel-root',
      'chrono-mode-tabs',
      'chrono-face-tabs',
      'chrono-state-pill',
      'chrono-face-stage',
      'chrono-toggle-btn',
      'chrono-toggle-icon',
      'chrono-toggle-label',
      'chrono-reset-btn',
      'chrono-finish-btn',
      'chrono-duration-group',
      'chrono-custom-minutes',
      'chrono-subject',
      'chrono-kit-chips',
      'chrono-topic',
      'pulse-quick-log-btn',
      'focus-radar',
      'alerts-container',
      'coach-duration',
      'coach-title',
      'coach-body',
      'coach-reason',
      'coach-log-btn',
      'kpi-hours-value',
      'kpi-sessions-meta',
      'kpi-goal-tag',
      'kpi-ring-arc',
      'kpi-ring-pct',
      'kpi-goal-remaining',
      'kpi-goal-progressbar',
      'kpi-goal-fill',
      'kpi-pace-copy',
      'kpi-weakest-main',
      'kpi-weakest-meta',
      'kpi-streak-value',
      'kpi-streak-meta',
      'chart-scope-tabs',
      'subject-chart-body',
      'chronicle-count-pill',
      'chr-search',
      'chr-search-clear',
      'chr-subject',
      'chr-from',
      'chr-to',
      'chr-clear-filters',
      'chronicle-list',
      'toast-region',
      'quick-log-modal',
      'ql-title',
      'ql-subtitle',
      'quick-log-form',
      'ql-date',
      'ql-minutes',
      'ql-subject',
      'ql-topic',
      'ql-err-date',
      'ql-err-minutes',
      'ql-err-subject',
      'ql-err-topic',
      'ql-err-confidence',
      'ql-kit-chips',
      'ql-kit-prompt',
      'ql-kit-prompt-text',
      'ql-kit-choice',
      'ql-confidence-selector',
      'ql-submit-btn',
      'course-kit-modal',
      'course-kit-form',
      'ck-name-input',
      'ck-color-swatches',
      'ck-err-name',
      'ck-list',
      'studio-modal',
      'studio-tabs',
      'setting-theme-group',
      'setting-glass-group',
      'setting-reduced-motion',
      'wallpaper-grid',
      'goal-form',
      'setting-goal-input',
      'err-weekly-goal',
      'horizon-form',
      'setting-horizon-name',
      'setting-horizon-date',
      'horizon-clear-btn',
      'err-horizon',
      'btn-load-sample',
      'btn-export-json',
      'btn-export-csv',
      'btn-clear-all-trigger',
      'clear-all-confirm',
      'btn-clear-all-cancel',
      'btn-clear-all-confirm',
      'studio-desk-customizer-root',
      'studio-timers-root',
      'launchpad-modal-root',
      'lp-subtitle',
      'lp-dots',
      'lp-step-1',
      'lp-step-2',
      'lp-step-3',
      'lp-step-4',
      'lp-coach-banner',
      'lp-subject',
      'lp-err-subject',
      'lp-kit-chips',
      'lp-kit-prompt',
      'lp-kit-prompt-text',
      'lp-kit-choice',
      'lp-topic',
      'lp-custom-minutes',
      'lp-face-tabs',
      'lp-face-stage',
      'lp-sprint-toggle-btn',
      'lp-sprint-toggle-icon',
      'lp-sprint-toggle-label',
      'lp-already-studied-btn',
      'lp-summary-card',
      'lp-seal-date',
      'lp-err-date',
      'lp-seal-minutes',
      'lp-err-minutes',
      'lp-confidence-selector',
      'lp-back-btn',
      'lp-next-btn',
      'lp-next-label',
      'lp-next-icon'
    ];
    for (var i = 0; i < ids.length; i++) {
      dom[ids[i]] = document.getElementById(ids[i]);
    }
  }

  // ---------------------------------------------------------------------------
  // Formatting & Safety Helpers
  // ---------------------------------------------------------------------------

  function safeHex(color) {
    return typeof color === 'string' && HEX_COLOR_RE.test(color) ? color : '#007AFF';
  }

  function isMobileViewport() {
    return mobileMQ ? mobileMQ.matches : global.innerWidth < 640;
  }

  function formatHours(hours) {
    var num = typeof hours === 'number' && isFinite(hours) ? hours : 0;
    var clean = Math.round(num * 100) / 100;
    return clean + (clean === 1 ? ' hr' : ' hrs');
  }

  function formatCompactDuration(minutes) {
    var m = Math.round((typeof minutes === 'number' && isFinite(minutes) ? minutes : 0) * 100) / 100;
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60);
    var rem = Math.round((m - h * 60) * 100) / 100;
    return rem === 0 ? h + 'h' : h + 'h ' + rem + 'm';
  }

  function formatSessionDate(dateStr) {
    if (typeof dateStr !== 'string') return '';
    var today = E.getTodayISO();
    if (dateStr === today) return 'Today';
    if (dateStr === E.addDaysISO(today, -1)) return 'Yesterday';
    var parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
    if (!parts) return dateStr;
    var m = parseInt(parts[2], 10) - 1;
    if (m < 0 || m > 11) return dateStr;
    return parseInt(parts[3], 10) + ' ' + MONTH_NAMES[m] + ' ' + parts[1];
  }

  function formatClockSeconds(totalSeconds) {
    var s = Math.max(0, Math.floor(typeof totalSeconds === 'number' && isFinite(totalSeconds) ? totalSeconds : 0));
    var hrs = Math.floor(s / 3600);
    var mins = Math.floor((s % 3600) / 60);
    var secs = s % 60;
    var mm = mins < 10 ? '0' + mins : String(mins);
    var ss = secs < 10 ? '0' + secs : String(secs);
    if (hrs > 0) return (hrs < 10 ? '0' + hrs : String(hrs)) + ':' + mm + ':' + ss;
    return mm + ':' + ss;
  }

  function formatMasteryAvg(val) {
    return (typeof val === 'number' && isFinite(val) ? val : 0).toFixed(1) + ' / 5';
  }

  function clampMasteryClass(val) {
    var r = Math.round(typeof val === 'number' && isFinite(val) ? val : 3);
    return 'mastery-' + Math.max(1, Math.min(5, r));
  }

  function pluralize(count, singular, plural) {
    return count === 1 ? singular : (plural || singular + 's');
  }

  function isTypingTarget(el) {
    if (!el) return false;
    var tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
  }

  function prefersReducedMotionActive() {
    var st = E.getState().settings;
    if (st && st.reducedMotion) return true;
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // ---------------------------------------------------------------------------
  // Web Audio API Synthesized Glass Marimba Chime (zero external MP3)
  // ---------------------------------------------------------------------------

  function playChime(force) {
    var settings = E.getState().settings;
    if (!force && !settings.chimeEnabled) return;
    try {
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;
      if (!ui.audioCtx) ui.audioCtx = new AudioCtx();
      var ctx = ui.audioCtx;
      if (ctx.state === 'suspended') ctx.resume();

      var now = ctx.currentTime;
      var notes = [523.25, 659.25, 783.99]; // C5, E5, G5 glass marimba triad
      for (var i = 0; i < notes.length; i++) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[i], now + i * 0.11);

        var start = now + i * 0.11;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.09, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.9);
      }
    } catch (_err) {
      // Ignore blocked AudioContext silently
    }
  }

  // ---------------------------------------------------------------------------
  // Study Desk SVG Entrance & Cursor-Tracking Lamp
  // ---------------------------------------------------------------------------

  function renderDeskThought() {
    if (!dom['desk-thought-text']) return;
    var idx = ((ui.thoughtIndex % STUDY_THOUGHTS.length) + STUDY_THOUGHTS.length) % STUDY_THOUGHTS.length;
    dom['desk-thought-text'].textContent = STUDY_THOUGHTS[idx];
  }

  function renderDeskEntrance() {
    var cfg = E.getState().deskConfig;
    var surface = S.DESK_SURFACES[cfg.surface] || S.DESK_SURFACES.obsidian;
    dom['desk-entrance-root'].setAttribute('data-desk-polarity', surface.isDark ? 'dark' : 'light');
    dom['desk-entrance-root'].setAttribute('data-desk-surface', surface.id);
    dom['desk-svg-host'].innerHTML = S.renderStudyDeskSVG(cfg, { interactive: true, idPrefix: 'desk-main' });
    renderDeskThought();
  }

  function bindDeskPointerTracking() {
    if (ui.deskPointerBound) return;
    ui.deskPointerBound = true;
    dom['desk-entrance-root'].addEventListener('pointermove', function (evt) {
      if (evt.pointerType === 'touch' || prefersReducedMotionActive()) return;
      var cone = dom['desk-svg-host'].querySelector('[data-lamp-cone]');
      if (!cone) return;
      var rect = dom['desk-entrance-root'].getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var nx = (evt.clientX - rect.left) / rect.width - 0.5;
      var ny = (evt.clientY - rect.top) / rect.height - 0.5;
      var dx = Math.max(-130, Math.min(130, nx * 240));
      var dy = Math.max(-80, Math.min(80, ny * 150));
      cone.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
    });
  }

  function showDeskEntrance() {
    if (ui.deskZoomTimer) {
      global.clearTimeout(ui.deskZoomTimer);
      ui.deskZoomTimer = null;
    }
    renderDeskEntrance();
    bindDeskPointerTracking();

    var root = dom['desk-entrance-root'];
    root.classList.remove('is-zooming', 'is-drawing');
    root.hidden = false;
    if (!prefersReducedMotionActive()) {
      void root.offsetWidth;
      root.classList.add('is-drawing');
    }
  }

  function dismissDeskEntrance() {
    var root = dom['desk-entrance-root'];
    if (root.hidden || root.classList.contains('is-zooming')) return;
    try {
      global.sessionStorage.setItem(ENTRANCE_SESSION_KEY, '1');
    } catch (_e) {
      // ignore storage block
    }

    if (prefersReducedMotionActive()) {
      root.hidden = true;
      return;
    }

    root.classList.add('is-zooming');
    ui.deskZoomTimer = global.setTimeout(function () {
      root.hidden = true;
      root.classList.remove('is-zooming', 'is-drawing');
      ui.deskZoomTimer = null;
    }, 560);
  }

  function maybeShowInitialDeskEntrance() {
    var settings = E.getState().settings;
    var entered = false;
    try {
      entered = global.sessionStorage.getItem(ENTRANCE_SESSION_KEY) === '1';
    } catch (_e) {
      entered = false;
    }
    if (settings.showEntranceAlways !== false && !entered) {
      showDeskEntrance();
    }
  }

  // ---------------------------------------------------------------------------
  // Theme, Wallpaper, Glass Depth & Motion Application
  // ---------------------------------------------------------------------------

  function applyAppearance() {
    var settings = E.getState().settings;
    var wp = WALLPAPER_MAP[settings.wallpaper] || WALLPAPER_MAP['tahoe-mist'];
    var effectivePolarity =
      settings.theme === 'light' || settings.theme === 'dark' ? settings.theme : wp.polarity;
    var glassDepth =
      settings.glassDepth === 'subtle' || settings.glassDepth === 'deep'
        ? settings.glassDepth
        : 'standard';

    var root = document.documentElement;
    root.setAttribute('data-wallpaper', wp.id);
    root.setAttribute('data-native-polarity', wp.polarity);
    root.setAttribute('data-polarity', effectivePolarity);
    root.setAttribute('data-glass', glassDepth);
    root.setAttribute('data-reduced-motion', settings.reducedMotion ? 'true' : 'false');

    if (dom['meta-theme-color']) {
      var themeColor =
        effectivePolarity === wp.polarity
          ? wp.themeColor
          : effectivePolarity === 'dark'
          ? '#0b0e14'
          : '#eef3f9';
      dom['meta-theme-color'].setAttribute('content', themeColor);
    }
  }

  // ---------------------------------------------------------------------------
  // Always-On Top Live Status Bar
  // ---------------------------------------------------------------------------

  function renderStatusBar() {
    var snap = E.computeStatusSnapshot();
    var compact = isMobileViewport();

    var hoursText = compact
      ? snap.totalHours7d + '/' + snap.weeklyGoalHours + 'h · ' + Math.round(snap.progressPercent) + '%'
      : snap.totalHours7d + ' / ' + snap.weeklyGoalHours + ' hrs · ' + Math.round(snap.progressPercent) + '%';

    dom['status-progress-text'].textContent = hoursText;
    dom['status-progress-fill'].style.width = snap.progressPercent + '%';
    dom['status-progress-fill'].classList.toggle('is-met', snap.goalMet);

    // Horizon Countdown Pill — compact "<Name> · <N>d" on <640px (no ellipsis!)
    if (snap.horizonName && snap.horizonDaysLeft !== null) {
      var suffixFull = '';
      var suffixCompact = '';
      if (snap.horizonDaysLeft > 0) {
        suffixFull = snap.horizonDaysLeft + 'd left';
        suffixCompact = snap.horizonDaysLeft + 'd';
      } else if (snap.horizonDaysLeft === 0) {
        suffixFull = 'Today';
        suffixCompact = 'Today';
      } else {
        suffixFull = Math.abs(snap.horizonDaysLeft) + 'd ago';
        suffixCompact = Math.abs(snap.horizonDaysLeft) + 'd';
      }
      dom['status-horizon-text'].textContent =
        snap.horizonName + ' · ' + (compact ? suffixCompact : suffixFull);
      dom['status-horizon-pill'].title = snap.horizonName + ' (' + suffixFull + ') — click to edit';
      dom['status-horizon-pill'].classList.add('is-set');
      dom['status-horizon-icon'].className = 'ph ph-calendar-check';
    } else {
      dom['status-horizon-text'].textContent = compact ? 'Exam' : '+ Exam';
      dom['status-horizon-pill'].title = 'Set Countdown exam';
      dom['status-horizon-pill'].classList.remove('is-set');
      dom['status-horizon-icon'].className = 'ph ph-calendar-blank';
    }

    // Alert Badge Dot (strictly monochrome ph icon)
    if (snap.alertCount > 0) {
      dom['status-alert-badge'].hidden = false;
      dom['status-alert-badge'].textContent = snap.alertCount > 9 ? '9+' : String(snap.alertCount);
      dom['status-alert-icon'].className = 'ph ph-bell-ringing';
    } else {
      dom['status-alert-badge'].hidden = true;
      dom['status-alert-icon'].className = 'ph ph-bell';
    }

    renderLiveTimerPill(snap.activeTimerSummary);
  }

  function renderLiveTimerPill(summary) {
    var pill = dom['live-timer-pill'];
    if (!summary) {
      pill.hidden = true;
      stopLiveTimerTicker();
      return;
    }

    pill.hidden = false;
    var displaySec = summary.mode === 'countdown' ? summary.remainingSeconds : summary.elapsedSeconds;
    dom['live-timer-label'].textContent = summary.subject || 'Focus';
    dom['live-timer-time'].textContent = formatClockSeconds(displaySec);

    var dot = pill.querySelector('.live-dot');
    if (dot) dot.classList.toggle('is-paused', summary.status !== 'running');

    if (summary.status === 'running') {
      startLiveTimerTicker();
      ensureTimerRAF();
    } else {
      stopLiveTimerTicker();
    }
  }

  function startLiveTimerTicker() {
    if (ui.liveTimerInterval !== null) return;
    ui.liveTimerInterval = global.setInterval(function () {
      var active = E.getState().activeTimer;
      if (!active || active.status !== 'running') {
        stopLiveTimerTicker();
        return;
      }
      var live = E.getLiveTimerSeconds();
      checkCountdownCompletion(active, live);
      renderLiveTimerPill(E.computeStatusSnapshot().activeTimerSummary);
    }, 1000);
  }

  function stopLiveTimerTicker() {
    if (ui.liveTimerInterval !== null) {
      global.clearInterval(ui.liveTimerInterval);
      ui.liveTimerInterval = null;
    }
  }

  function checkCountdownCompletion(timer, live) {
    if (!timer || timer.mode !== 'countdown' || !live.isComplete) return;
    if (timer.status !== 'running') return;
    if (ui.chrono.chimeFiredStartMs === timer.startedAtMs) return;
    ui.chrono.chimeFiredStartMs = timer.startedAtMs;

    E.setActiveTimer({
      status: 'paused',
      mode: timer.mode,
      subject: timer.subject,
      topic: timer.topic,
      targetSeconds: timer.targetSeconds,
      elapsedBeforePause: timer.targetSeconds,
      startedAtMs: null,
      face: timer.face
    });
    playChime(false);
    showToast('Sprint complete — ready to log', { duration: 4200 });
    renderChronoUI();
    if (!dom['launchpad-modal-root'].hidden && ui.launchpad.step === 3) {
      renderLaunchpadStep();
    }
  }

  function getActiveTimerFrameInfo(fallbackMode, fallbackMinutes, fallbackFace) {
    var active = E.getState().activeTimer;
    if (!active) {
      var targetSec = Math.max(60, Math.round(fallbackMinutes) * 60);
      return {
        progress: 0,
        formatted: fallbackMode === 'stopwatch' ? '00:00' : formatClockSeconds(targetSec),
        label: 'Ready',
        isRunning: false,
        isComplete: false,
        status: 'idle',
        mode: fallbackMode,
        face: fallbackFace,
        elapsedSeconds: 0,
        targetSeconds: targetSec
      };
    }

    var live = E.getLiveTimerSeconds();
    var target = Math.max(1, live.targetSeconds);
    var elapsedFloat = Math.max(0, active.elapsedBeforePause);
    if (active.status === 'running' && isFinite(active.startedAtMs)) {
      elapsedFloat += Math.max(0, (Date.now() - active.startedAtMs) / 1000);
    }

    var progress =
      active.mode === 'countdown'
        ? Math.max(0, Math.min(1, elapsedFloat / target))
        : (elapsedFloat % 60) / 60;
    var displaySec = active.mode === 'countdown' ? live.remainingSeconds : live.elapsedSeconds;
    var label = live.isComplete
      ? 'Complete'
      : active.status === 'running'
      ? (active.subject || 'Focusing')
      : 'Paused';

    return {
      progress: progress,
      formatted: formatClockSeconds(displaySec),
      label: label,
      isRunning: active.status === 'running',
      isComplete: live.isComplete,
      status: active.status,
      mode: active.mode,
      face: active.face || fallbackFace,
      elapsedSeconds: live.elapsedSeconds,
      targetSeconds: live.targetSeconds
    };
  }

  function ensureTimerRAF() {
    if (ui.timerRAF !== null) return;
    function tick() {
      var active = E.getState().activeTimer;
      var chronoVisible = ui.activeView === 'chrono' && !dom['chrono-panel-root'].hidden;
      var lpVisible = !dom['launchpad-modal-root'].hidden && ui.launchpad.step === 3;

      if (!active || active.status !== 'running' || (!chronoVisible && !lpVisible)) {
        ui.timerRAF = null;
        return;
      }

      var live = E.getLiveTimerSeconds();
      checkCountdownCompletion(active, live);
      var info = getActiveTimerFrameInfo(ui.chrono.mode, ui.chrono.durationMinutes, ui.chrono.face);

      if (chronoVisible) {
        S.updateTimerFace(dom['chrono-face-stage'], ui.chrono.face, info);
      }
      if (lpVisible) {
        S.updateTimerFace(dom['lp-face-stage'], ui.launchpad.face, info);
      }
      renderLiveTimerPill(E.computeStatusSnapshot().activeTimerSummary);

      ui.timerRAF = global.requestAnimationFrame(tick);
    }
    ui.timerRAF = global.requestAnimationFrame(tick);
  }

  // ---------------------------------------------------------------------------
  // Chrono View Controller
  // ---------------------------------------------------------------------------

  function syncChronoFromActiveTimer() {
    var active = E.getState().activeTimer;
    if (!active) return;
    ui.chrono.mode = active.mode;
    ui.chrono.face = active.face || E.getState().settings.timerFace || 'digital';
    if (active.subject) ui.chrono.subject = active.subject;
    if (active.topic) ui.chrono.topic = active.topic;
    if (active.mode === 'countdown' && active.targetSeconds >= 60) {
      ui.chrono.durationMinutes = Math.round(active.targetSeconds / 60);
    }
  }

  function renderChronoKitChips() {
    var kit = E.getState().courseKit;
    var currentLower = (dom['chrono-subject'].value || ui.chrono.subject || '').trim().toLowerCase();
    var html = '';
    for (var i = 0; i < kit.length; i++) {
      var item = kit[i];
      html +=
        '<button type="button" class="kit-pick-chip' +
        (item.name.toLowerCase() === currentLower ? ' is-selected' : '') +
        '" data-chrono-pick-subject="' +
        E.escapeHTML(item.name) +
        '">' +
        '<span class="subject-dot" style="background:' +
        safeHex(item.color) +
        '" aria-hidden="true"></span>' +
        '<span>' +
        E.escapeHTML(item.name) +
        '</span>' +
        '</button>';
    }
    dom['chrono-kit-chips'].innerHTML = html;
  }

  function renderChronoUI() {
    var active = E.getState().activeTimer;
    var mode = active ? active.mode : ui.chrono.mode;
    var face = ui.chrono.face || E.getState().settings.timerFace || 'digital';

    // Mode tabs
    var mBtns = dom['chrono-mode-tabs'].querySelectorAll('[data-chrono-mode]');
    for (var m = 0; m < mBtns.length; m++) {
      var activeM = mBtns[m].getAttribute('data-chrono-mode') === mode;
      mBtns[m].classList.toggle('is-active', activeM);
      mBtns[m].setAttribute('aria-selected', activeM ? 'true' : 'false');
    }

    // Face tabs
    var fBtns = dom['chrono-face-tabs'].querySelectorAll('[data-chrono-face]');
    for (var f = 0; f < fBtns.length; f++) {
      var activeF = fBtns[f].getAttribute('data-chrono-face') === face;
      fBtns[f].classList.toggle('is-active', activeF);
      fBtns[f].setAttribute('aria-selected', activeF ? 'true' : 'false');
    }

    // Duration presets visibility & active state
    dom['chrono-duration-group'].hidden = mode === 'stopwatch';
    var dBtns = dom['chrono-duration-group'].querySelectorAll('[data-chrono-duration]');
    for (var d = 0; d < dBtns.length; d++) {
      var isPreset = Number(dBtns[d].getAttribute('data-chrono-duration')) === ui.chrono.durationMinutes;
      dBtns[d].style.borderColor = isPreset ? 'var(--text-primary)' : '';
    }

    // Sync inputs without stealing focus while typing
    if (document.activeElement !== dom['chrono-subject']) {
      dom['chrono-subject'].value = active ? active.subject : ui.chrono.subject;
    }
    if (document.activeElement !== dom['chrono-topic']) {
      dom['chrono-topic'].value = active ? active.topic : ui.chrono.topic;
    }
    renderChronoKitChips();

    var info = getActiveTimerFrameInfo(mode, ui.chrono.durationMinutes, face);
    S.updateTimerFace(dom['chrono-face-stage'], face, info);

    dom['chrono-state-pill'].textContent = info.isComplete
      ? 'Complete'
      : info.status === 'running'
      ? 'Running'
      : info.status === 'paused'
      ? 'Paused'
      : 'Idle';

    dom['chrono-toggle-label'].textContent = info.isRunning ? 'Pause' : info.status === 'paused' && !info.isComplete ? 'Resume' : 'Start';
    dom['chrono-toggle-icon'].className = info.isRunning ? 'ph ph-pause' : 'ph ph-play';

    if (info.isRunning && ui.activeView === 'chrono') {
      ensureTimerRAF();
    }
  }

  function toggleActiveTimer(sourceOpts) {
    var active = E.getState().activeTimer;
    var opts = sourceOpts || {};
    var mode = opts.mode || ui.chrono.mode;
    var minutes = Math.max(1, Math.min(180, Math.round(opts.durationMinutes || ui.chrono.durationMinutes || 25)));
    var face = opts.face || ui.chrono.face || E.getState().settings.timerFace || 'digital';
    var subject = (opts.subject !== undefined ? opts.subject : ui.chrono.subject || '').trim();
    var topic = (opts.topic !== undefined ? opts.topic : ui.chrono.topic || '').trim();

    if (active && active.status === 'running') {
      var elapsedNow =
        Math.max(0, active.elapsedBeforePause) +
        (isFinite(active.startedAtMs) ? Math.max(0, (Date.now() - active.startedAtMs) / 1000) : 0);
      E.setActiveTimer({
        status: 'paused',
        mode: active.mode,
        subject: subject || active.subject,
        topic: topic || active.topic,
        targetSeconds: active.targetSeconds,
        elapsedBeforePause: elapsedNow,
        startedAtMs: null,
        face: face
      });
    } else if (active && active.status === 'paused' && !(active.mode === 'countdown' && active.elapsedBeforePause >= active.targetSeconds)) {
      E.setActiveTimer({
        status: 'running',
        mode: active.mode,
        subject: subject || active.subject,
        topic: topic || active.topic,
        targetSeconds: active.targetSeconds,
        elapsedBeforePause: active.elapsedBeforePause,
        startedAtMs: Date.now(),
        face: face
      });
    } else {
      ui.chrono.chimeFiredStartMs = null;
      E.setActiveTimer({
        status: 'running',
        mode: mode,
        subject: subject,
        topic: topic,
        targetSeconds: mode === 'countdown' ? minutes * 60 : 0,
        elapsedBeforePause: 0,
        startedAtMs: Date.now(),
        face: face
      });
    }

    renderStatusBar();
    renderChronoUI();
    if (!dom['launchpad-modal-root'].hidden && ui.launchpad.step === 3) {
      renderLaunchpadStep();
    }
  }

  function resetActiveTimer() {
    ui.chrono.chimeFiredStartMs = null;
    E.setActiveTimer(null);
    renderStatusBar();
    renderChronoUI();
  }

  function finishChronoAndLog() {
    var active = E.getState().activeTimer;
    var subject = (dom['chrono-subject'].value || (active ? active.subject : '') || '').trim();
    var topic = (dom['chrono-topic'].value || (active ? active.topic : '') || '').trim();
    var minutes = ui.chrono.durationMinutes || 25;

    if (active) {
      var live = E.getLiveTimerSeconds();
      minutes =
        live.isComplete && active.mode === 'countdown'
          ? Math.max(1, Math.round(live.targetSeconds / 60))
          : Math.max(1, Math.round(live.elapsedSeconds / 60));
    }

    E.setActiveTimer(null);
    renderStatusBar();
    renderChronoUI();
    openQuickLog({ subject: subject, topic: topic, minutes: minutes });
  }

  // ---------------------------------------------------------------------------
  // Launchpad 4-Step Guided Daily Workflow
  // ---------------------------------------------------------------------------

  function openLaunchpad() {
    var dash = E.computeDashboard();
    var coach = E.computeCoachSuggestion(dash);
    var settings = E.getState().settings;
    var active = E.getState().activeTimer;

    ui.launchpad.step = 1;
    ui.launchpad.subject = active && active.subject ? active.subject : coach.recommendedSubject || '';
    ui.launchpad.topic = active && active.topic ? active.topic : '';
    ui.launchpad.addToCourseKit = !E.isSubjectInCourseKit(ui.launchpad.subject);
    ui.launchpad.durationMinutes = active && active.mode === 'countdown' && active.targetSeconds >= 60
      ? Math.round(active.targetSeconds / 60)
      : (coach.recommendedMinutes || settings.defaultMinutes || 25);
    ui.launchpad.face = active && active.face ? active.face : (settings.timerFace || 'digital');
    ui.launchpad.confidence = 3;
    ui.launchpad.loggedMinutes = ui.launchpad.durationMinutes;

    renderLaunchpadStep();
    openModal('launchpad-modal-root');
  }

  function renderLaunchpadKitChips() {
    var kit = E.getState().courseKit;
    var cur = (dom['lp-subject'].value || ui.launchpad.subject).trim().toLowerCase();
    var html = '';
    for (var i = 0; i < kit.length; i++) {
      var item = kit[i];
      html +=
        '<button type="button" class="kit-pick-chip' +
        (item.name.toLowerCase() === cur ? ' is-selected' : '') +
        '" data-lp-pick-subject="' +
        E.escapeHTML(item.name) +
        '">' +
        '<span class="subject-dot" style="background:' +
        safeHex(item.color) +
        '" aria-hidden="true"></span>' +
        '<span>' +
        E.escapeHTML(item.name) +
        '</span>' +
        '</button>';
    }
    dom['lp-kit-chips'].innerHTML = html;
  }

  function updateLaunchpadKitPrompt() {
    var raw = dom['lp-subject'].value.trim();
    renderLaunchpadKitChips();
    if (!raw || E.isSubjectInCourseKit(raw)) {
      dom['lp-kit-prompt'].hidden = true;
      return;
    }
    dom['lp-kit-prompt-text'].textContent = '“' + (raw.length > 22 ? raw.slice(0, 21) + '…' : raw) + '” isn’t in Library yet';
    dom['lp-kit-prompt'].hidden = false;
  }

  function setLaunchpadKitSave(shouldSave) {
    ui.launchpad.addToCourseKit = Boolean(shouldSave);
    var btns = dom['lp-kit-choice'].querySelectorAll('[data-lp-kit-save]');
    for (var i = 0; i < btns.length; i++) {
      var active = (btns[i].getAttribute('data-lp-kit-save') === 'true') === ui.launchpad.addToCourseKit;
      btns[i].classList.toggle('is-active', active);
      btns[i].setAttribute('aria-checked', active ? 'true' : 'false');
    }
  }

  function setLaunchpadConfidence(val) {
    var num = Math.max(1, Math.min(5, Number(val) || 3));
    ui.launchpad.confidence = num;
    var btns = dom['lp-confidence-selector'].querySelectorAll('[data-lp-confidence]');
    for (var i = 0; i < btns.length; i++) {
      var active = Number(btns[i].getAttribute('data-lp-confidence')) === num;
      btns[i].classList.toggle('is-active', active);
      btns[i].setAttribute('aria-checked', active ? 'true' : 'false');
    }
  }

  function renderLaunchpadStep() {
    var step = ui.launchpad.step;
    dom['lp-subtitle'].textContent = LP_STEP_SUBTITLES[step] || '';

    var dots = dom['lp-dots'].querySelectorAll('[data-lp-dot]');
    for (var i = 0; i < dots.length; i++) {
      var d = Number(dots[i].getAttribute('data-lp-dot'));
      dots[i].classList.toggle('is-active', d === step);
      dots[i].classList.toggle('is-done', d < step);
    }

    for (var s = 1; s <= 4; s++) {
      dom['lp-step-' + s].hidden = s !== step;
    }

    dom['lp-back-btn'].textContent = step === 1 ? 'Cancel' : 'Back';

    if (step === 1) {
      var dash = E.computeDashboard();
      var alerts = E.computeAlerts(dash);
      var snap = E.computeStatusSnapshot();

      var horizonCopy = snap.horizonName && snap.horizonDaysLeft !== null
        ? snap.horizonName + ' · ' + (snap.horizonDaysLeft > 0 ? snap.horizonDaysLeft + 'd left' : snap.horizonDaysLeft === 0 ? 'Today' : Math.abs(snap.horizonDaysLeft) + 'd ago')
        : 'Not set';

      var alertHtml = '';
      for (var a = 0; a < alerts.length; a++) {
        var al = alerts[a];
        var cls = al.severity === 'warning' ? 'is-warning' : al.severity === 'success' ? 'is-success' : 'is-info';
        var ico = al.severity === 'warning' ? 'ph-warning-circle' : al.severity === 'success' ? 'ph-check-circle' : 'ph-info';
        alertHtml +=
          '<div class="alert-banner ' + cls + '">' +
          '<div class="alert-leading">' +
          '<i class="ph ' + ico + '" aria-hidden="true"></i>' +
          '<div class="alert-copy"><span class="alert-message">' + E.escapeHTML(al.message) + '</span></div>' +
          '</div></div>';
      }

      dom['lp-step-1'].innerHTML =
        '<div class="lp-brief-grid">' +
        '<div class="lp-stat-tile"><span class="lp-stat-label">Remaining This Week</span><span class="lp-stat-val tabular">' +
        E.escapeHTML(dash.goalMet ? 'Goal met' : formatHours(dash.remainingHours7d)) +
        '</span></div>' +
        '<div class="lp-stat-tile"><span class="lp-stat-label">Daily Pace</span><span class="lp-stat-val tabular">' +
        E.escapeHTML(dash.goalMet ? 'On track' : dash.dailyMinutesNeeded + ' min/day') +
        '</span></div>' +
        '<div class="lp-stat-tile"><span class="lp-stat-label">Countdown Exam</span><span class="lp-stat-val tabular" style="font-size:15px;">' +
        E.escapeHTML(horizonCopy) +
        '</span></div>' +
        '<div class="lp-stat-tile"><span class="lp-stat-label">Study Streak</span><span class="lp-stat-val tabular">' +
        E.escapeHTML(dash.streakDays + ' ' + pluralize(dash.streakDays, 'day')) +
        '</span></div>' +
        '</div>' +
        '<div class="alerts-stack">' + alertHtml + '</div>';

      dom['lp-next-label'].textContent = 'Pick Focus';
      dom['lp-next-icon'].className = 'ph ph-arrow-right';
    } else if (step === 2) {
      var coach = E.computeCoachSuggestion(E.computeDashboard());
      dom['lp-coach-banner'].innerHTML =
        '<i class="ph ph-sparkle" aria-hidden="true" style="margin-top:2px;flex-shrink:0;"></i>' +
        '<div><strong>Recommended: ' + E.escapeHTML(coach.recommendedSubject) + ' (' + coach.recommendedMinutes + 'm)</strong> — ' +
        E.escapeHTML(coach.reason) + '</div>';
      dom['lp-subject'].value = ui.launchpad.subject;
      dom['lp-topic'].value = ui.launchpad.topic;
      clearInlineError(dom['lp-err-subject'], dom['lp-subject']);
      setLaunchpadKitSave(ui.launchpad.addToCourseKit);
      updateLaunchpadKitPrompt();

      dom['lp-next-label'].textContent = 'Go to Sprint';
      dom['lp-next-icon'].className = 'ph ph-arrow-right';
    } else if (step === 3) {
      var fBtns = dom['lp-face-tabs'].querySelectorAll('[data-lp-face]');
      for (var f = 0; f < fBtns.length; f++) {
        var activeF = fBtns[f].getAttribute('data-lp-face') === ui.launchpad.face;
        fBtns[f].classList.toggle('is-active', activeF);
        fBtns[f].setAttribute('aria-selected', activeF ? 'true' : 'false');
      }
      var info = getActiveTimerFrameInfo('countdown', ui.launchpad.durationMinutes, ui.launchpad.face);
      S.updateTimerFace(dom['lp-face-stage'], ui.launchpad.face, info);
      dom['lp-sprint-toggle-label'].textContent = info.isRunning ? 'Pause Sprint' : info.status === 'paused' && !info.isComplete ? 'Resume Sprint' : 'Start Sprint';
      dom['lp-sprint-toggle-icon'].className = info.isRunning ? 'ph ph-pause' : 'ph ph-play';
      if (info.isRunning) ensureTimerRAF();

      dom['lp-next-label'].textContent = 'Rate & Seal';
      dom['lp-next-icon'].className = 'ph ph-arrow-right';
    } else if (step === 4) {
      dom['lp-seal-date'].value = E.getTodayISO();
      dom['lp-seal-date'].setAttribute('max', E.getTodayISO());
      dom['lp-seal-minutes'].value = String(ui.launchpad.loggedMinutes);
      clearInlineError(dom['lp-err-date'], dom['lp-seal-date']);
      clearInlineError(dom['lp-err-minutes'], dom['lp-seal-minutes']);

      dom['lp-summary-card'].innerHTML =
        '<div>' +
        '<div class="lp-summary-subject">' + E.escapeHTML(ui.launchpad.subject || 'Focus Session') + '</div>' +
        '<div class="lp-summary-meta">' + E.escapeHTML(ui.launchpad.topic || 'No topic specified') + '</div>' +
        '</div>' +
        '<span class="count-pill tabular">' + E.escapeHTML(ui.launchpad.loggedMinutes + ' min') + '</span>';
      setLaunchpadConfidence(ui.launchpad.confidence);

      dom['lp-next-label'].textContent = 'Save Session';
      dom['lp-next-icon'].className = 'ph ph-check';
    }
  }

  function advanceLaunchpad() {
    var step = ui.launchpad.step;
    if (step === 1) {
      ui.launchpad.step = 2;
      renderLaunchpadStep();
    } else if (step === 2) {
      var subj = dom['lp-subject'].value.trim();
      if (!subj) {
        showInlineError(dom['lp-err-subject'], dom['lp-subject'], 'Enter or pick a subject to focus on.');
        dom['lp-subject'].focus();
        return;
      }
      if (subj.length > 60) {
        showInlineError(dom['lp-err-subject'], dom['lp-subject'], 'Subject must be 60 characters or fewer.');
        return;
      }
      ui.launchpad.subject = subj;
      ui.launchpad.topic = dom['lp-topic'].value.trim();
      ui.launchpad.step = 3;
      renderLaunchpadStep();
    } else if (step === 3) {
      var active = E.getState().activeTimer;
      if (active) {
        var live = E.getLiveTimerSeconds();
        ui.launchpad.loggedMinutes = live.elapsedSeconds > 0
          ? Math.max(1, Math.round(live.elapsedSeconds / 60))
          : ui.launchpad.durationMinutes;
      } else {
        ui.launchpad.loggedMinutes = ui.launchpad.durationMinutes;
      }
      ui.launchpad.step = 4;
      renderLaunchpadStep();
    } else if (step === 4) {
      var isNew = ui.launchpad.subject && !E.isSubjectInCourseKit(ui.launchpad.subject);
      var res = E.saveSession(
        {
          date: dom['lp-seal-date'].value,
          subject: ui.launchpad.subject,
          topic: ui.launchpad.topic,
          minutes: dom['lp-seal-minutes'].value,
          confidence: ui.launchpad.confidence
        },
        { addToCourseKit: isNew && ui.launchpad.addToCourseKit }
      );
      if (!res.ok) {
        if (res.errors.date) showInlineError(dom['lp-err-date'], dom['lp-seal-date'], res.errors.date);
        if (res.errors.minutes) showInlineError(dom['lp-err-minutes'], dom['lp-seal-minutes'], res.errors.minutes);
        return;
      }
      E.setActiveTimer(null);
      playChime(false);
      closeModal('launchpad-modal-root');
      navigateView('pulse');
      renderAll();
      showToast('Sealed ' + res.record.subject + ' (' + res.record.minutes + ' min)');
    }
  }

  // ---------------------------------------------------------------------------
  // F5 & F6 Pulse View Rendering
  // ---------------------------------------------------------------------------

  function renderPulse() {
    var dash = E.computeDashboard();
    var alerts = E.computeAlerts(dash);
    var coach = E.computeCoachSuggestion(dash);
    ui.latestCoach = coach;

    renderAlerts(alerts);
    renderCoach(coach);
    renderKPIs(dash);
    renderSubjectChart(dash);
  }

  function renderAlerts(alerts) {
    var html = '';
    for (var i = 0; i < alerts.length; i++) {
      var a = alerts[i];
      var sevClass = 'is-info';
      var iconClass = 'ph ph-info';
      var labelText = 'Weekly Pace';
      var actionBtn = '';

      if (a.severity === 'warning') {
        sevClass = 'is-warning';
        iconClass = 'ph ph-warning-circle';
        labelText = 'Neglected Subject';
        if (a.subject) {
          actionBtn =
            '<button type="button" class="alert-action-btn" data-alert-log-subject="' +
            E.escapeHTML(a.subject) +
            '">Log Now</button>';
        }
      } else if (a.severity === 'success') {
        sevClass = 'is-success';
        iconClass = 'ph ph-check-circle';
        labelText = 'Weekly Target';
      }

      html +=
        '<div class="alert-banner ' + sevClass + '" role="status">' +
        '<div class="alert-leading">' +
        '<i class="' + iconClass + '" aria-hidden="true"></i>' +
        '<div class="alert-copy">' +
        '<span class="alert-kicker-row">' + E.escapeHTML(labelText) + '</span>' +
        '<span class="alert-message">' + E.escapeHTML(a.message) + '</span>' +
        '</div></div>' + actionBtn + '</div>';
    }
    dom['alerts-container'].innerHTML = html;
  }

  function renderCoach(coach) {
    dom['coach-title'].textContent = coach.title;
    dom['coach-body'].textContent = coach.actionText;
    dom['coach-reason'].textContent = coach.reason;
    dom['coach-duration'].textContent = coach.recommendedMinutes + ' min';
  }

  function renderKPIs(dash) {
    dom['kpi-hours-value'].textContent = formatHours(dash.totalHours7d);
    dom['kpi-sessions-meta'].textContent =
      dash.sessionCount7d + ' ' + pluralize(dash.sessionCount7d, 'session') + ' · Rolling 7d';

    dom['kpi-goal-tag'].textContent = formatHours(dash.weeklyGoalHours);
    var pct = Math.max(0, Math.min(100, dash.progressPercent));
    var roundedPct = Math.round(pct);
    dom['kpi-ring-arc'].style.strokeDasharray = String(RING_CIRCUMFERENCE);
    dom['kpi-ring-arc'].style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - pct / 100));
    dom['kpi-ring-arc'].classList.toggle('is-met', dash.goalMet);
    dom['kpi-ring-pct'].textContent = roundedPct + '%';

    dom['kpi-goal-fill'].style.width = pct + '%';
    dom['kpi-goal-fill'].classList.toggle('is-met', dash.goalMet);
    dom['kpi-goal-progressbar'].setAttribute('aria-valuenow', String(roundedPct));

    if (dash.goalMet) {
      dom['kpi-goal-remaining'].textContent = 'Target achieved';
      dom['kpi-pace-copy'].textContent = formatHours(dash.totalHours7d) + ' logged in last 7 days';
    } else {
      dom['kpi-goal-remaining'].textContent = formatHours(dash.remainingHours7d) + ' left';
      dom['kpi-pace-copy'].textContent = 'Need ' + dash.dailyMinutesNeeded + ' min/day';
    }

    if (dash.weakestSubject) {
      var w = dash.weakestSubject;
      dom['kpi-weakest-main'].innerHTML =
        '<span class="kpi-subject-dot" style="background:' + safeHex(w.color) + '" aria-hidden="true"></span>' +
        '<span class="kpi-value" title="' + E.escapeHTML(w.subject) + '">' + E.escapeHTML(w.subject) + '</span>' +
        '<span class="mastery-pill tabular ' + clampMasteryClass(w.avgConfidence) + '">' +
        E.escapeHTML(formatMasteryAvg(w.avgConfidence)) + '</span>';
      dom['kpi-weakest-meta'].textContent =
        w.count + ' ' + pluralize(w.count, 'session') + ' · Lowest avg confidence';
    } else {
      dom['kpi-weakest-main'].innerHTML = '<span class="kpi-value">No ratings yet</span>';
      dom['kpi-weakest-meta'].textContent = 'Grasp · Confidence 1–5';
    }

    dom['kpi-streak-value'].textContent = dash.streakDays + ' ' + pluralize(dash.streakDays, 'day');
    dom['kpi-streak-meta'].textContent =
      dash.streakDays > 0 ? 'Keep the streak alive today' : 'Log a session to start a streak';
  }

  function renderSubjectChart(dash) {
    var list = ui.chartScope === 'all' ? dash.subjectBreakdownAll : dash.subjectBreakdown7d;
    var container = dom['subject-chart-body'];

    if (!list.length) {
      var scopeText = ui.chartScope === 'all' ? 'No study sessions logged yet.' : 'No study sessions in the last 7 days.';
      container.innerHTML =
        '<div class="empty-state">' +
        '<span class="empty-icon" aria-hidden="true"><i class="ph ph-chart-bar-horizontal"></i></span>' +
        '<h3 class="empty-title">' + E.escapeHTML(scopeText) + '</h3>' +
        '<p class="empty-copy">Log your first session to see subject time shares and Grasp averages appear live.</p>' +
        '<button type="button" class="btn btn-primary btn-sm" data-open-quick-log>' +
        '<i class="ph ph-plus-circle" aria-hidden="true"></i>' +
        '<span>Log First Session</span>' +
        '</button></div>';
      return;
    }

    var maxMinutes = list[0].minutes > 0 ? list[0].minutes : 1;
    var html = '';
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var widthPct = Math.max(4, Math.min(100, (item.minutes / maxMinutes) * 100));
      var color = safeHex(item.color);
      html +=
        '<div class="chart-row">' +
        '<div class="chart-subject-cell">' +
        '<span class="subject-dot" style="background:' + color + '" aria-hidden="true"></span>' +
        '<span class="chart-subject-name" title="' + E.escapeHTML(item.subject) + '">' + E.escapeHTML(item.subject) + '</span>' +
        '</div>' +
        '<div class="chart-track"><div class="chart-bar-fill" style="width:' + widthPct.toFixed(2) + '%;background:' + color + '"></div></div>' +
        '<div class="chart-time tabular">' + E.escapeHTML(formatCompactDuration(item.minutes)) +
        ' <span class="chart-time-sub">· ' + E.escapeHTML(formatHours(item.hours)) + '</span></div>' +
        '<span class="mastery-pill tabular ' + clampMasteryClass(item.avgConfidence) + '">' +
        E.escapeHTML(formatMasteryAvg(item.avgConfidence)) + '</span>' +
        '</div>';
    }
    container.innerHTML = html;
  }

  // ---------------------------------------------------------------------------
  // F2, F3 & F4 Chronicle View Rendering
  // ---------------------------------------------------------------------------

  function syncSubjectFilterDropdown() {
    var select = dom['chr-subject'];
    var subjects = E.getAllLoggedSubjects();
    var current = ui.filters.subject;
    var currentLower = current.toLowerCase();
    var found = currentLower === 'all';

    var html = '<option value="ALL">All Subjects</option>';
    for (var i = 0; i < subjects.length; i++) {
      var name = subjects[i];
      var selected = name.toLowerCase() === currentLower;
      if (selected) found = true;
      html += '<option value="' + E.escapeHTML(name) + '"' + (selected ? ' selected' : '') + '>' + E.escapeHTML(name) + '</option>';
    }
    if (!found && current) ui.filters.subject = 'ALL';
    select.innerHTML = html;
    select.value = found ? current : 'ALL';
  }

  function hasActiveFilters() {
    return Boolean(
      ui.filters.search.trim() !== '' ||
      (ui.filters.subject && ui.filters.subject !== 'ALL') ||
      ui.filters.fromDate !== '' ||
      ui.filters.toDate !== ''
    );
  }

  function renderChronicle() {
    syncSubjectFilterDropdown();
    var allCount = E.getState().sessions.length;
    var filtered = E.getFilteredSessions(ui.filters);
    var filtering = hasActiveFilters();

    dom['chr-clear-filters'].hidden = !filtering;
    dom['chr-search-clear'].hidden = ui.filters.search.length === 0;
    dom['chronicle-count-pill'].textContent = filtering
      ? 'Showing ' + filtered.length + ' of ' + allCount
      : allCount + ' ' + pluralize(allCount, 'session');

    var container = dom['chronicle-list'];
    if (!filtered.length) {
      container.innerHTML = allCount === 0
        ? '<div class="empty-state">' +
          '<span class="empty-icon" aria-hidden="true"><i class="ph ph-archive"></i></span>' +
          '<h3 class="empty-title">Your Archive is clear</h3>' +
          '<p class="empty-copy">Every session you log appears here newest-first with instant search, edit, and 1-click undo delete.</p>' +
          '<button type="button" class="btn btn-primary btn-sm" data-open-quick-log><i class="ph ph-plus-circle" aria-hidden="true"></i><span>Log First Session</span></button>' +
          '</div>'
        : '<div class="empty-state">' +
          '<span class="empty-icon" aria-hidden="true"><i class="ph ph-magnifying-glass"></i></span>' +
          '<h3 class="empty-title">No sessions match your filters</h3>' +
          '<p class="empty-copy">Try adjusting the search text, subject dropdown, or date range.</p>' +
          '<button type="button" class="btn btn-tonal btn-sm" data-clear-filters-action><i class="ph ph-x" aria-hidden="true"></i><span>Clear Filters</span></button>' +
          '</div>';
      return;
    }

    var html = '';
    for (var i = 0; i < filtered.length; i++) {
      var s = filtered[i];
      var color = safeHex(E.getSubjectColor(s.subject));
      var confWord = CONFIDENCE_LABELS[s.confidence] || '';
      html +=
        '<article class="history-row" role="listitem" data-session-id="' + E.escapeHTML(s.id) + '">' +
        '<div class="history-main">' +
        '<span class="history-dot" style="background:' + color + '" aria-hidden="true"></span>' +
        '<div class="history-text">' +
        '<div class="history-subject">' + E.escapeHTML(s.subject) + '</div>' +
        (s.topic ? '<div class="history-topic">' + E.escapeHTML(s.topic) + '</div>' : '') +
        '</div></div>' +
        '<div class="history-meta">' +
        '<span class="history-date tabular" title="' + E.escapeHTML(s.date) + '">' + E.escapeHTML(formatSessionDate(s.date)) + '</span>' +
        '<span class="history-duration tabular">' + E.escapeHTML(s.minutes + ' min') + '</span>' +
        '<span class="mastery-pill tabular mastery-' + s.confidence + '">' + E.escapeHTML(s.confidence + '/5' + (confWord ? ' · ' + confWord : '')) + '</span>' +
        '<div class="history-actions">' +
        '<button type="button" class="row-action-btn" data-action="edit" data-id="' + E.escapeHTML(s.id) + '" aria-label="Edit ' + E.escapeHTML(s.subject) + ' session"><i class="ph ph-pencil-simple" aria-hidden="true"></i><span>Edit</span></button>' +
        '<button type="button" class="row-action-btn row-delete-btn" data-action="delete" data-id="' + E.escapeHTML(s.id) + '" aria-label="Delete ' + E.escapeHTML(s.subject) + ' session"><i class="ph ph-trash" aria-hidden="true"></i></button>' +
        '</div></div></article>';
    }
    container.innerHTML = html;
  }

  // ---------------------------------------------------------------------------
  // Course Kit Modal Rendering
  // ---------------------------------------------------------------------------

  function renderCourseKitModal() {
    var swHtml = '';
    for (var c = 0; c < E.APPLE_COLORS.length; c++) {
      var hex = E.APPLE_COLORS[c];
      var sel = hex.toUpperCase() === ui.courseKit.selectedColor.toUpperCase();
      swHtml +=
        '<button type="button" class="color-swatch' + (sel ? ' is-selected' : '') + '" role="radio" aria-checked="' + (sel ? 'true' : 'false') + '" aria-label="Color ' + E.escapeHTML(hex) + '" data-ck-color="' + E.escapeHTML(hex) + '">' +
        '<span class="color-swatch-core" style="background:' + safeHex(hex) + '"></span></button>';
    }
    dom['ck-color-swatches'].innerHTML = swHtml;

    var kit = E.getState().courseKit;
    var dash = E.computeDashboard();
    var statsMap = Object.create(null);
    for (var b = 0; b < dash.subjectBreakdownAll.length; b++) {
      statsMap[dash.subjectBreakdownAll[b].subject.toLowerCase()] = dash.subjectBreakdownAll[b];
    }

    if (!kit.length) {
      dom['ck-list'].innerHTML =
        '<div class="empty-state">' +
        '<span class="empty-icon" aria-hidden="true"><i class="ph ph-books"></i></span>' +
        '<h3 class="empty-title">No subjects in Library yet</h3>' +
        '<p class="empty-copy">Add your active courses above—or save a new subject directly inside Capture.</p></div>';
      return;
    }

    var listHtml = '';
    for (var i = 0; i < kit.length; i++) {
      var subj = kit[i];
      var stats = statsMap[subj.name.toLowerCase()];
      var statCopy = stats ? formatHours(stats.hours) + ' logged · Avg ' + formatMasteryAvg(stats.avgConfidence) : '0 hrs logged · No ratings yet';
      listHtml +=
        '<div class="ck-row" role="listitem">' +
        '<div class="ck-row-info"><span class="subject-dot" style="background:' + safeHex(subj.color) + '" aria-hidden="true"></span>' +
        '<div class="ck-row-text"><div class="ck-row-name">' + E.escapeHTML(subj.name) + '</div>' +
        '<div class="ck-row-stats tabular">' + E.escapeHTML(statCopy) + '</div></div></div>' +
        '<button type="button" class="row-action-btn row-delete-btn" data-ck-remove="' + E.escapeHTML(subj.id) + '" aria-label="Remove ' + E.escapeHTML(subj.name) + ' from Library"><i class="ph ph-trash" aria-hidden="true"></i></button></div>';
    }
    dom['ck-list'].innerHTML = listHtml;
  }

  // ---------------------------------------------------------------------------
  // Studio Modal Rendering (Appearance, Goals & Data, Front Desk, Timers)
  // ---------------------------------------------------------------------------

  function renderStudioDeskCustomizer() {
    var st = E.getState();
    var desk = st.deskConfig;
    var showAlways = st.settings.showEntranceAlways !== false;

    var surfacesHtml = '';
    for (var i = 0; i < DESK_SURFACE_SWATCHES.length; i++) {
      var sf = DESK_SURFACE_SWATCHES[i];
      surfacesHtml +=
        '<button type="button" class="desk-surface-btn' + (desk.surface === sf.id ? ' is-selected' : '') + '" data-desk-surface="' + sf.id + '">' +
        '<span class="desk-surface-chip" style="background:' + sf.hex + '" aria-hidden="true"></span>' +
        '<span>' + sf.label + '</span></button>';
    }

    var booksHtml = '';
    for (var b = 0; b <= 4; b++) {
      var activeB = Number(desk.books) === b;
      booksHtml +=
        '<button type="button" class="segment-btn' + (activeB ? ' is-active' : '') + '" role="radio" aria-checked="' + (activeB ? 'true' : 'false') + '" data-desk-books="' + b + '">' + b + '</button>';
    }

    var props = [
      { key: 'notebook', label: 'Notebook & Stylus', icon: 'ph-notebook' },
      { key: 'mug', label: 'Ceramic Mug', icon: 'ph-coffee' },
      { key: 'plant', label: 'Minimal Plant', icon: 'ph-plant' },
      { key: 'clock', label: 'Desk Clock', icon: 'ph-clock' }
    ];
    var propsHtml = '';
    for (var p = 0; p < props.length; p++) {
      var pr = props[p];
      var on = Boolean(desk[pr.key]);
      propsHtml +=
        '<div class="desk-prop-tile">' +
        '<span class="desk-prop-label"><i class="ph ' + pr.icon + '" aria-hidden="true"></i><span>' + pr.label + '</span></span>' +
        '<button type="button" class="ios-switch" role="switch" aria-checked="' + (on ? 'true' : 'false') + '" aria-label="Toggle ' + pr.label + '" data-desk-prop-toggle="' + pr.key + '">' +
        '<span class="ios-switch-thumb" aria-hidden="true"></span></button></div>';
    }

    dom['studio-desk-customizer-root'].innerHTML =
      '<div class="desk-preview-box" id="studio-desk-preview">' +
      S.renderStudyDeskSVG(desk, { interactive: false, idPrefix: 'desk-prev' }) +
      '</div>' +
      '<div class="desk-controls-stack">' +
      '<div class="settings-block"><div class="settings-label">Surface Finish</div><div class="desk-surface-row">' + surfacesHtml + '</div></div>' +
      '<div class="settings-row"><span class="settings-label">Overhead Lamp</span>' +
      '<div class="segmented-control segmented-sm" role="radiogroup" aria-label="Overhead lamp">' +
      '<button type="button" class="segment-btn' + (desk.lamp === 'warm' ? ' is-active' : '') + '" role="radio" data-desk-lamp="warm">Warm</button>' +
      '<button type="button" class="segment-btn' + (desk.lamp === 'cool' ? ' is-active' : '') + '" role="radio" data-desk-lamp="cool">Cool</button>' +
      '<button type="button" class="segment-btn' + (desk.lamp === 'off' ? ' is-active' : '') + '" role="radio" data-desk-lamp="off">Off</button>' +
      '</div></div>' +
      '<div class="settings-row"><span class="settings-label">Book Stack (0–4)</span>' +
      '<div class="segmented-control segmented-sm" role="radiogroup" aria-label="Number of books">' + booksHtml + '</div></div>' +
      '<div class="settings-row"><span class="settings-label">Book Spine Palette</span>' +
      '<div class="segmented-control segmented-sm" role="radiogroup" aria-label="Book spine palette">' +
      '<button type="button" class="segment-btn' + (desk.bookPalette === 'monochrome' ? ' is-active' : '') + '" role="radio" data-desk-palette="monochrome">Mono</button>' +
      '<button type="button" class="segment-btn' + (desk.bookPalette === 'classic' ? ' is-active' : '') + '" role="radio" data-desk-palette="classic">Classic</button>' +
      '<button type="button" class="segment-btn' + (desk.bookPalette === 'slate' ? ' is-active' : '') + '" role="radio" data-desk-palette="slate">Slate</button>' +
      '</div></div>' +
      '<div class="desk-prop-grid">' + propsHtml + '</div>' +
      '<div class="settings-row"><div><div class="settings-label">Show Desk on New Session</div><div class="settings-hint">Skipped on reload inside the same browser tab</div></div>' +
      '<button type="button" class="ios-switch" role="switch" aria-checked="' + (showAlways ? 'true' : 'false') + '" aria-label="Show desk on new session" data-desk-show-always>' +
      '<span class="ios-switch-thumb" aria-hidden="true"></span></button></div>' +
      '<div class="desk-actions-bar"><span class="settings-hint">Changes persist live to <code>localStorage</code>.</span>' +
      '<button type="button" class="btn btn-tonal btn-sm" data-preview-entrance><i class="ph ph-laptop" aria-hidden="true"></i><span>Preview Entrance Now</span></button></div>' +
      '</div>';
  }

  function renderStudioTimersPane() {
    var settings = E.getState().settings;
    var faceBtns = '';
    for (var i = 0; i < S.TIMER_FACES.length; i++) {
      var f = S.TIMER_FACES[i];
      var active = settings.timerFace === f.id;
      faceBtns +=
        '<button type="button" class="segment-btn' + (active ? ' is-active' : '') + '" role="radio" aria-checked="' + (active ? 'true' : 'false') + '" data-default-face="' + f.id + '">' + f.label + '</button>';
    }

    var minBtns = '';
    var presets = [25, 45, 50];
    for (var m = 0; m < presets.length; m++) {
      var activeM = settings.defaultMinutes === presets[m];
      minBtns +=
        '<button type="button" class="segment-btn tabular' + (activeM ? ' is-active' : '') + '" role="radio" aria-checked="' + (activeM ? 'true' : 'false') + '" data-default-minutes="' + presets[m] + '">' + presets[m] + 'm</button>';
    }

    dom['studio-timers-root'].innerHTML =
      '<div class="timers-stack">' +
      '<div class="settings-row"><div><div class="settings-label">Default Timer Face</div><div class="settings-hint">Used by Timer and Launchpad Step 3</div></div>' +
      '<div class="segmented-control segmented-sm" role="radiogroup" aria-label="Default timer face">' + faceBtns + '</div></div>' +
      '<div class="settings-row"><div><div class="settings-label">Default Sprint Duration</div><div class="settings-hint">Initial countdown length for new sprints</div></div>' +
      '<div class="segmented-control segmented-sm" role="radiogroup" aria-label="Default sprint minutes">' + minBtns + '</div></div>' +
      '<div class="settings-row"><div><div class="settings-label">Completion Chime</div><div class="settings-hint">Gentle Web Audio glass marimba triad</div></div>' +
      '<div class="inline-btn-pair">' +
      '<button type="button" class="btn btn-tonal btn-sm" data-test-chime><i class="ph ph-speaker-high" aria-hidden="true"></i><span>Test Chime</span></button>' +
      '<button type="button" class="ios-switch" role="switch" aria-checked="' + (settings.chimeEnabled ? 'true' : 'false') + '" aria-label="Toggle completion chime" data-toggle-chime>' +
      '<span class="ios-switch-thumb" aria-hidden="true"></span></button></div></div>' +
      '<div class="settings-row"><div><div class="settings-label">Neglect Alert Threshold</div><div class="settings-hint">Days before Alerts flags a subject for revision</div></div>' +
      '<div class="neglect-stepper">' +
      '<input type="number" id="setting-neglect-days" class="glass-input tabular" min="1" max="14" value="' + E.escapeHTML(settings.neglectDays) + '" aria-label="Neglect alert days" />' +
      '<span class="settings-hint">days</span></div></div>' +
      '</div>';
  }

  function renderStudioModal() {
    var st = E.getState();
    var settings = st.settings;

    var themeBtns = dom['setting-theme-group'].querySelectorAll('[data-theme-value]');
    for (var t = 0; t < themeBtns.length; t++) {
      var activeT = themeBtns[t].getAttribute('data-theme-value') === settings.theme;
      themeBtns[t].classList.toggle('is-active', activeT);
      themeBtns[t].setAttribute('aria-checked', activeT ? 'true' : 'false');
    }

    var glassBtns = dom['setting-glass-group'].querySelectorAll('[data-glass-value]');
    for (var g = 0; g < glassBtns.length; g++) {
      var activeG = glassBtns[g].getAttribute('data-glass-value') === settings.glassDepth;
      glassBtns[g].classList.toggle('is-active', activeG);
      glassBtns[g].setAttribute('aria-checked', activeG ? 'true' : 'false');
    }

    dom['setting-reduced-motion'].setAttribute('aria-checked', settings.reducedMotion ? 'true' : 'false');

    var wpHtml = '';
    for (var i = 0; i < WALLPAPERS.length; i++) {
      var wp = WALLPAPERS[i];
      var isSel = wp.id === settings.wallpaper;
      wpHtml +=
        '<button type="button" class="wp-card' + (isSel ? ' is-selected' : '') + '" role="radio" aria-checked="' + (isSel ? 'true' : 'false') + '" data-wp-select="' + E.escapeHTML(wp.id) + '">' +
        '<div class="wp-preview" data-wp="' + E.escapeHTML(wp.id) + '"><span class="wp-check" aria-hidden="true"><i class="ph ph-check"></i></span></div>' +
        '<div class="wp-meta"><span class="wp-name">' + E.escapeHTML(wp.name) + '</span><span class="wp-polarity">' + (wp.polarity === 'light' ? 'Light' : 'Dark') + '</span></div>' +
        '</button>';
    }
    dom['wallpaper-grid'].innerHTML = wpHtml;

    dom['setting-goal-input'].value = String(st.weeklyGoalHours);
    dom['setting-horizon-name'].value = st.horizon ? st.horizon.name : '';
    dom['setting-horizon-date'].value = st.horizon ? st.horizon.date : '';
    clearInlineError(dom['err-weekly-goal'], dom['setting-goal-input']);
    clearInlineError(dom['err-horizon'], dom['setting-horizon-name']);
    dom['clear-all-confirm'].hidden = true;

    renderStudioDeskCustomizer();
    renderStudioTimersPane();
  }

  function setStudioTab(tabName) {
    ui.studioTab = tabName;
    var tabs = dom['studio-tabs'].querySelectorAll('[data-studio-tab]');
    for (var i = 0; i < tabs.length; i++) {
      var match = tabs[i].getAttribute('data-studio-tab') === tabName;
      tabs[i].classList.toggle('is-active', match);
      tabs[i].setAttribute('aria-selected', match ? 'true' : 'false');
    }
    var paneIds = ['appearance', 'goals', 'desk', 'timers', 'faqs'];
    for (var p = 0; p < paneIds.length; p++) {
      var el = document.getElementById('studio-pane-' + paneIds[p]);
      if (el) el.hidden = paneIds[p] !== tabName;
    }
  }

  function openStudio(tabName, focusSelector) {
    renderStudioModal();
    setStudioTab(tabName || ui.studioTab || 'appearance');
    openModal('studio-modal', focusSelector);
  }

  // ---------------------------------------------------------------------------
  // Navigation & Dock Sync (Strict monochrome ph icons)
  // ---------------------------------------------------------------------------

  function updateDockActiveStates() {
    var active = ui.activeView;
    var buttons = document.querySelectorAll('[data-dock-action]');
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var action = btn.getAttribute('data-dock-action');
      if (action === 'pulse' || action === 'chrono' || action === 'chronicle') {
        var isCurrent = action === active;
        btn.classList.toggle('is-active', isCurrent);
        if (isCurrent) btn.setAttribute('aria-current', 'page');
        else btn.removeAttribute('aria-current');
      }
    }
  }

  function navigateView(view) {
    var target = view === 'chrono' || view === 'chronicle' ? view : 'pulse';
    ui.activeView = target;
    updateDockActiveStates();

    if (target === 'chrono') {
      dom['workspace-primary'].hidden = true;
      dom['chrono-panel-root'].hidden = false;
      syncChronoFromActiveTimer();
      renderChronoUI();
      global.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    dom['chrono-panel-root'].hidden = true;
    dom['workspace-primary'].hidden = false;

    var behavior = prefersReducedMotionActive() ? 'auto' : 'smooth';
    if (target === 'chronicle') {
      dom['view-chronicle'].scrollIntoView({ behavior: behavior, block: 'start' });
    } else {
      global.scrollTo({ top: 0, behavior: behavior });
    }
  }

  // ---------------------------------------------------------------------------
  // Modal Lifecycle & Toast
  // ---------------------------------------------------------------------------

  function openModal(id, focusSelector) {
    var modal = dom[id] || document.getElementById(id);
    if (!modal) return;
    if (ui.modalExitTimers[id]) {
      global.clearTimeout(ui.modalExitTimers[id]);
      delete ui.modalExitTimers[id];
    }
    if (ui.openModalStack.indexOf(id) === -1) {
      ui.lastFocused[id] = document.activeElement;
      ui.openModalStack.push(id);
    }
    modal.hidden = false;
    void modal.offsetWidth;
    modal.classList.add('is-open');

    var focusTarget = focusSelector
      ? modal.querySelector(focusSelector)
      : modal.querySelector('input:not([type="hidden"]), button:not(.icon-close-btn)');
    if (focusTarget && typeof focusTarget.focus === 'function') {
      global.setTimeout(function () {
        if (modal.classList.contains('is-open')) focusTarget.focus({ preventScroll: true });
      }, 40);
    }
  }

  function closeModal(id) {
    var modal = dom[id] || document.getElementById(id);
    if (!modal || modal.hidden) return;
    var idx = ui.openModalStack.indexOf(id);
    if (idx !== -1) ui.openModalStack.splice(idx, 1);
    modal.classList.remove('is-open');
    if (ui.modalExitTimers[id]) global.clearTimeout(ui.modalExitTimers[id]);
    ui.modalExitTimers[id] = global.setTimeout(function () {
      modal.hidden = true;
      delete ui.modalExitTimers[id];
    }, prefersReducedMotionActive() ? 90 : EXIT_DURATION_MS);

    var prev = ui.lastFocused[id];
    if (prev && typeof prev.focus === 'function' && document.contains(prev)) {
      prev.focus({ preventScroll: true });
    }
    delete ui.lastFocused[id];
  }

  function dismissToast() {
    if (ui.toastTimer) {
      global.clearTimeout(ui.toastTimer);
      ui.toastTimer = null;
    }
    if (ui.activeToast) {
      var el = ui.activeToast;
      ui.activeToast = null;
      el.classList.remove('is-open');
      global.setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 180);
    }
  }

  function showToast(message, options) {
    var opts = options || {};
    dismissToast();
    var toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    var msgSpan = document.createElement('span');
    msgSpan.className = 'toast-msg';
    msgSpan.textContent = String(message || '');
    toast.appendChild(msgSpan);
    if (typeof opts.onUndo === 'function') {
      var undoBtn = document.createElement('button');
      undoBtn.type = 'button';
      undoBtn.className = 'toast-undo-btn';
      undoBtn.textContent = opts.undoLabel || 'Undo';
      undoBtn.addEventListener('click', function () {
        dismissToast();
        opts.onUndo();
      });
      toast.appendChild(undoBtn);
    }
    dom['toast-region'].appendChild(toast);
    void toast.offsetWidth;
    toast.classList.add('is-open');
    ui.activeToast = toast;
    ui.toastTimer = global.setTimeout(dismissToast, typeof opts.duration === 'number' ? opts.duration : 3200);
  }

  // ---------------------------------------------------------------------------
  // Quick Log Controller (F1 & F3)
  // ---------------------------------------------------------------------------

  function clearInlineError(errEl, inputEl) {
    if (errEl) {
      errEl.hidden = true;
      errEl.textContent = '';
    }
    if (inputEl) inputEl.classList.remove('is-invalid');
  }

  function showInlineError(errEl, inputEl, message) {
    if (errEl) {
      errEl.textContent = message;
      errEl.hidden = false;
    }
    if (inputEl) inputEl.classList.add('is-invalid');
  }

  function clearAllQuickLogErrors() {
    clearInlineError(dom['ql-err-date'], dom['ql-date']);
    clearInlineError(dom['ql-err-subject'], dom['ql-subject']);
    clearInlineError(dom['ql-err-topic'], dom['ql-topic']);
    clearInlineError(dom['ql-err-minutes'], dom['ql-minutes']);
    clearInlineError(dom['ql-err-confidence'], null);
  }

  function setQuickLogConfidence(value) {
    var num = Number(value);
    if (!Number.isInteger(num) || num < 1 || num > 5) num = 3;
    ui.quickLog.confidence = num;
    var btns = dom['ql-confidence-selector'].querySelectorAll('[data-confidence]');
    for (var i = 0; i < btns.length; i++) {
      var active = Number(btns[i].getAttribute('data-confidence')) === num;
      btns[i].classList.toggle('is-active', active);
      btns[i].setAttribute('aria-checked', active ? 'true' : 'false');
    }
    clearInlineError(dom['ql-err-confidence'], null);
  }

  function setKitSaveChoice(shouldSave) {
    ui.quickLog.addToCourseKit = Boolean(shouldSave);
    var btns = dom['ql-kit-choice'].querySelectorAll('[data-kit-save]');
    for (var i = 0; i < btns.length; i++) {
      var active = (btns[i].getAttribute('data-kit-save') === 'true') === ui.quickLog.addToCourseKit;
      btns[i].classList.toggle('is-active', active);
      btns[i].setAttribute('aria-checked', active ? 'true' : 'false');
    }
  }

  function renderQuickLogKitChips() {
    var kit = E.getState().courseKit;
    var cur = dom['ql-subject'].value.trim().toLowerCase();
    var html = '';
    for (var i = 0; i < kit.length; i++) {
      var item = kit[i];
      html +=
        '<button type="button" class="kit-pick-chip' + (item.name.toLowerCase() === cur ? ' is-selected' : '') + '" data-pick-subject="' + E.escapeHTML(item.name) + '" title="' + E.escapeHTML(item.name) + '">' +
        '<span class="subject-dot" style="background:' + safeHex(item.color) + '" aria-hidden="true"></span>' +
        '<span>' + E.escapeHTML(item.name) + '</span></button>';
    }
    dom['ql-kit-chips'].innerHTML = html;
  }

  function updateSmartCourseKitPrompt() {
    var raw = dom['ql-subject'].value.trim();
    renderQuickLogKitChips();
    if (!raw || E.isSubjectInCourseKit(raw)) {
      dom['ql-kit-prompt'].hidden = true;
      return;
    }
    dom['ql-kit-prompt-text'].textContent = '“' + (raw.length > 22 ? raw.slice(0, 21) + '…' : raw) + '” isn’t in Library yet';
    dom['ql-kit-prompt'].hidden = false;
  }

  function openQuickLog(options) {
    var opts = options || {};
    ui.quickLog.editId = opts.editId || null;
    ui.quickLog.isSubmitting = false;
    clearAllQuickLogErrors();

    var today = E.getTodayISO();
    dom['ql-date'].setAttribute('max', today);

    if (ui.quickLog.editId) {
      var sessions = E.getState().sessions;
      var record = null;
      for (var i = 0; i < sessions.length; i++) {
        if (sessions[i].id === ui.quickLog.editId) { record = sessions[i]; break; }
      }
      if (!record) { showToast('Session not found.'); return; }
      dom['ql-title'].textContent = 'Edit Session';
      dom['ql-subtitle'].textContent = 'Changes update Command Centre, charts, and Alerts immediately';
      dom['ql-submit-btn'].textContent = 'Update Session';
      dom['ql-date'].value = record.date;
      dom['ql-subject'].value = record.subject;
      dom['ql-topic'].value = record.topic || '';
      dom['ql-minutes'].value = String(record.minutes);
      setQuickLogConfidence(record.confidence);
      setKitSaveChoice(false);
    } else {
      dom['ql-title'].textContent = 'Capture';
      dom['ql-subtitle'].textContent = 'Record a study session · Updates Command Centre & Alerts live';
      dom['ql-submit-btn'].textContent = 'Save Session';
      dom['ql-date'].value = opts.date || today;
      dom['ql-subject'].value = opts.subject || '';
      dom['ql-topic'].value = opts.topic || '';
      dom['ql-minutes'].value = opts.minutes ? String(opts.minutes) : '';
      setQuickLogConfidence(opts.confidence || 3);
      setKitSaveChoice(true);
    }

    updateSmartCourseKitPrompt();
    openModal('quick-log-modal', opts.subject ? '#ql-minutes' : '#ql-subject');
  }

  function handleQuickLogSubmit(evt) {
    evt.preventDefault();
    if (ui.quickLog.isSubmitting) return;
    ui.quickLog.isSubmitting = true;
    clearAllQuickLogErrors();

    var trimmed = dom['ql-subject'].value.trim();
    var isNew = trimmed.length > 0 && !E.isSubjectInCourseKit(trimmed);
    var res = E.saveSession(
      {
        date: dom['ql-date'].value,
        subject: dom['ql-subject'].value,
        topic: dom['ql-topic'].value,
        minutes: dom['ql-minutes'].value,
        confidence: ui.quickLog.confidence
      },
      { editId: ui.quickLog.editId, addToCourseKit: isNew && ui.quickLog.addToCourseKit }
    );

    if (!res.ok) {
      ui.quickLog.isSubmitting = false;
      var firstInvalid = null;
      if (res.errors.date) { showInlineError(dom['ql-err-date'], dom['ql-date'], res.errors.date); firstInvalid = firstInvalid || dom['ql-date']; }
      if (res.errors.minutes) { showInlineError(dom['ql-err-minutes'], dom['ql-minutes'], res.errors.minutes); firstInvalid = firstInvalid || dom['ql-minutes']; }
      if (res.errors.subject) { showInlineError(dom['ql-err-subject'], dom['ql-subject'], res.errors.subject); firstInvalid = firstInvalid || dom['ql-subject']; }
      if (res.errors.topic) { showInlineError(dom['ql-err-topic'], dom['ql-topic'], res.errors.topic); firstInvalid = firstInvalid || dom['ql-topic']; }
      if (res.errors.confidence) showInlineError(dom['ql-err-confidence'], null, res.errors.confidence);
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    var wasEdit = ui.quickLog.editId !== null;
    closeModal('quick-log-modal');
    ui.quickLog.isSubmitting = false;
    renderAll();
    showToast(wasEdit ? 'Updated ' + res.record.subject : 'Saved ' + res.record.subject + ' (' + res.record.minutes + ' min)');
  }

  function triggerDownload(content, filename, mimeType) {
    var blob = new Blob([content], { type: mimeType });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    global.setTimeout(function () { URL.revokeObjectURL(url); }, 500);
  }

  function clearAllFilters() {
    ui.filters = { search: '', subject: 'ALL', fromDate: '', toDate: '' };
    dom['chr-search'].value = '';
    dom['chr-subject'].value = 'ALL';
    dom['chr-from'].value = '';
    dom['chr-to'].value = '';
    renderChronicle();
  }

  // ---------------------------------------------------------------------------
  // Master Synchronous Render
  // ---------------------------------------------------------------------------

  function renderAll() {
    applyAppearance();
    renderStatusBar();
    renderPulse();
    renderChronicle();
    if (!dom['chrono-panel-root'].hidden) renderChronoUI();
    if (!dom['course-kit-modal'].hidden) renderCourseKitModal();
    if (!dom['studio-modal'].hidden) renderStudioModal();
  }

  // ---------------------------------------------------------------------------
  // Event Binding
  // ---------------------------------------------------------------------------

  function bindEvents() {
    if (mobileMQ && typeof mobileMQ.addEventListener === 'function') {
      mobileMQ.addEventListener('change', renderStatusBar);
    }

    // Study Desk Entrance triggers
    dom['desk-start-btn'].addEventListener('click', dismissDeskEntrance);
    dom['desk-thought-cycle'].addEventListener('click', function (evt) {
      evt.stopPropagation();
      ui.thoughtIndex = (ui.thoughtIndex + 1) % STUDY_THOUGHTS.length;
      renderDeskThought();
    });
    dom['desk-svg-host'].addEventListener('click', function (evt) {
      if (evt.target.closest('[data-laptop="true"]')) dismissDeskEntrance();
    });
    dom['status-desk-replay-btn'].addEventListener('click', showDeskEntrance);
    dom['status-faq-btn'].addEventListener('click', function () { openStudio('faqs'); });

    // Brand & Status Bar
    dom['brand-mark'].addEventListener('click', function (evt) {
      evt.preventDefault();
      navigateView('pulse');
    });
    dom['status-progress-pill'].addEventListener('click', function () { openStudio('goals', '#setting-goal-input'); });
    dom['status-horizon-pill'].addEventListener('click', function () { openStudio('goals', '#setting-horizon-name'); });
    dom['live-timer-pill'].addEventListener('click', function () { navigateView('chrono'); });
    dom['status-alert-btn'].addEventListener('click', function () {
      navigateView('pulse');
      global.setTimeout(function () {
        dom['focus-radar'].scrollIntoView({ behavior: prefersReducedMotionActive() ? 'auto' : 'smooth', block: 'center' });
      }, 20);
    });

    dom['pulse-quick-log-btn'].addEventListener('click', function () { openQuickLog(); });
    dom['coach-log-btn'].addEventListener('click', function () {
      var coach = ui.latestCoach || E.computeCoachSuggestion(E.computeDashboard());
      openQuickLog({ subject: coach.recommendedSubject, minutes: coach.recommendedMinutes });
    });

    // Global delegated clicks
    document.addEventListener('click', function (evt) {
      var logSubjBtn = evt.target.closest('[data-alert-log-subject]');
      if (logSubjBtn) { openQuickLog({ subject: logSubjBtn.getAttribute('data-alert-log-subject') }); return; }

      if (evt.target.closest('[data-open-quick-log]')) { openQuickLog(); return; }

      var navBtn = evt.target.closest('[data-nav-view]');
      if (navBtn) { navigateView(navBtn.getAttribute('data-nav-view')); return; }

      if (evt.target.closest('[data-clear-filters-action]')) { clearAllFilters(); return; }

      var closeBtn = evt.target.closest('[data-close-modal]');
      if (closeBtn) { closeModal(closeBtn.getAttribute('data-close-modal')); return; }

      var dockBtn = evt.target.closest('[data-dock-action]');
      if (dockBtn) {
        var action = dockBtn.getAttribute('data-dock-action');
        if (action === 'pulse') navigateView('pulse');
        else if (action === 'chronicle') navigateView('chronicle');
        else if (action === 'chrono') navigateView('chrono');
        else if (action === 'quick-log') openQuickLog();
        else if (action === 'launchpad') openLaunchpad();
        else if (action === 'course-kit') { renderCourseKitModal(); openModal('course-kit-modal', '#ck-name-input'); }
        else if (action === 'studio') openStudio(ui.studioTab);
      }
    });

    // Chart scope toggle
    dom['chart-scope-tabs'].addEventListener('click', function (evt) {
      var btn = evt.target.closest('[data-chart-scope]');
      if (!btn) return;
      var scope = btn.getAttribute('data-chart-scope');
      if (scope === ui.chartScope) return;
      ui.chartScope = scope;
      var tabs = dom['chart-scope-tabs'].querySelectorAll('[data-chart-scope]');
      for (var i = 0; i < tabs.length; i++) {
        var active = tabs[i].getAttribute('data-chart-scope') === scope;
        tabs[i].classList.toggle('is-active', active);
        tabs[i].setAttribute('aria-selected', active ? 'true' : 'false');
      }
      renderSubjectChart(E.computeDashboard());
    });

    // Chronicle filters & delegation
    dom['chr-search'].addEventListener('input', function () { ui.filters.search = dom['chr-search'].value; renderChronicle(); });
    dom['chr-search-clear'].addEventListener('click', function () { ui.filters.search = ''; dom['chr-search'].value = ''; renderChronicle(); dom['chr-search'].focus(); });
    dom['chr-subject'].addEventListener('change', function () { ui.filters.subject = dom['chr-subject'].value; renderChronicle(); });
    dom['chr-from'].addEventListener('change', function () { ui.filters.fromDate = dom['chr-from'].value; renderChronicle(); });
    dom['chr-to'].addEventListener('change', function () { ui.filters.toDate = dom['chr-to'].value; renderChronicle(); });
    dom['chr-clear-filters'].addEventListener('click', clearAllFilters);

    dom['chronicle-list'].addEventListener('click', function (evt) {
      var btn = evt.target.closest('[data-action]');
      if (!btn) return;
      var action = btn.getAttribute('data-action');
      var id = btn.getAttribute('data-id');
      if (action === 'edit') {
        openQuickLog({ editId: id });
      } else if (action === 'delete') {
        var del = E.deleteSession(id);
        if (del.ok && del.deleted) {
          renderAll();
          var rec = del.deleted;
          showToast('Deleted ' + rec.subject, {
            duration: 5000,
            undoLabel: 'Undo',
            onUndo: function () {
              var restored = E.restoreSession(rec);
              if (restored.ok) { renderAll(); showToast('Restored ' + restored.record.subject, { duration: 2400 }); }
            }
          });
        }
      }
    });

    // Chrono Controls
    dom['chrono-mode-tabs'].addEventListener('click', function (evt) {
      var btn = evt.target.closest('[data-chrono-mode]');
      if (!btn) return;
      var mode = btn.getAttribute('data-chrono-mode');
      ui.chrono.mode = mode;
      E.setActiveTimer(null);
      renderChronoUI();
      renderStatusBar();
    });

    dom['chrono-face-tabs'].addEventListener('click', function (evt) {
      var btn = evt.target.closest('[data-chrono-face]');
      if (!btn) return;
      var face = btn.getAttribute('data-chrono-face');
      ui.chrono.face = face;
      E.updateSettings({ timerFace: face });
      var active = E.getState().activeTimer;
      if (active) E.setActiveTimer(Object.assign({}, active, { face: face }));
      renderChronoUI();
    });

    dom['chrono-duration-group'].addEventListener('click', function (evt) {
      var btn = evt.target.closest('[data-chrono-duration]');
      if (!btn) return;
      var mins = Number(btn.getAttribute('data-chrono-duration'));
      ui.chrono.durationMinutes = mins;
      dom['chrono-custom-minutes'].value = '';
      var active = E.getState().activeTimer;
      if (!active || active.status !== 'running') {
        E.setActiveTimer(null);
      }
      renderChronoUI();
      renderStatusBar();
    });

    dom['chrono-custom-minutes'].addEventListener('input', function () {
      var val = Math.round(Number(dom['chrono-custom-minutes'].value));
      if (isFinite(val) && val >= 1 && val <= 180) {
        ui.chrono.durationMinutes = val;
        if (!E.getState().activeTimer) renderChronoUI();
      }
    });

    dom['chrono-subject'].addEventListener('input', function () {
      ui.chrono.subject = dom['chrono-subject'].value;
      renderChronoKitChips();
    });

    dom['chrono-topic'].addEventListener('input', function () {
      ui.chrono.topic = dom['chrono-topic'].value;
    });

    dom['chrono-kit-chips'].addEventListener('click', function (evt) {
      var chip = evt.target.closest('[data-chrono-pick-subject]');
      if (!chip) return;
      ui.chrono.subject = chip.getAttribute('data-chrono-pick-subject');
      dom['chrono-subject'].value = ui.chrono.subject;
      renderChronoKitChips();
    });

    dom['chrono-toggle-btn'].addEventListener('click', function () {
      toggleActiveTimer({
        mode: ui.chrono.mode,
        durationMinutes: ui.chrono.durationMinutes,
        face: ui.chrono.face,
        subject: dom['chrono-subject'].value,
        topic: dom['chrono-topic'].value
      });
    });

    dom['chrono-reset-btn'].addEventListener('click', resetActiveTimer);
    dom['chrono-finish-btn'].addEventListener('click', finishChronoAndLog);

    // Launchpad Modal Events
    dom['lp-back-btn'].addEventListener('click', function () {
      if (ui.launchpad.step === 1) closeModal('launchpad-modal-root');
      else { ui.launchpad.step -= 1; renderLaunchpadStep(); }
    });
    dom['lp-next-btn'].addEventListener('click', advanceLaunchpad);
    dom['lp-subject'].addEventListener('input', function () {
      ui.launchpad.subject = dom['lp-subject'].value;
      clearInlineError(dom['lp-err-subject'], dom['lp-subject']);
      updateLaunchpadKitPrompt();
    });
    dom['lp-topic'].addEventListener('input', function () { ui.launchpad.topic = dom['lp-topic'].value; });
    dom['lp-kit-chips'].addEventListener('click', function (evt) {
      var chip = evt.target.closest('[data-lp-pick-subject]');
      if (!chip) return;
      ui.launchpad.subject = chip.getAttribute('data-lp-pick-subject');
      dom['lp-subject'].value = ui.launchpad.subject;
      clearInlineError(dom['lp-err-subject'], dom['lp-subject']);
      updateLaunchpadKitPrompt();
    });
    dom['lp-kit-choice'].addEventListener('click', function (evt) {
      var btn = evt.target.closest('[data-lp-kit-save]');
      if (btn) setLaunchpadKitSave(btn.getAttribute('data-lp-kit-save') === 'true');
    });
    dom['lp-step-3'].addEventListener('click', function (evt) {
      var dur = evt.target.closest('[data-lp-duration]');
      if (dur) {
        ui.launchpad.durationMinutes = Number(dur.getAttribute('data-lp-duration'));
        dom['lp-custom-minutes'].value = '';
        if (!E.getState().activeTimer || E.getState().activeTimer.status !== 'running') {
          E.setActiveTimer(null);
        }
        renderLaunchpadStep();
        return;
      }
      var faceBtn = evt.target.closest('[data-lp-face]');
      if (faceBtn) {
        var face = faceBtn.getAttribute('data-lp-face');
        ui.launchpad.face = face;
        ui.chrono.face = face;
        E.updateSettings({ timerFace: face });
        var act = E.getState().activeTimer;
        if (act) E.setActiveTimer(Object.assign({}, act, { face: face }));
        renderLaunchpadStep();
      }
    });
    dom['lp-custom-minutes'].addEventListener('input', function () {
      var v = Math.round(Number(dom['lp-custom-minutes'].value));
      if (isFinite(v) && v >= 1 && v <= 180) {
        ui.launchpad.durationMinutes = v;
        if (!E.getState().activeTimer) renderLaunchpadStep();
      }
    });
    dom['lp-sprint-toggle-btn'].addEventListener('click', function () {
      toggleActiveTimer({
        mode: 'countdown',
        durationMinutes: ui.launchpad.durationMinutes,
        face: ui.launchpad.face,
        subject: ui.launchpad.subject,
        topic: ui.launchpad.topic
      });
    });
    dom['lp-already-studied-btn'].addEventListener('click', function () {
      ui.launchpad.loggedMinutes = ui.launchpad.durationMinutes;
      ui.launchpad.step = 4;
      renderLaunchpadStep();
    });
    dom['lp-confidence-selector'].addEventListener('click', function (evt) {
      var btn = evt.target.closest('[data-lp-confidence]');
      if (btn) setLaunchpadConfidence(btn.getAttribute('data-lp-confidence'));
    });

    // Quick Log Form events
    dom['quick-log-form'].addEventListener('submit', handleQuickLogSubmit);
    dom['ql-date'].addEventListener('input', function () { clearInlineError(dom['ql-err-date'], dom['ql-date']); });
    dom['ql-minutes'].addEventListener('input', function () { clearInlineError(dom['ql-err-minutes'], dom['ql-minutes']); });
    dom['ql-subject'].addEventListener('input', function () { clearInlineError(dom['ql-err-subject'], dom['ql-subject']); updateSmartCourseKitPrompt(); });
    dom['ql-topic'].addEventListener('input', function () { clearInlineError(dom['ql-err-topic'], dom['ql-topic']); });
    dom['quick-log-form'].addEventListener('click', function (evt) {
      var addChip = evt.target.closest('[data-add-minutes]');
      if (addChip) {
        var current = Number(dom['ql-minutes'].value);
        dom['ql-minutes'].value = String(Math.round(((isFinite(current) && current > 0 ? current : 0) + Number(addChip.getAttribute('data-add-minutes'))) * 100) / 100);
        clearInlineError(dom['ql-err-minutes'], dom['ql-minutes']);
        return;
      }
      var pick = evt.target.closest('[data-pick-subject]');
      if (pick) { dom['ql-subject'].value = pick.getAttribute('data-pick-subject'); clearInlineError(dom['ql-err-subject'], dom['ql-subject']); updateSmartCourseKitPrompt(); return; }
      var kitToggle = evt.target.closest('[data-kit-save]');
      if (kitToggle) { setKitSaveChoice(kitToggle.getAttribute('data-kit-save') === 'true'); return; }
      var confBtn = evt.target.closest('[data-confidence]');
      if (confBtn) setQuickLogConfidence(confBtn.getAttribute('data-confidence'));
    });

    // Course Kit events
    dom['course-kit-form'].addEventListener('submit', function (evt) {
      evt.preventDefault();
      clearInlineError(dom['ck-err-name'], dom['ck-name-input']);
      var res = E.addCourseKitSubject(dom['ck-name-input'].value, ui.courseKit.selectedColor);
      if (!res.ok) { showInlineError(dom['ck-err-name'], dom['ck-name-input'], res.errors.name || 'Enter a valid subject name.'); return; }
      dom['ck-name-input'].value = '';
      ui.courseKit.selectedColor = E.APPLE_COLORS[E.getState().courseKit.length % E.APPLE_COLORS.length];
      renderAll();
      showToast(res.duplicate ? res.record.name + ' is already in Library' : 'Added ' + res.record.name + ' to Library');
    });
    dom['ck-name-input'].addEventListener('input', function () { clearInlineError(dom['ck-err-name'], dom['ck-name-input']); });
    dom['ck-color-swatches'].addEventListener('click', function (evt) {
      var sw = evt.target.closest('[data-ck-color]');
      if (sw) { ui.courseKit.selectedColor = sw.getAttribute('data-ck-color'); renderCourseKitModal(); }
    });
    dom['ck-list'].addEventListener('click', function (evt) {
      var rm = evt.target.closest('[data-ck-remove]');
      if (!rm) return;
      var res = E.removeCourseKitSubject(rm.getAttribute('data-ck-remove'));
      if (res.ok && res.removed) { renderAll(); showToast('Removed ' + res.removed.name + ' from Library'); }
    });

    // Studio Tabs & Appearance
    dom['studio-tabs'].addEventListener('click', function (evt) {
      var tab = evt.target.closest('[data-studio-tab]');
      if (tab) setStudioTab(tab.getAttribute('data-studio-tab'));
    });
    dom['setting-theme-group'].addEventListener('click', function (evt) {
      var btn = evt.target.closest('[data-theme-value]');
      if (btn) { E.updateSettings({ theme: btn.getAttribute('data-theme-value') }); applyAppearance(); renderStudioModal(); }
    });
    dom['setting-glass-group'].addEventListener('click', function (evt) {
      var btn = evt.target.closest('[data-glass-value]');
      if (btn) { E.updateSettings({ glassDepth: btn.getAttribute('data-glass-value') }); applyAppearance(); renderStudioModal(); }
    });
    dom['setting-reduced-motion'].addEventListener('click', function () {
      E.updateSettings({ reducedMotion: !E.getState().settings.reducedMotion });
      applyAppearance();
      renderStudioModal();
    });
    dom['wallpaper-grid'].addEventListener('click', function (evt) {
      var card = evt.target.closest('[data-wp-select]');
      if (card) { E.updateSettings({ wallpaper: card.getAttribute('data-wp-select') }); applyAppearance(); renderStudioModal(); }
    });

    // Studio Front Desk Customizer events
    dom['studio-desk-customizer-root'].addEventListener('click', function (evt) {
      var surf = evt.target.closest('[data-desk-surface]');
      if (surf) { E.updateDeskConfig({ surface: surf.getAttribute('data-desk-surface') }); renderStudioDeskCustomizer(); return; }
      var lamp = evt.target.closest('[data-desk-lamp]');
      if (lamp) { E.updateDeskConfig({ lamp: lamp.getAttribute('data-desk-lamp') }); renderStudioDeskCustomizer(); return; }
      var books = evt.target.closest('[data-desk-books]');
      if (books) { E.updateDeskConfig({ books: Number(books.getAttribute('data-desk-books')) }); renderStudioDeskCustomizer(); return; }
      var pal = evt.target.closest('[data-desk-palette]');
      if (pal) { E.updateDeskConfig({ bookPalette: pal.getAttribute('data-desk-palette') }); renderStudioDeskCustomizer(); return; }
      var prop = evt.target.closest('[data-desk-prop-toggle]');
      if (prop) {
        var key = prop.getAttribute('data-desk-prop-toggle');
        var patch = {};
        patch[key] = !E.getState().deskConfig[key];
        E.updateDeskConfig(patch);
        renderStudioDeskCustomizer();
        return;
      }
      if (evt.target.closest('[data-desk-show-always]')) {
        E.updateSettings({ showEntranceAlways: !(E.getState().settings.showEntranceAlways !== false) });
        renderStudioDeskCustomizer();
        return;
      }
      if (evt.target.closest('[data-preview-entrance]')) {
        closeModal('studio-modal');
        showDeskEntrance();
      }
    });

    // Studio Timers events
    dom['studio-timers-root'].addEventListener('click', function (evt) {
      var faceBtn = evt.target.closest('[data-default-face]');
      if (faceBtn) {
        var face = faceBtn.getAttribute('data-default-face');
        E.updateSettings({ timerFace: face });
        ui.chrono.face = face;
        renderStudioTimersPane();
        if (!dom['chrono-panel-root'].hidden) renderChronoUI();
        return;
      }
      var minBtn = evt.target.closest('[data-default-minutes]');
      if (minBtn) {
        var mins = Number(minBtn.getAttribute('data-default-minutes'));
        E.updateSettings({ defaultMinutes: mins });
        if (!E.getState().activeTimer) ui.chrono.durationMinutes = mins;
        renderStudioTimersPane();
        if (!dom['chrono-panel-root'].hidden) renderChronoUI();
        return;
      }
      if (evt.target.closest('[data-test-chime]')) { playChime(true); showToast('Played completion chime'); return; }
      if (evt.target.closest('[data-toggle-chime]')) {
        E.updateSettings({ chimeEnabled: !E.getState().settings.chimeEnabled });
        renderStudioTimersPane();
      }
    });
    dom['studio-timers-root'].addEventListener('change', function (evt) {
      if (evt.target && evt.target.id === 'setting-neglect-days') {
        var val = Math.max(1, Math.min(14, Math.round(Number(evt.target.value) || 3)));
        evt.target.value = String(val);
        E.updateSettings({ neglectDays: val });
        renderAll();
      }
    });

    // Studio Goals & Data
    dom['goal-form'].addEventListener('submit', function (evt) {
      evt.preventDefault();
      clearInlineError(dom['err-weekly-goal'], dom['setting-goal-input']);
      var res = E.setWeeklyGoal(dom['setting-goal-input'].value);
      if (!res.ok) { showInlineError(dom['err-weekly-goal'], dom['setting-goal-input'], res.errors.weeklyGoalHours || 'Invalid goal.'); return; }
      renderAll();
      showToast('Weekly goal set to ' + formatHours(res.weeklyGoalHours));
    });
    dom['horizon-form'].addEventListener('submit', function (evt) {
      evt.preventDefault();
      clearInlineError(dom['err-horizon'], dom['setting-horizon-name']);
      var name = dom['setting-horizon-name'].value.trim();
      var date = dom['setting-horizon-date'].value.trim();
      if (!name && !date) { E.setHorizon(null); renderAll(); showToast('Countdown exam cleared'); return; }
      var res = E.setHorizon({ name: name, date: date });
      if (!res.ok) {
        showInlineError(dom['err-horizon'], res.errors.date ? dom['setting-horizon-date'] : dom['setting-horizon-name'], res.errors.name || res.errors.date || 'Invalid exam.');
        return;
      }
      renderAll();
      showToast('Pinned ' + res.horizon.name);
    });
    dom['horizon-clear-btn'].addEventListener('click', function () {
      E.setHorizon(null);
      dom['setting-horizon-name'].value = '';
      dom['setting-horizon-date'].value = '';
      clearInlineError(dom['err-horizon'], dom['setting-horizon-name']);
      renderAll();
      showToast('Countdown exam cleared');
    });
    dom['btn-load-sample'].addEventListener('click', function () {
      var res = E.loadSampleData();
      if (res.ok) { renderAll(); showToast('Loaded ' + res.seededCount + ' sample sessions'); }
    });
    dom['btn-export-json'].addEventListener('click', function () {
      triggerDownload(E.exportJSON(), 'studysprint-backup-' + E.getTodayISO() + '.json', 'application/json;charset=utf-8');
      showToast('Exported JSON backup');
    });
    dom['btn-export-csv'].addEventListener('click', function () {
      triggerDownload(E.exportCSV(), 'studysprint-sessions-' + E.getTodayISO() + '.csv', 'text/csv;charset=utf-8');
      showToast('Exported CSV spreadsheet');
    });
    dom['btn-clear-all-trigger'].addEventListener('click', function () { dom['clear-all-confirm'].hidden = false; });
    dom['btn-clear-all-cancel'].addEventListener('click', function () { dom['clear-all-confirm'].hidden = true; });
    dom['btn-clear-all-confirm'].addEventListener('click', function () {
      E.resetAllData();
      clearAllFilters();
      dom['clear-all-confirm'].hidden = true;
      renderAll();
      showToast('All local data cleared');
    });

    // Global Keyboard Shortcuts: N (Capture), L (Launchpad), / (Search Archive), Esc (Close)
    document.addEventListener('keydown', function (evt) {
      if (evt.key === 'Escape') {
        if (ui.openModalStack.length > 0) {
          evt.preventDefault();
          closeModal(ui.openModalStack[ui.openModalStack.length - 1]);
        }
        return;
      }
      if (evt.metaKey || evt.ctrlKey || evt.altKey) return;
      if (!dom['desk-entrance-root'].hidden) return;
      if (isTypingTarget(document.activeElement)) return;
      if (ui.openModalStack.length > 0) return;

      if (evt.key === 'n' || evt.key === 'N') {
        evt.preventDefault();
        openQuickLog();
      } else if (evt.key === 'l' || evt.key === 'L') {
        evt.preventDefault();
        openLaunchpad();
      } else if (evt.key === '/') {
        evt.preventDefault();
        navigateView('chronicle');
        global.setTimeout(function () { dom['chr-search'].focus(); }, 40);
      }
    });

    E.subscribe(function (evt) {
      if (evt.event === 'timer:updated' || evt.event === 'data:loaded' || evt.event === 'session:saved' || evt.event === 'session:deleted' || evt.event === 'session:restored') {
        renderStatusBar();
      }
    });
  }

  function init() {
    cacheDOM();
    syncChronoFromActiveTimer();
    bindEvents();
    updateDockActiveStates();
    renderAll();
    maybeShowInitialDeskEntrance();
  }

  global.StudySprintApp = Object.freeze({
    renderAll: renderAll,
    renderStatusBar: renderStatusBar,
    openQuickLog: openQuickLog,
    openLaunchpad: openLaunchpad,
    openStudio: openStudio,
    openModal: openModal,
    closeModal: closeModal,
    navigateView: navigateView,
    showDeskEntrance: showDeskEntrance,
    dismissDeskEntrance: dismissDeskEntrance,
    playChime: playChime,
    showToast: showToast,
    WALLPAPERS: WALLPAPERS
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
