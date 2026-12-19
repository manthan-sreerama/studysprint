(function (global) {
  'use strict';

  var SCHEMA_VERSION = 1;

  var STORAGE_KEYS = Object.freeze({
    sessions: 'studysprint_v1_sessions',
    weeklyGoalHours: 'studysprint_v1_weekly_goal_hours',
    courseKit: 'studysprint_v1_course_kit',
    horizon: 'studysprint_v1_horizon',
    activeTimer: 'studysprint_v1_active_timer',
    settings: 'studysprint_v1_settings',
    deskConfig: 'studysprint_v1_desk_config'
  });

  var APPLE_COLORS = Object.freeze([
    '#007AFF', // Blue
    '#34C759', // Green
    '#FF9500', // Orange
    '#AF52DE', // Purple
    '#FF2D55', // Pink
    '#30B0C7', // Teal
    '#5856D6', // Indigo
    '#FF3B30'  // Red
  ]);

  var DEFAULT_WEEKLY_GOAL_HOURS = 10;

  var DEFAULT_SETTINGS = Object.freeze({
    theme: 'auto',
    wallpaper: 'tahoe-mist',
    glassDepth: 'standard',
    reducedMotion: false,
    timerFace: 'digital',
    defaultMinutes: 25,
    chimeEnabled: true,
    neglectDays: 3,
    showEntranceAlways: true
  });

  var DEFAULT_DESK_CONFIG = Object.freeze({
    surface: 'obsidian',
    lamp: 'warm',
    books: 3,
    bookPalette: 'classic',
    mug: true,
    plant: true,
    notebook: true,
    clock: false,
    customProps: {}
  });

  var VALID_THEMES = { auto: true, light: true, dark: true };
  var VALID_GLASS_DEPTHS = { subtle: true, standard: true, deep: true };
  var VALID_TIMER_STATUSES = { running: true, paused: true };
  var VALID_TIMER_MODES = { countdown: true, stopwatch: true };
  var DANGEROUS_KEYS = { __proto__: true, constructor: true, prototype: true };

  var ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
  var HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
  var CSV_FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

  var state = createDefaultState();
  var listeners = [];
  var extensions = Object.create(null);
  var lastTimestampMs = 0;
  var storageHealth = { available: true, lastError: null };

  // ---------------------------------------------------------------------------
  // Internal helpers
  // ---------------------------------------------------------------------------

  function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function deepClone(value) {
    if (value === null || typeof value !== 'object') {
      return value;
    }
    if (Array.isArray(value)) {
      var arr = [];
      for (var i = 0; i < value.length; i++) {
        arr.push(deepClone(value[i]));
      }
      return arr;
    }
    var copy = {};
    var keys = Object.keys(value);
    for (var j = 0; j < keys.length; j++) {
      var k = keys[j];
      if (DANGEROUS_KEYS[k]) continue;
      copy[k] = deepClone(value[k]);
    }
    return copy;
  }

  function round2(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  function minutesToHours(minutes) {
    if (typeof minutes !== 'number' || !isFinite(minutes)) return 0;
    return round2(minutes / 60);
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatLocalDate(dateObj) {
    return (
      dateObj.getFullYear() +
      '-' +
      pad2(dateObj.getMonth() + 1) +
      '-' +
      pad2(dateObj.getDate())
    );
  }

  function parseLocalDate(dateStr) {
    if (typeof dateStr !== 'string') return null;
    var match = ISO_DATE_RE.exec(dateStr);
    if (!match) return null;

    var year = Number(match[1]);
    var month = Number(match[2]);
    var day = Number(match[3]);

    if (month < 1 || month > 12 || day < 1 || day > 31) return null;

    var d = new Date(year, month - 1, day);
    if (
      d.getFullYear() !== year ||
      d.getMonth() !== month - 1 ||
      d.getDate() !== day
    ) {
      return null;
    }
    return d;
  }

  function addDaysISO(dateStr, deltaDays) {
    var d = parseLocalDate(dateStr);
    if (!d || typeof deltaDays !== 'number' || !isFinite(deltaDays)) return null;
    var shifted = new Date(d.getFullYear(), d.getMonth(), d.getDate() + Math.trunc(deltaDays));
    return formatLocalDate(shifted);
  }

  function generateId(prefix) {
    var rand = '';
    if (global.crypto && typeof global.crypto.getRandomValues === 'function') {
      var bytes = new Uint8Array(6);
      global.crypto.getRandomValues(bytes);
      for (var i = 0; i < bytes.length; i++) {
        rand += ('0' + bytes[i].toString(16)).slice(-2);
      }
    } else {
      rand = Math.random().toString(36).slice(2, 12);
    }
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + rand;
  }

  function nextTimestampISO() {
    var now = Date.now();
    lastTimestampMs = now > lastTimestampMs ? now : lastTimestampMs + 1;
    return new Date(lastTimestampMs).toISOString();
  }

  function syncTimestampWatermark(sessions) {
    for (var i = 0; i < sessions.length; i++) {
      var ts = Date.parse(sessions[i].updatedAt || sessions[i].createdAt || '');
      if (isFinite(ts) && ts > lastTimestampMs) {
        lastTimestampMs = ts;
      }
    }
  }

  function createDefaultState() {
    return {
      sessions: [],
      weeklyGoalHours: DEFAULT_WEEKLY_GOAL_HOURS,
      courseKit: [],
      horizon: null,
      activeTimer: null,
      settings: deepClone(DEFAULT_SETTINGS),
      deskConfig: deepClone(DEFAULT_DESK_CONFIG)
    };
  }

  function parseNumeric(value) {
    if (typeof value === 'boolean' || value === null || value === undefined) {
      return NaN;
    }
    if (typeof value === 'string') {
      var trimmed = value.trim();
      if (trimmed === '') return NaN;
      return Number(trimmed);
    }
    if (typeof value === 'number') {
      return value;
    }
    return NaN;
  }

  function slugify(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'item';
  }

  function hashString(str) {
    var hash = 2166136261;
    var s = String(str || '').toLowerCase();
    for (var i = 0; i < s.length; i++) {
      hash ^= s.charCodeAt(i);
      hash +=
        (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
    }
    return hash >>> 0;
  }

  function formatHoursWord(hours) {
    return hours === 1 ? 'hour' : 'hours';
  }

  function formatDaysWord(days) {
    return days === 1 ? 'day' : 'days';
  }

  function compareNewestFirst(a, b) {
    if (a.date !== b.date) {
      return a.date > b.date ? -1 : 1;
    }
    var tsA = Date.parse(a.updatedAt || a.createdAt || '');
    var tsB = Date.parse(b.updatedAt || b.createdAt || '');
    if (isFinite(tsA) && isFinite(tsB) && tsA !== tsB) {
      return tsB - tsA;
    }
    var strA = String(a.updatedAt || a.createdAt || '');
    var strB = String(b.updatedAt || b.createdAt || '');
    if (strA !== strB) {
      return strA > strB ? -1 : 1;
    }
    return String(a.id || '') > String(b.id || '') ? -1 : 1;
  }

  // ---------------------------------------------------------------------------
  // Security & date utilities
  // ---------------------------------------------------------------------------

  function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getTodayISO() {
    return formatLocalDate(new Date());
  }

  function getDaysAgo(dateStr) {
    var target = parseLocalDate(dateStr);
    if (!target) return null;
    var now = new Date();
    var todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    var targetUTC = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
    return Math.round((todayUTC - targetUTC) / 86400000);
  }

  function getDaysUntil(dateStr) {
    var ago = getDaysAgo(dateStr);
    if (ago === null) return null;
    return -ago;
  }

  // ---------------------------------------------------------------------------
  // Storage layer (versioned, fault-tolerant)
  // ---------------------------------------------------------------------------

  function safeStorageGet(key) {
    try {
      if (!global.localStorage) {
        storageHealth = { available: false, lastError: 'localStorage unavailable' };
        return { ok: false, raw: null };
      }
      var raw = global.localStorage.getItem(key);
      storageHealth.available = true;
      return { ok: true, raw: raw };
    } catch (err) {
      storageHealth = {
        available: false,
        lastError: err && err.message ? err.message : String(err)
      };
      return { ok: false, raw: null };
    }
  }

  function safeStorageSet(key, value) {
    try {
      if (!global.localStorage) {
        storageHealth = { available: false, lastError: 'localStorage unavailable' };
        return false;
      }
      global.localStorage.setItem(key, JSON.stringify(value));
      storageHealth = { available: true, lastError: null };
      return true;
    } catch (err) {
      storageHealth = {
        available: true,
        lastError: err && err.message ? err.message : String(err)
      };
      return false;
    }
  }

  function safeStorageRemove(key) {
    try {
      if (!global.localStorage) return false;
      global.localStorage.removeItem(key);
      return true;
    } catch (err) {
      storageHealth.lastError = err && err.message ? err.message : String(err);
      return false;
    }
  }

  function safeParseJSON(raw, fallback) {
    if (raw === null || raw === undefined || raw === '') return fallback;
    try {
      return JSON.parse(raw);
    } catch (_err) {
      return fallback;
    }
  }

  // ---------------------------------------------------------------------------
  // Normalization / defensive deserialization
  // ---------------------------------------------------------------------------

  function sanitizeSettings(rawSettings, baseSettings) {
    var base = isPlainObject(baseSettings) ? deepClone(baseSettings) : deepClone(DEFAULT_SETTINGS);
    if (!isPlainObject(rawSettings)) return base;

    var keys = Object.keys(rawSettings);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (DANGEROUS_KEYS[k]) continue;
      var val = rawSettings[k];

      if (k === 'theme') {
        if (typeof val === 'string' && VALID_THEMES[val]) base.theme = val;
      } else if (k === 'wallpaper') {
        if (typeof val === 'string' && val.trim() !== '') base.wallpaper = val.trim().slice(0, 64);
      } else if (k === 'glassDepth') {
        if (typeof val === 'string' && VALID_GLASS_DEPTHS[val]) base.glassDepth = val;
      } else if (k === 'reducedMotion') {
        if (typeof val === 'boolean') base.reducedMotion = val;
      } else if (k === 'timerFace') {
        if (typeof val === 'string' && val.trim() !== '') base.timerFace = val.trim().slice(0, 64);
      } else if (k === 'defaultMinutes') {
        var mins = parseNumeric(val);
        if (isFinite(mins) && mins >= 1 && mins <= 240) {
          base.defaultMinutes = Math.round(mins);
        }
      } else if (k === 'chimeEnabled') {
        if (typeof val === 'boolean') base.chimeEnabled = val;
      } else if (k === 'neglectDays') {
        var nd = parseNumeric(val);
        if (Number.isInteger(nd) && nd >= 1 && nd <= 30) {
          base.neglectDays = nd;
        }
      } else if (k === 'showEntranceAlways') {
        if (typeof val === 'boolean') base.showEntranceAlways = val;
      } else if (val !== undefined) {
        // Preserve future extension settings keys safely
        base[k] = deepClone(val);
      }
    }

    // Ensure all default keys exist even if base lacked them
    var defKeys = Object.keys(DEFAULT_SETTINGS);
    for (var j = 0; j < defKeys.length; j++) {
      var dk = defKeys[j];
      if (base[dk] === undefined) {
        base[dk] = deepClone(DEFAULT_SETTINGS[dk]);
      }
    }

    return base;
  }

  function sanitizeDeskConfig(rawDesk, baseDesk) {
    var base = isPlainObject(baseDesk) ? deepClone(baseDesk) : deepClone(DEFAULT_DESK_CONFIG);
    if (!isPlainObject(base.customProps)) base.customProps = {};
    if (!isPlainObject(rawDesk)) return base;

    var keys = Object.keys(rawDesk);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (DANGEROUS_KEYS[k]) continue;
      var val = rawDesk[k];

      if (k === 'surface' || k === 'lamp' || k === 'bookPalette') {
        if (typeof val === 'string' && val.trim() !== '') base[k] = val.trim().slice(0, 64);
      } else if (k === 'books') {
        var count = parseNumeric(val);
        if (isFinite(count)) {
          base.books = Math.max(0, Math.min(12, Math.round(count)));
        }
      } else if (k === 'mug' || k === 'plant' || k === 'notebook' || k === 'clock') {
        if (typeof val === 'boolean') base[k] = val;
      } else if (k === 'customProps') {
        if (isPlainObject(val)) {
          var propKeys = Object.keys(val);
          for (var p = 0; p < propKeys.length; p++) {
            var pk = propKeys[p];
            if (DANGEROUS_KEYS[pk]) continue;
            if (val[pk] === undefined) continue;
            base.customProps[pk] = deepClone(val[pk]);
          }
        }
      } else if (val !== undefined) {
        base[k] = deepClone(val);
      }
    }

    var defKeys = Object.keys(DEFAULT_DESK_CONFIG);
    for (var j = 0; j < defKeys.length; j++) {
      var dk = defKeys[j];
      if (base[dk] === undefined) {
        base[dk] = deepClone(DEFAULT_DESK_CONFIG[dk]);
      }
    }
    return base;
  }

  function sanitizeCourseKit(raw) {
    if (!Array.isArray(raw)) return [];
    var seen = Object.create(null);
    var result = [];
    for (var i = 0; i < raw.length; i++) {
      var item = raw[i];
      if (!isPlainObject(item)) continue;
      if (typeof item.name !== 'string') continue;
      var name = item.name.trim();
      if (!name || name.length > 60) continue;
      var lower = name.toLowerCase();
      if (seen[lower]) continue;
      seen[lower] = true;

      var color =
        typeof item.color === 'string' && HEX_COLOR_RE.test(item.color)
          ? item.color.toUpperCase()
          : pickAutoColor(result, name);
      var id =
        typeof item.id === 'string' && item.id.trim() !== ''
          ? item.id.trim()
          : generateId('subj');

      result.push({ id: id, name: name, color: color });
    }
    return result;
  }

  function sanitizeSessions(raw) {
    if (!Array.isArray(raw)) return [];
    var seenIds = Object.create(null);
    var result = [];
    for (var i = 0; i < raw.length; i++) {
      var item = raw[i];
      if (!isPlainObject(item)) continue;
      var check = validateSessionInternal(item, { allowFuture: true });
      if (!check.valid) continue;

      var id =
        typeof item.id === 'string' && item.id.trim() !== '' && !seenIds[item.id.trim()]
          ? item.id.trim()
          : generateId('sess');
      seenIds[id] = true;

      var fallbackTs = nextTimestampISO();
      var createdAt =
        typeof item.createdAt === 'string' && isFinite(Date.parse(item.createdAt))
          ? item.createdAt
          : fallbackTs;
      var updatedAt =
        typeof item.updatedAt === 'string' && isFinite(Date.parse(item.updatedAt))
          ? item.updatedAt
          : createdAt;

      result.push({
        id: id,
        date: check.normalized.date,
        subject: check.normalized.subject,
        topic: check.normalized.topic,
        minutes: check.normalized.minutes,
        confidence: check.normalized.confidence,
        createdAt: createdAt,
        updatedAt: updatedAt
      });
    }
    result.sort(compareNewestFirst);
    syncTimestampWatermark(result);
    return result;
  }

  function sanitizeHorizon(raw) {
    if (!isPlainObject(raw)) return null;
    if (typeof raw.name !== 'string' || typeof raw.date !== 'string') return null;
    var name = raw.name.trim();
    var date = raw.date.trim();
    if (!name || name.length > 80 || !parseLocalDate(date)) return null;
    return { name: name, date: date };
  }

  function sanitizeActiveTimer(raw) {
    if (!isPlainObject(raw)) return null;
    var status = typeof raw.status === 'string' && VALID_TIMER_STATUSES[raw.status]
      ? raw.status
      : 'paused';
    var mode = typeof raw.mode === 'string' && VALID_TIMER_MODES[raw.mode]
      ? raw.mode
      : 'countdown';
    var subject = typeof raw.subject === 'string' ? raw.subject.trim().slice(0, 60) : '';
    var topic = typeof raw.topic === 'string' ? raw.topic.trim().slice(0, 120) : '';
    var targetRaw = parseNumeric(raw.targetSeconds);
    var targetSeconds = isFinite(targetRaw) && targetRaw >= 0
      ? Math.round(targetRaw)
      : state.settings.defaultMinutes * 60;
    var elapsedRaw = parseNumeric(raw.elapsedBeforePause);
    var elapsedBeforePause = isFinite(elapsedRaw) && elapsedRaw >= 0 ? elapsedRaw : 0;
    var startedAtMs = null;
    if (status === 'running') {
      var sRaw = parseNumeric(raw.startedAtMs);
      startedAtMs = isFinite(sRaw) && sRaw > 0 ? sRaw : Date.now();
    }
    var face = typeof raw.face === 'string' && raw.face.trim() !== ''
      ? raw.face.trim().slice(0, 64)
      : state.settings.timerFace;

    return {
      status: status,
      mode: mode,
      subject: subject,
      topic: topic,
      targetSeconds: targetSeconds,
      elapsedBeforePause: elapsedBeforePause,
      startedAtMs: startedAtMs,
      face: face
    };
  }

  function sanitizeWeeklyGoal(raw) {
    var num = parseNumeric(raw);
    if (!isFinite(num) || num < 0.5 || num > 168) {
      return DEFAULT_WEEKLY_GOAL_HOURS;
    }
    return round2(num);
  }

  function pickAutoColor(existingKit, name) {
    var used = Object.create(null);
    for (var i = 0; i < existingKit.length; i++) {
      used[String(existingKit[i].color || '').toUpperCase()] = true;
    }
    for (var j = 0; j < APPLE_COLORS.length; j++) {
      if (!used[APPLE_COLORS[j]]) return APPLE_COLORS[j];
    }
    return APPLE_COLORS[hashString(name) % APPLE_COLORS.length];
  }

  // ---------------------------------------------------------------------------
  // Event emitter & extension hooks
  // ---------------------------------------------------------------------------

  function emit(eventName, payload) {
    if (!listeners.length) return;
    var snapshot = null;
    for (var i = 0; i < listeners.length; i++) {
      try {
        if (snapshot === null) {
          snapshot = computeStatusSnapshot();
        }
        listeners[i]({
          event: eventName,
          payload: deepClone(payload),
          snapshot: snapshot
        });
      } catch (err) {
        if (global.console && typeof global.console.error === 'function') {
          global.console.error('[StudySprintEngine] Listener error:', err);
        }
      }
    }
  }

  function subscribe(listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('subscribe() expects a listener function.');
    }
    listeners.push(listener);
    return function unsubscribe() {
      var idx = listeners.indexOf(listener);
      if (idx !== -1) listeners.splice(idx, 1);
    };
  }

  function registerExtension(namespace, name, descriptor) {
    if (typeof namespace !== 'string' || !namespace.trim() || DANGEROUS_KEYS[namespace]) {
      return { ok: false, error: 'Invalid extension namespace.' };
    }
    if (typeof name !== 'string' || !name.trim() || DANGEROUS_KEYS[name]) {
      return { ok: false, error: 'Invalid extension name.' };
    }
    var ns = namespace.trim();
    var id = name.trim();
    if (!extensions[ns]) extensions[ns] = Object.create(null);
    extensions[ns][id] = deepClone(descriptor);
    emit('hook:emitted', { type: 'extension:registered', namespace: ns, name: id });
    return { ok: true, namespace: ns, name: id };
  }

  function getExtensions(namespace) {
    if (typeof namespace !== 'string' || !extensions[namespace.trim()]) return {};
    return deepClone(extensions[namespace.trim()]);
  }

  // ---------------------------------------------------------------------------
  // Load / persist lifecycle
  // ---------------------------------------------------------------------------

  function reloadFromStorage() {
    var next = createDefaultState();

    var sRaw = safeStorageGet(STORAGE_KEYS.sessions);
    var gRaw = safeStorageGet(STORAGE_KEYS.weeklyGoalHours);
    var cRaw = safeStorageGet(STORAGE_KEYS.courseKit);
    var hRaw = safeStorageGet(STORAGE_KEYS.horizon);
    var tRaw = safeStorageGet(STORAGE_KEYS.activeTimer);
    var cfgRaw = safeStorageGet(STORAGE_KEYS.settings);
    var dRaw = safeStorageGet(STORAGE_KEYS.deskConfig);

    next.settings = sanitizeSettings(safeParseJSON(cfgRaw.raw, null), DEFAULT_SETTINGS);
    next.deskConfig = sanitizeDeskConfig(safeParseJSON(dRaw.raw, null), DEFAULT_DESK_CONFIG);
    next.weeklyGoalHours = sanitizeWeeklyGoal(safeParseJSON(gRaw.raw, DEFAULT_WEEKLY_GOAL_HOURS));
    next.courseKit = sanitizeCourseKit(safeParseJSON(cRaw.raw, []));
    next.horizon = sanitizeHorizon(safeParseJSON(hRaw.raw, null));
    next.sessions = sanitizeSessions(safeParseJSON(sRaw.raw, []));

    // Temporarily assign next so sanitizeActiveTimer reads loaded settings.defaultMinutes/timerFace
    state = next;
    state.activeTimer = sanitizeActiveTimer(safeParseJSON(tRaw.raw, null));

    emit('data:loaded', { sessionCount: state.sessions.length });
    return getState();
  }

  function persistAll() {
    safeStorageSet(STORAGE_KEYS.sessions, state.sessions);
    safeStorageSet(STORAGE_KEYS.weeklyGoalHours, state.weeklyGoalHours);
    safeStorageSet(STORAGE_KEYS.courseKit, state.courseKit);
    safeStorageSet(STORAGE_KEYS.horizon, state.horizon);
    safeStorageSet(STORAGE_KEYS.activeTimer, state.activeTimer);
    safeStorageSet(STORAGE_KEYS.settings, state.settings);
    safeStorageSet(STORAGE_KEYS.deskConfig, state.deskConfig);
  }

  // ---------------------------------------------------------------------------
  // F1 Validation
  // ---------------------------------------------------------------------------

  function validateSessionInternal(input, options) {
    var opts = options || {};
    var errors = {};

    if (!isPlainObject(input)) {
      return {
        valid: false,
        errors: { form: 'Session data must be an object.' },
        normalized: null
      };
    }

    // Date validation
    var rawDate = typeof input.date === 'string' ? input.date.trim() : '';
    if (!rawDate) {
      errors.date = 'Date is required.';
    } else if (!parseLocalDate(rawDate)) {
      errors.date = 'Enter a valid calendar date (YYYY-MM-DD).';
    } else if (!opts.allowFuture && rawDate > getTodayISO()) {
      errors.date = 'Session date cannot be in the future.';
    }

    // Subject validation
    var subject = '';
    if (typeof input.subject !== 'string') {
      errors.subject = 'Subject is required.';
    } else {
      subject = input.subject.trim();
      if (!subject) {
        errors.subject = 'Subject cannot be blank.';
      } else if (subject.length > 60) {
        errors.subject = 'Subject must be 60 characters or fewer.';
      }
    }

    // Optional topic validation
    var topic = '';
    if (input.topic !== undefined && input.topic !== null) {
      if (typeof input.topic !== 'string') {
        errors.topic = 'Topic must be text.';
      } else {
        topic = input.topic.trim();
        if (topic.length > 120) {
          errors.topic = 'Topic must be 120 characters or fewer.';
        }
      }
    }

    // Minutes validation
    var minutes = parseNumeric(input.minutes);
    if (!isFinite(minutes)) {
      errors.minutes = 'Duration in minutes must be a valid number.';
    } else if (minutes <= 0) {
      errors.minutes = 'Duration must be greater than 0 minutes.';
    } else if (minutes > 1440) {
      errors.minutes = 'Duration cannot exceed 1440 minutes (24 hours).';
    } else {
      minutes = round2(minutes);
    }

    // Confidence validation
    var confidence = parseNumeric(input.confidence);
    if (!isFinite(confidence) || !Number.isInteger(confidence)) {
      errors.confidence = 'Confidence must be a whole number from 1 to 5.';
    } else if (confidence < 1 || confidence > 5) {
      errors.confidence = 'Confidence must be between 1 and 5.';
    }

    var valid = Object.keys(errors).length === 0;
    return {
      valid: valid,
      errors: errors,
      normalized: valid
        ? {
            date: rawDate,
            subject: subject,
            topic: topic,
            minutes: minutes,
            confidence: confidence
          }
        : null
    };
  }

  function validateSession(input) {
    var result = validateSessionInternal(input, { allowFuture: false });
    return { valid: result.valid, errors: result.errors };
  }

  // ---------------------------------------------------------------------------
  // F3 CRUD & Course Kit
  // ---------------------------------------------------------------------------

  function findCourseKitIndex(name) {
    if (typeof name !== 'string') return -1;
    var target = name.trim().toLowerCase();
    if (!target) return -1;
    for (var i = 0; i < state.courseKit.length; i++) {
      if (state.courseKit[i].name.toLowerCase() === target) return i;
    }
    return -1;
  }

  function isSubjectInCourseKit(name) {
    return findCourseKitIndex(name) !== -1;
  }

  function getSubjectColor(name) {
    var idx = findCourseKitIndex(name);
    if (idx !== -1) return state.courseKit[idx].color;
    return APPLE_COLORS[hashString(String(name || '').trim()) % APPLE_COLORS.length];
  }

  function addCourseKitSubject(name, color) {
    if (typeof name !== 'string') {
      return { ok: false, errors: { name: 'Subject name is required.' }, record: null };
    }
    var trimmed = name.trim();
    if (!trimmed) {
      return { ok: false, errors: { name: 'Subject name cannot be blank.' }, record: null };
    }
    if (trimmed.length > 60) {
      return { ok: false, errors: { name: 'Subject name must be 60 characters or fewer.' }, record: null };
    }

    var existingIdx = findCourseKitIndex(trimmed);
    if (existingIdx !== -1) {
      return {
        ok: true,
        added: false,
        duplicate: true,
        errors: {},
        record: deepClone(state.courseKit[existingIdx])
      };
    }

    var assignedColor =
      typeof color === 'string' && HEX_COLOR_RE.test(color.trim())
        ? color.trim().toUpperCase()
        : pickAutoColor(state.courseKit, trimmed);

    var entry = {
      id: generateId('subj'),
      name: trimmed,
      color: assignedColor
    };
    state.courseKit.push(entry);
    safeStorageSet(STORAGE_KEYS.courseKit, state.courseKit);
    emit('coursekit:updated', { action: 'add', record: entry });

    return {
      ok: true,
      added: true,
      duplicate: false,
      errors: {},
      record: deepClone(entry)
    };
  }

  function removeCourseKitSubject(id) {
    var idx = -1;
    for (var i = 0; i < state.courseKit.length; i++) {
      if (state.courseKit[i].id === id) {
        idx = i;
        break;
      }
    }
    if (idx === -1) return { ok: false, removed: null };
    var removed = state.courseKit.splice(idx, 1)[0];
    safeStorageSet(STORAGE_KEYS.courseKit, state.courseKit);
    emit('coursekit:updated', { action: 'remove', record: removed });
    return { ok: true, removed: deepClone(removed) };
  }

  function saveSession(input, options) {
    var opts = isPlainObject(options) ? options : {};
    var editId = opts.editId || null;
    var addToCourseKit = Boolean(opts.addToCourseKit);

    var validation = validateSessionInternal(input, { allowFuture: false });
    if (!validation.valid) {
      return { ok: false, errors: validation.errors, record: null };
    }

    var normalized = validation.normalized;
    var ts = nextTimestampISO();
    var record = null;

    if (editId !== null) {
      var foundIdx = -1;
      for (var i = 0; i < state.sessions.length; i++) {
        if (state.sessions[i].id === editId) {
          foundIdx = i;
          break;
        }
      }
      if (foundIdx === -1) {
        return {
          ok: false,
          errors: { editId: 'Session to edit was not found.' },
          record: null
        };
      }
      var existing = state.sessions[foundIdx];
      record = {
        id: existing.id,
        date: normalized.date,
        subject: normalized.subject,
        topic: normalized.topic,
        minutes: normalized.minutes,
        confidence: normalized.confidence,
        createdAt: existing.createdAt,
        updatedAt: ts
      };
      state.sessions[foundIdx] = record;
    } else {
      record = {
        id: generateId('sess'),
        date: normalized.date,
        subject: normalized.subject,
        topic: normalized.topic,
        minutes: normalized.minutes,
        confidence: normalized.confidence,
        createdAt: ts,
        updatedAt: ts
      };
      state.sessions.push(record);
    }

    state.sessions.sort(compareNewestFirst);
    safeStorageSet(STORAGE_KEYS.sessions, state.sessions);

    if (addToCourseKit) {
      addCourseKitSubject(record.subject);
    }

    emit('session:saved', { mode: editId !== null ? 'edit' : 'create', record: record });
    return { ok: true, errors: {}, record: deepClone(record) };
  }

  function deleteSession(id) {
    var idx = -1;
    for (var i = 0; i < state.sessions.length; i++) {
      if (state.sessions[i].id === id) {
        idx = i;
        break;
      }
    }
    if (idx === -1) return { ok: false, deleted: null };
    var deleted = state.sessions.splice(idx, 1)[0];
    safeStorageSet(STORAGE_KEYS.sessions, state.sessions);
    emit('session:deleted', { record: deleted });
    return { ok: true, deleted: deepClone(deleted) };
  }

  function restoreSession(record) {
    if (!isPlainObject(record)) {
      return { ok: false, errors: { record: 'Invalid session record to restore.' }, record: null };
    }
    var validation = validateSessionInternal(record, { allowFuture: true });
    if (!validation.valid) {
      return { ok: false, errors: validation.errors, record: null };
    }
    var normalized = validation.normalized;
    var id =
      typeof record.id === 'string' && record.id.trim() !== ''
        ? record.id.trim()
        : generateId('sess');
    var ts = nextTimestampISO();
    var createdAt =
      typeof record.createdAt === 'string' && isFinite(Date.parse(record.createdAt))
        ? record.createdAt
        : ts;
    var updatedAt =
      typeof record.updatedAt === 'string' && isFinite(Date.parse(record.updatedAt))
        ? record.updatedAt
        : createdAt;

    var restored = {
      id: id,
      date: normalized.date,
      subject: normalized.subject,
      topic: normalized.topic,
      minutes: normalized.minutes,
      confidence: normalized.confidence,
      createdAt: createdAt,
      updatedAt: updatedAt
    };

    var existingIdx = -1;
    for (var i = 0; i < state.sessions.length; i++) {
      if (state.sessions[i].id === id) {
        existingIdx = i;
        break;
      }
    }
    if (existingIdx !== -1) {
      state.sessions[existingIdx] = restored;
    } else {
      state.sessions.push(restored);
    }

    state.sessions.sort(compareNewestFirst);
    syncTimestampWatermark(state.sessions);
    safeStorageSet(STORAGE_KEYS.sessions, state.sessions);
    emit('session:restored', { record: restored });
    return { ok: true, errors: {}, record: deepClone(restored) };
  }

  // ---------------------------------------------------------------------------
  // Settings, goal, horizon, desk config, live timer
  // ---------------------------------------------------------------------------

  function setWeeklyGoal(hours) {
    var num = parseNumeric(hours);
    if (!isFinite(num) || num < 0.5 || num > 168) {
      return {
        ok: false,
        errors: { weeklyGoalHours: 'Weekly goal must be between 0.5 and 168 hours.' },
        weeklyGoalHours: state.weeklyGoalHours
      };
    }
    state.weeklyGoalHours = round2(num);
    safeStorageSet(STORAGE_KEYS.weeklyGoalHours, state.weeklyGoalHours);
    emit('goal:updated', { weeklyGoalHours: state.weeklyGoalHours });
    return { ok: true, errors: {}, weeklyGoalHours: state.weeklyGoalHours };
  }

  function setHorizon(examOrNull) {
    if (examOrNull === null || examOrNull === undefined) {
      state.horizon = null;
      safeStorageSet(STORAGE_KEYS.horizon, null);
      emit('horizon:updated', { horizon: null });
      return { ok: true, errors: {}, horizon: null };
    }
    if (!isPlainObject(examOrNull)) {
      return { ok: false, errors: { horizon: 'Horizon must be an object or null.' }, horizon: deepClone(state.horizon) };
    }
    var errors = {};
    var name = typeof examOrNull.name === 'string' ? examOrNull.name.trim() : '';
    var date = typeof examOrNull.date === 'string' ? examOrNull.date.trim() : '';
    if (!name) errors.name = 'Exam name is required.';
    else if (name.length > 80) errors.name = 'Exam name must be 80 characters or fewer.';
    if (!date) errors.date = 'Exam date is required.';
    else if (!parseLocalDate(date)) errors.date = 'Enter a valid calendar date (YYYY-MM-DD).';

    if (Object.keys(errors).length > 0) {
      return { ok: false, errors: errors, horizon: deepClone(state.horizon) };
    }

    state.horizon = { name: name, date: date };
    safeStorageSet(STORAGE_KEYS.horizon, state.horizon);
    emit('horizon:updated', { horizon: state.horizon });
    return { ok: true, errors: {}, horizon: deepClone(state.horizon) };
  }

  function updateSettings(partial) {
    if (!isPlainObject(partial)) {
      return deepClone(state.settings);
    }
    state.settings = sanitizeSettings(partial, state.settings);
    safeStorageSet(STORAGE_KEYS.settings, state.settings);
    emit('settings:updated', { settings: state.settings });
    return deepClone(state.settings);
  }

  function updateDeskConfig(partial) {
    if (!isPlainObject(partial)) {
      return deepClone(state.deskConfig);
    }
    state.deskConfig = sanitizeDeskConfig(partial, state.deskConfig);
    safeStorageSet(STORAGE_KEYS.deskConfig, state.deskConfig);
    emit('desk:updated', { deskConfig: state.deskConfig });
    return deepClone(state.deskConfig);
  }

  function setActiveTimer(timerStateOrNull) {
    if (timerStateOrNull === null || timerStateOrNull === undefined) {
      state.activeTimer = null;
      safeStorageSet(STORAGE_KEYS.activeTimer, null);
      emit('timer:updated', { activeTimer: null });
      return null;
    }
    state.activeTimer = sanitizeActiveTimer(timerStateOrNull);
    safeStorageSet(STORAGE_KEYS.activeTimer, state.activeTimer);
    emit('timer:updated', { activeTimer: state.activeTimer });
    return deepClone(state.activeTimer);
  }

  function getLiveTimerSeconds(nowMs) {
    var timer = state.activeTimer;
    if (!timer) {
      return {
        elapsedSeconds: 0,
        remainingSeconds: 0,
        targetSeconds: 0,
        isComplete: false,
        status: 'idle',
        mode: null
      };
    }

    var currentMs = typeof nowMs === 'number' && isFinite(nowMs) ? nowMs : Date.now();
    var elapsedFloat = Math.max(0, timer.elapsedBeforePause);
    if (timer.status === 'running' && isFinite(timer.startedAtMs)) {
      elapsedFloat += Math.max(0, (currentMs - timer.startedAtMs) / 1000);
    }

    var elapsedSeconds = Math.floor(elapsedFloat);
    var targetSeconds = Math.max(0, Math.floor(timer.targetSeconds));
    var remainingSeconds =
      timer.mode === 'countdown' ? Math.max(0, targetSeconds - elapsedSeconds) : 0;
    var isComplete =
      timer.mode === 'countdown' && targetSeconds > 0 && elapsedSeconds >= targetSeconds;

    return {
      elapsedSeconds: elapsedSeconds,
      remainingSeconds: remainingSeconds,
      targetSeconds: targetSeconds,
      isComplete: isComplete,
      status: timer.status,
      mode: timer.mode
    };
  }

  // ---------------------------------------------------------------------------
  // F2 & F4 History, Search, Filter
  // ---------------------------------------------------------------------------

  function getFilteredSessions(filters) {
    var f = isPlainObject(filters) ? filters : {};
    var search = typeof f.search === 'string' ? f.search.trim().toLowerCase() : '';
    var subject = typeof f.subject === 'string' ? f.subject.trim() : 'ALL';
    var subjectLower = subject.toLowerCase();
    var filterBySubject = subject !== '' && subjectLower !== 'all';

    var fromDate = typeof f.fromDate === 'string' && parseLocalDate(f.fromDate.trim())
      ? f.fromDate.trim()
      : '';
    var toDate = typeof f.toDate === 'string' && parseLocalDate(f.toDate.trim())
      ? f.toDate.trim()
      : '';

    var matched = [];
    for (var i = 0; i < state.sessions.length; i++) {
      var s = state.sessions[i];
      if (filterBySubject && s.subject.toLowerCase() !== subjectLower) {
        continue;
      }
      if (fromDate && s.date < fromDate) {
        continue;
      }
      if (toDate && s.date > toDate) {
        continue;
      }
      if (search) {
        var inSubj = s.subject.toLowerCase().indexOf(search) !== -1;
        var inTopic = (s.topic || '').toLowerCase().indexOf(search) !== -1;
        if (!inSubj && !inTopic) continue;
      }
      matched.push(deepClone(s));
    }

    matched.sort(compareNewestFirst);
    return matched;
  }

  function getAllLoggedSubjects() {
    var map = Object.create(null);

    // Prefer Course Kit canonical casing first
    for (var i = 0; i < state.courseKit.length; i++) {
      var name = state.courseKit[i].name;
      var key = name.toLowerCase();
      if (!map[key]) map[key] = name;
    }

    // Add subjects appearing in sessions (newest-first already)
    for (var j = 0; j < state.sessions.length; j++) {
      var sName = state.sessions[j].subject;
      var sKey = sName.toLowerCase();
      if (!map[sKey]) map[sKey] = sName;
    }

    return Object.keys(map)
      .map(function (k) {
        return map[k];
      })
      .sort(function (a, b) {
        return a.localeCompare(b, undefined, { sensitivity: 'base' });
      });
  }

  // ---------------------------------------------------------------------------
  // F5 Dashboard Analytics
  // ---------------------------------------------------------------------------

  function buildSubjectBreakdown(sessionsSubset) {
    var buckets = Object.create(null);
    var totalMinutes = 0;

    // Seed display casing lookup from Course Kit
    var kitNames = Object.create(null);
    for (var k = 0; k < state.courseKit.length; k++) {
      kitNames[state.courseKit[k].name.toLowerCase()] = state.courseKit[k].name;
    }

    var sorted = sessionsSubset.slice().sort(compareNewestFirst);

    for (var i = 0; i < sorted.length; i++) {
      var s = sorted[i];
      var key = s.subject.toLowerCase();
      totalMinutes += s.minutes;

      if (!buckets[key]) {
        buckets[key] = {
          subject: kitNames[key] || s.subject,
          minutes: 0,
          count: 0,
          _confSum: 0,
          latestConfidence: s.confidence,
          lastDate: s.date
        };
      }
      var b = buckets[key];
      b.minutes += s.minutes;
      b.count += 1;
      b._confSum += s.confidence;
      if (s.date > b.lastDate) {
        b.lastDate = s.date;
      }
    }

    var list = Object.keys(buckets).map(function (key) {
      var b = buckets[key];
      var cleanMinutes = round2(b.minutes);
      var hours = minutesToHours(cleanMinutes);
      var percentShare = totalMinutes > 0 ? round2((cleanMinutes / totalMinutes) * 100) : 0;
      var avgRaw = b._confSum / b.count;
      return {
        subject: b.subject,
        minutes: cleanMinutes,
        hours: hours,
        percentShare: percentShare,
        count: b.count,
        avgConfidence: round2(avgRaw),
        latestConfidence: b.latestConfidence,
        lastDate: b.lastDate,
        daysSinceLast: getDaysAgo(b.lastDate),
        color: getSubjectColor(b.subject),
        _confSum: b._confSum
      };
    });

    list.sort(function (a, b) {
      if (b.minutes !== a.minutes) return b.minutes - a.minutes;
      return a.subject.localeCompare(b.subject, undefined, { sensitivity: 'base' });
    });

    return list;
  }

  function stripInternalFields(entry) {
    return {
      subject: entry.subject,
      minutes: entry.minutes,
      hours: entry.hours,
      percentShare: entry.percentShare,
      count: entry.count,
      avgConfidence: entry.avgConfidence,
      latestConfidence: entry.latestConfidence,
      lastDate: entry.lastDate,
      daysSinceLast: entry.daysSinceLast,
      color: entry.color
    };
  }

  function computeStreakDays(allSessions) {
    if (!allSessions.length) return 0;
    var dateSet = Object.create(null);
    for (var i = 0; i < allSessions.length; i++) {
      var ago = getDaysAgo(allSessions[i].date);
      if (ago !== null && ago >= 0) {
        dateSet[allSessions[i].date] = true;
      }
    }

    var today = getTodayISO();
    var cursor = dateSet[today] ? today : addDaysISO(today, -1);
    if (!cursor || !dateSet[cursor]) return 0;

    var streak = 0;
    while (cursor && dateSet[cursor]) {
      streak += 1;
      cursor = addDaysISO(cursor, -1);
    }
    return streak;
  }

  function computeDashboard() {
    var sessions7d = [];
    var totalMinutes7d = 0;
    var activeDays7d = Object.create(null);

    for (var i = 0; i < state.sessions.length; i++) {
      var s = state.sessions[i];
      var daysAgo = getDaysAgo(s.date);
      if (daysAgo !== null && daysAgo >= 0 && daysAgo <= 6) {
        sessions7d.push(s);
        totalMinutes7d += s.minutes;
        activeDays7d[s.date] = true;
      }
    }

    totalMinutes7d = round2(totalMinutes7d);
    var totalHours7d = minutesToHours(totalMinutes7d);
    var weeklyGoalHours = state.weeklyGoalHours;
    var goalMinutes = round2(weeklyGoalHours * 60);
    var remainingMinutes = Math.max(0, round2(goalMinutes - totalMinutes7d));
    var remainingHours7d = minutesToHours(remainingMinutes);
    var goalMet = totalMinutes7d >= goalMinutes;
    var rawPercent = weeklyGoalHours > 0 ? round2((totalMinutes7d / goalMinutes) * 100) : 0;
    var progressPercent = Math.max(0, Math.min(100, rawPercent));

    var activeDayCount = Object.keys(activeDays7d).length;
    var paceDaysRemaining = Math.max(1, 7 - activeDayCount);
    var dailyMinutesNeeded = remainingMinutes > 0
      ? Math.ceil(remainingMinutes / paceDaysRemaining)
      : 0;

    var breakdown7dInternal = buildSubjectBreakdown(sessions7d);
    var breakdownAllInternal = buildSubjectBreakdown(state.sessions);

    var weakestInternal = null;
    for (var j = 0; j < breakdownAllInternal.length; j++) {
      var candidate = breakdownAllInternal[j];
      if (!weakestInternal) {
        weakestInternal = candidate;
        continue;
      }
      // Exact cross-multiplication avoids float rounding ties on avgConfidence
      var cmpAvg =
        candidate._confSum * weakestInternal.count -
        weakestInternal._confSum * candidate.count;
      if (cmpAvg < 0) {
        weakestInternal = candidate;
      } else if (cmpAvg === 0) {
        if (candidate.latestConfidence < weakestInternal.latestConfidence) {
          weakestInternal = candidate;
        } else if (candidate.latestConfidence === weakestInternal.latestConfidence) {
          if (candidate.lastDate < weakestInternal.lastDate) {
            weakestInternal = candidate;
          } else if (
            candidate.lastDate === weakestInternal.lastDate &&
            candidate.subject.localeCompare(weakestInternal.subject, undefined, {
              sensitivity: 'base'
            }) < 0
          ) {
            weakestInternal = candidate;
          }
        }
      }
    }

    return {
      totalMinutes7d: totalMinutes7d,
      totalHours7d: totalHours7d,
      sessionCount7d: sessions7d.length,
      weeklyGoalHours: weeklyGoalHours,
      remainingHours7d: remainingHours7d,
      progressPercent: progressPercent,
      rawPercent: rawPercent,
      goalMet: goalMet,
      dailyMinutesNeeded: dailyMinutesNeeded,
      subjectBreakdown7d: breakdown7dInternal.map(stripInternalFields),
      subjectBreakdownAll: breakdownAllInternal.map(stripInternalFields),
      weakestSubject: weakestInternal ? stripInternalFields(weakestInternal) : null,
      streakDays: computeStreakDays(state.sessions)
    };
  }

  // ---------------------------------------------------------------------------
  // F6 Smart Alerts, Local Study Coach & Live Status Bar Snapshot
  // ---------------------------------------------------------------------------

  function computeAlerts(dashboardArg) {
    var dashboard = dashboardArg || computeDashboard();
    var alerts = [];
    var neglectThreshold = state.settings.neglectDays;

    var neglected = dashboard.subjectBreakdownAll
      .filter(function (entry) {
        return entry.daysSinceLast !== null && entry.daysSinceLast >= neglectThreshold;
      })
      .sort(function (a, b) {
        if (b.daysSinceLast !== a.daysSinceLast) return b.daysSinceLast - a.daysSinceLast;
        return a.subject.localeCompare(b.subject, undefined, { sensitivity: 'base' });
      });

    for (var i = 0; i < neglected.length; i++) {
      var item = neglected[i];
      alerts.push({
        id: 'neglect-' + slugify(item.subject),
        type: 'neglect',
        severity: 'warning',
        subject: item.subject,
        days: item.daysSinceLast,
        message:
          'You haven\u2019t studied ' +
          item.subject +
          ' for ' +
          item.daysSinceLast +
          ' ' +
          formatDaysWord(item.daysSinceLast) +
          '. Time to revise it!'
      });
    }

    if (dashboard.remainingHours7d > 0) {
      alerts.push({
        id: 'weekly-gap',
        type: 'goal',
        severity: 'info',
        remainingHours: dashboard.remainingHours7d,
        message:
          'You\u2019re ' +
          dashboard.remainingHours7d +
          ' ' +
          formatHoursWord(dashboard.remainingHours7d) +
          ' short of this week\u2019s target.'
      });
    } else {
      alerts.push({
        id: 'weekly-gap',
        type: 'goal',
        severity: 'success',
        remainingHours: 0,
        message:
          'Weekly target hit! You\u2019ve logged ' +
          dashboard.totalHours7d +
          ' ' +
          formatHoursWord(dashboard.totalHours7d) +
          ' in the last 7 days.'
      });
    }

    return alerts;
  }

  function snapRecommendedMinutes(raw) {
    var clamped = Math.max(15, Math.min(60, raw));
    return Math.round(clamped / 5) * 5;
  }

  function computeCoachSuggestion(dashboardArg) {
    var dashboard = dashboardArg || computeDashboard();
    var defaultMins = snapRecommendedMinutes(state.settings.defaultMinutes || 25);

    if (!dashboard.subjectBreakdownAll.length) {
      var starterSubject = state.courseKit.length > 0 ? state.courseKit[0].name : 'Maths';
      return {
        title: 'Start Your First Sprint',
        actionText: 'Log a ' + defaultMins + '-minute ' + starterSubject + ' focus sprint to calibrate your Pace and Grasp.',
        recommendedSubject: starterSubject,
        recommendedMinutes: defaultMins,
        reason: 'No study sessions have been logged yet.'
      };
    }

    var neglectThreshold = state.settings.neglectDays;
    var neglected = dashboard.subjectBreakdownAll
      .filter(function (entry) {
        return entry.daysSinceLast !== null && entry.daysSinceLast >= neglectThreshold;
      })
      .sort(function (a, b) {
        if (b.daysSinceLast !== a.daysSinceLast) return b.daysSinceLast - a.daysSinceLast;
        return a.avgConfidence - b.avgConfidence;
      });

    if (neglected.length > 0) {
      var topNeglect = neglected[0];
      var mins = snapRecommendedMinutes(
        Math.max(defaultMins, dashboard.dailyMinutesNeeded ? Math.min(45, dashboard.dailyMinutesNeeded) : 30)
      );
      return {
        title: 'Revisit ' + topNeglect.subject,
        actionText:
          'Run a ' +
          mins +
          '-minute refresher on ' +
          topNeglect.subject +
          ' to clear your ' +
          topNeglect.daysSinceLast +
          '-day gap.',
        recommendedSubject: topNeglect.subject,
        recommendedMinutes: mins,
        reason:
          topNeglect.subject +
          ' hasn\u2019t been studied for ' +
          topNeglect.daysSinceLast +
          ' ' +
          formatDaysWord(topNeglect.daysSinceLast) +
          ' (avg confidence ' +
          topNeglect.avgConfidence +
          '/5).'
      };
    }

    var weakest = dashboard.weakestSubject;
    if (weakest && weakest.avgConfidence <= 3) {
      var wMins = snapRecommendedMinutes(Math.max(defaultMins, 30));
      return {
        title: 'Boost ' + weakest.subject + ' Grasp',
        actionText:
          'Dedicate ' +
          wMins +
          ' minutes to active recall in ' +
          weakest.subject +
          ' and target a 4/5 confidence check.',
        recommendedSubject: weakest.subject,
        recommendedMinutes: wMins,
        reason:
          weakest.subject +
          ' has your lowest average confidence at ' +
          weakest.avgConfidence +
          '/5.'
      };
    }

    if (dashboard.remainingHours7d > 0) {
      var focusSubject = weakest ? weakest.subject : dashboard.subjectBreakdownAll[0].subject;
      var paceMins = snapRecommendedMinutes(
        Math.max(defaultMins, Math.min(60, dashboard.dailyMinutesNeeded))
      );
      return {
        title: 'Close Your Weekly Gap',
        actionText:
          'A ' +
          paceMins +
          '-minute ' +
          focusSubject +
          ' sprint keeps you on pace for ' +
          dashboard.weeklyGoalHours +
          ' hours.',
        recommendedSubject: focusSubject,
        recommendedMinutes: paceMins,
        reason:
          'You\u2019re ' +
          dashboard.remainingHours7d +
          ' ' +
          formatHoursWord(dashboard.remainingHours7d) +
          ' short of your rolling 7-day target.'
      };
    }

    var polishSubject = weakest ? weakest.subject : dashboard.subjectBreakdownAll[0].subject;
    return {
      title: 'Maintain Momentum',
      actionText:
        'Weekly target achieved. Enjoy a light ' +
        defaultMins +
        '-minute polish session on ' +
        polishSubject +
        '.',
      recommendedSubject: polishSubject,
      recommendedMinutes: defaultMins,
      reason:
        'All subjects are up to date and your ' +
        dashboard.weeklyGoalHours +
        '-hour weekly target is met.'
    };
  }

  function computeStatusSnapshot() {
    var dashboard = computeDashboard();
    var alerts = computeAlerts(dashboard);
    var activeAlertCount = 0;
    for (var i = 0; i < alerts.length; i++) {
      if (alerts[i].severity !== 'success') {
        activeAlertCount += 1;
      }
    }

    var horizonDaysLeft = state.horizon ? getDaysUntil(state.horizon.date) : null;
    var horizonName = state.horizon ? state.horizon.name : null;

    var activeTimerSummary = null;
    if (state.activeTimer) {
      var live = getLiveTimerSeconds();
      activeTimerSummary = {
        status: state.activeTimer.status,
        mode: state.activeTimer.mode,
        subject: state.activeTimer.subject,
        topic: state.activeTimer.topic,
        face: state.activeTimer.face,
        elapsedSeconds: live.elapsedSeconds,
        remainingSeconds: live.remainingSeconds,
        targetSeconds: live.targetSeconds,
        isComplete: live.isComplete
      };
    }

    return {
      totalHours7d: dashboard.totalHours7d,
      weeklyGoalHours: dashboard.weeklyGoalHours,
      progressPercent: dashboard.progressPercent,
      goalMet: dashboard.goalMet,
      remainingHours7d: dashboard.remainingHours7d,
      alertCount: activeAlertCount,
      horizonDaysLeft: horizonDaysLeft,
      horizonName: horizonName,
      activeTimerSummary: activeTimerSummary
    };
  }

  // ---------------------------------------------------------------------------
  // Sample data, clear, reset, exports
  // ---------------------------------------------------------------------------

  function loadSampleData() {
    var today = getTodayISO();
    var kitEntries = [
      { name: 'Maths', color: '#007AFF' },
      { name: 'Science', color: '#34C759' },
      { name: 'English', color: '#AF52DE' },
      { name: 'History', color: '#FF9500' },
      { name: 'Physics', color: '#30B0C7' }
    ];

    for (var k = 0; k < kitEntries.length; k++) {
      addCourseKitSubject(kitEntries[k].name, kitEntries[k].color);
    }

    var samples = [
      { daysAgo: 6, subject: 'English', topic: 'Literary Devices Quiz', minutes: 25, confidence: 5 },
      { daysAgo: 4, subject: 'Science', topic: 'Cellular Respiration', minutes: 35, confidence: 2 },
      { daysAgo: 2, subject: 'Physics', topic: 'Kinematics Problem Set', minutes: 40, confidence: 3 },
      { daysAgo: 2, subject: 'Maths', topic: 'Quadratic Equations', minutes: 50, confidence: 4 },
      { daysAgo: 1, subject: 'History', topic: 'Industrial Revolution Notes', minutes: 60, confidence: 4 },
      { daysAgo: 0, subject: 'English', topic: 'Essay Outlining', minutes: 30, confidence: 4 },
      { daysAgo: 0, subject: 'Maths', topic: 'Algebra', minutes: 45, confidence: 3 }
    ];

    var seeded = [];
    for (var i = 0; i < samples.length; i++) {
      var item = samples[i];
      var res = saveSession({
        date: addDaysISO(today, -item.daysAgo),
        subject: item.subject,
        topic: item.topic,
        minutes: item.minutes,
        confidence: item.confidence
      });
      if (res.ok) seeded.push(res.record);
    }

    emit('data:loaded', { sample: true, seededCount: seeded.length });
    return {
      ok: true,
      seededCount: seeded.length,
      sessions: seeded,
      courseKit: deepClone(state.courseKit)
    };
  }

  function clearAllSessions() {
    state.sessions = [];
    safeStorageSet(STORAGE_KEYS.sessions, state.sessions);
    emit('data:reset', { scope: 'sessions' });
    return { ok: true };
  }

  function resetAllData() {
    state = createDefaultState();
    lastTimestampMs = 0;
    var keys = Object.keys(STORAGE_KEYS);
    for (var i = 0; i < keys.length; i++) {
      safeStorageRemove(STORAGE_KEYS[keys[i]]);
    }
    emit('data:reset', { scope: 'all' });
    return { ok: true };
  }

  function sanitizeCSVCell(value) {
    var str = value === null || value === undefined ? '' : String(value);
    if (CSV_FORMULA_PREFIX_RE.test(str)) {
      str = "'" + str;
    }
    if (/[",\r\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function exportJSON() {
    return JSON.stringify(
      {
        schemaVersion: SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        weeklyGoalHours: state.weeklyGoalHours,
        horizon: deepClone(state.horizon),
        courseKit: deepClone(state.courseKit),
        activeTimer: deepClone(state.activeTimer),
        settings: deepClone(state.settings),
        deskConfig: deepClone(state.deskConfig),
        sessions: deepClone(state.sessions)
      },
      null,
      2
    );
  }

  function exportCSV() {
    var headers = [
      'id',
      'date',
      'subject',
      'topic',
      'minutes',
      'hours',
      'confidence',
      'createdAt',
      'updatedAt'
    ];
    var lines = [headers.join(',')];
    var sorted = state.sessions.slice().sort(compareNewestFirst);

    for (var i = 0; i < sorted.length; i++) {
      var s = sorted[i];
      var row = [
        sanitizeCSVCell(s.id),
        sanitizeCSVCell(s.date),
        sanitizeCSVCell(s.subject),
        sanitizeCSVCell(s.topic),
        sanitizeCSVCell(s.minutes),
        sanitizeCSVCell(minutesToHours(s.minutes)),
        sanitizeCSVCell(s.confidence),
        sanitizeCSVCell(s.createdAt),
        sanitizeCSVCell(s.updatedAt)
      ];
      lines.push(row.join(','));
    }

    return lines.join('\r\n');
  }

  function getState() {
    return {
      sessions: deepClone(state.sessions),
      weeklyGoalHours: state.weeklyGoalHours,
      courseKit: deepClone(state.courseKit),
      horizon: deepClone(state.horizon),
      activeTimer: deepClone(state.activeTimer),
      settings: deepClone(state.settings),
      deskConfig: deepClone(state.deskConfig)
    };
  }

  function getStorageHealth() {
    return {
      available: storageHealth.available,
      lastError: storageHealth.lastError
    };
  }

  // Initialize from localStorage on script load
  reloadFromStorage();

  // Public API
  global.StudySprintEngine = Object.freeze({
    // Constants
    SCHEMA_VERSION: SCHEMA_VERSION,
    STORAGE_KEYS: STORAGE_KEYS,
    APPLE_COLORS: APPLE_COLORS,
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    DEFAULT_DESK_CONFIG: DEFAULT_DESK_CONFIG,

    // State read & lifecycle
    getState: getState,
    reloadFromStorage: reloadFromStorage,
    getStorageHealth: getStorageHealth,

    // F1 Validation
    validateSession: validateSession,

    // F3 CRUD & Course Kit
    saveSession: saveSession,
    deleteSession: deleteSession,
    restoreSession: restoreSession,
    addCourseKitSubject: addCourseKitSubject,
    removeCourseKitSubject: removeCourseKitSubject,
    isSubjectInCourseKit: isSubjectInCourseKit,
    getSubjectColor: getSubjectColor,

    // Settings, goal, horizon, desk, timer
    setWeeklyGoal: setWeeklyGoal,
    setHorizon: setHorizon,
    updateSettings: updateSettings,
    updateDeskConfig: updateDeskConfig,
    setActiveTimer: setActiveTimer,
    getLiveTimerSeconds: getLiveTimerSeconds,

    // F2 & F4 History & filters
    getFilteredSessions: getFilteredSessions,
    getAllLoggedSubjects: getAllLoggedSubjects,

    // F5 Analytics
    computeDashboard: computeDashboard,

    // F6 Alerts, Coach & Live Status Bar
    computeAlerts: computeAlerts,
    computeCoachSuggestion: computeCoachSuggestion,
    computeStatusSnapshot: computeStatusSnapshot,

    // Utilities & data operations
    escapeHTML: escapeHTML,
    getTodayISO: getTodayISO,
    getDaysAgo: getDaysAgo,
    getDaysUntil: getDaysUntil,
    addDaysISO: addDaysISO,
    loadSampleData: loadSampleData,
    clearAllSessions: clearAllSessions,
    resetAllData: resetAllData,
    exportJSON: exportJSON,
    exportCSV: exportCSV,

    // Extension hooks
    subscribe: subscribe,
    registerExtension: registerExtension,
    getExtensions: getExtensions
  });
})(typeof window !== 'undefined' ? window : globalThis);
