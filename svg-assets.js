(function (global) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Study Desk Surfaces & Palettes (architectural matte finishes)
  // ---------------------------------------------------------------------------

  var DESK_SURFACES = Object.freeze({
    obsidian: Object.freeze({
      id: 'obsidian',
      label: 'Obsidian',
      bgA: '#191c22',
      bgB: '#0f1116',
      grid: 'rgba(255,255,255,0.032)',
      mat: '#1d2028',
      matInner: '#21252e',
      matStroke: 'rgba(255,255,255,0.11)',
      matStitch: 'rgba(255,255,255,0.055)',
      ink: '#eef2f6',
      inkMuted: 'rgba(238,242,246,0.48)',
      aluTop: '#565c68',
      aluMid: '#3a3f4a',
      aluBottom: '#252932',
      aluEdge: 'rgba(255,255,255,0.22)',
      laptopBezel: '#090b0f',
      keyWell: '#14171d',
      keyCap: '#22262e',
      keyRim: 'rgba(255,255,255,0.08)',
      trackpad: '#323741',
      trackpadStroke: 'rgba(255,255,255,0.14)',
      propBase: '#272b34',
      propLight: '#3c424f',
      propStroke: 'rgba(255,255,255,0.17)',
      pageEdge: '#d7d1c6',
      shadow: 'rgba(0,0,0,0.48)',
      shadowSoft: 'rgba(0,0,0,0.28)',
      clockFace: '#12151c',
      clockBezel: '#4b515c',
      mugInside: '#191310',
      potBase: '#333741',
      potRim: '#4a505d',
      isDark: true
    }),
    walnut: Object.freeze({
      id: 'walnut',
      label: 'Walnut',
      bgA: '#433125',
      bgB: '#281d15',
      grid: 'rgba(255,235,212,0.045)',
      mat: '#231d19',
      matInner: '#29221d',
      matStroke: 'rgba(255,238,218,0.14)',
      matStitch: 'rgba(255,238,218,0.07)',
      ink: '#f5ece1',
      inkMuted: 'rgba(245,236,225,0.52)',
      aluTop: '#5e5854',
      aluMid: '#403b38',
      aluBottom: '#292523',
      aluEdge: 'rgba(255,245,232,0.24)',
      laptopBezel: '#0d0b0a',
      keyWell: '#181412',
      keyCap: '#282320',
      keyRim: 'rgba(255,240,224,0.08)',
      trackpad: '#37322f',
      trackpadStroke: 'rgba(255,240,224,0.15)',
      propBase: '#4c3a2c',
      propLight: '#6c5442',
      propStroke: 'rgba(255,238,218,0.2)',
      pageEdge: '#e6dccd',
      shadow: 'rgba(10,5,2,0.52)',
      shadowSoft: 'rgba(10,5,2,0.30)',
      clockFace: '#1a1512',
      clockBezel: '#6b5b4e',
      mugInside: '#1d140f',
      potBase: '#4a3d33',
      potRim: '#6a584a',
      isDark: true
    }),
    ash: Object.freeze({
      id: 'ash',
      label: 'Ash',
      bgA: '#e7e2d9',
      bgB: '#d5cfc4',
      grid: 'rgba(28,25,21,0.042)',
      mat: '#cac4b8',
      matInner: '#d1cbc0',
      matStroke: 'rgba(28,25,21,0.14)',
      matStitch: 'rgba(28,25,21,0.07)',
      ink: '#1f2328',
      inkMuted: 'rgba(31,35,40,0.48)',
      aluTop: '#e3e6ea',
      aluMid: '#cdd1d7',
      aluBottom: '#b3b8c0',
      aluEdge: 'rgba(255,255,255,0.72)',
      laptopBezel: '#111419',
      keyWell: '#23272e',
      keyCap: '#31363f',
      keyRim: 'rgba(255,255,255,0.1)',
      trackpad: '#c3c8cf',
      trackpadStroke: 'rgba(15,23,42,0.16)',
      propBase: '#ece7de',
      propLight: '#f8f5ef',
      propStroke: 'rgba(31,35,40,0.16)',
      pageEdge: '#f3eee4',
      shadow: 'rgba(31,28,24,0.22)',
      shadowSoft: 'rgba(31,28,24,0.11)',
      clockFace: '#faf8f4',
      clockBezel: '#bab4aa',
      mugInside: '#3a2b22',
      potBase: '#dcd6cb',
      potRim: '#ece7de',
      isDark: false
    }),
    porcelain: Object.freeze({
      id: 'porcelain',
      label: 'Porcelain',
      bgA: '#f5f7fa',
      bgB: '#e3e8f0',
      grid: 'rgba(15,23,42,0.036)',
      mat: '#dae0e8',
      matInner: '#e0e6ee',
      matStroke: 'rgba(15,23,42,0.11)',
      matStitch: 'rgba(15,23,42,0.06)',
      ink: '#0f172a',
      inkMuted: 'rgba(15,23,42,0.48)',
      aluTop: '#eef1f5',
      aluMid: '#d6dce4',
      aluBottom: '#bcc4cf',
      aluEdge: 'rgba(255,255,255,0.88)',
      laptopBezel: '#0f1318',
      keyWell: '#20252c',
      keyCap: '#2e343e',
      keyRim: 'rgba(255,255,255,0.1)',
      trackpad: '#cfd5de',
      trackpadStroke: 'rgba(15,23,42,0.14)',
      propBase: '#f3f5f8',
      propLight: '#ffffff',
      propStroke: 'rgba(15,23,42,0.14)',
      pageEdge: '#f4f2ec',
      shadow: 'rgba(15,23,42,0.18)',
      shadowSoft: 'rgba(15,23,42,0.09)',
      clockFace: '#ffffff',
      clockBezel: '#c4ccd6',
      mugInside: '#3b2c23',
      potBase: '#e4e8ee',
      potRim: '#f7f9fc',
      isDark: false
    })
  });

  var BOOK_PALETTES = Object.freeze({
    monochrome: Object.freeze(['#3a3f49', '#525864', '#6b7280', '#2b2f38']),
    classic: Object.freeze(['#3c4b5f', '#654c3f', '#3f584b', '#51475f']),
    slate: Object.freeze(['#344250', '#485968', '#596a78', '#6f7e8c'])
  });

  var TIMER_FACES = Object.freeze([
    Object.freeze({ id: 'digital', label: 'Digital' }),
    Object.freeze({ id: 'analog', label: 'Analog' }),
    Object.freeze({ id: 'glacier', label: 'Ice Cube' }),
    Object.freeze({ id: 'ring', label: 'Ring' })
  ]);

  // Modular prop registry so future phases can register custom SVG desk props
  var customPropRenderers = Object.create(null);

  function registerDeskProp(name, rendererFn) {
    if (typeof name !== 'string' || !name.trim() || typeof rendererFn !== 'function') {
      return false;
    }
    customPropRenderers[name.trim()] = rendererFn;
    return true;
  }

  function escapeAttr(val) {
    return String(val === null || val === undefined ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function clamp(num, min, max) {
    return Math.max(min, Math.min(max, num));
  }

  function formatLocalClockHands() {
    var now = new Date();
    var hours = now.getHours() % 12;
    var mins = now.getMinutes();
    var minAngle = mins * 6;
    var hourAngle = hours * 30 + mins * 0.5;
    return { hourAngle: hourAngle, minAngle: minAngle };
  }

  // ---------------------------------------------------------------------------
  // Architectural Study Desk Prop Renderers (zero clipart, crisp multi-step depth)
  // ---------------------------------------------------------------------------

  function renderBooksProp(cfg, surface, idPrefix) {
    var count = clamp(Math.round(Number(cfg.books) || 0), 0, 4);
    if (count <= 0) return '';
    var palette = BOOK_PALETTES[cfg.bookPalette] || BOOK_PALETTES.classic;
    var items = '';
    var specs = [
      { x: 40, y: 74, w: 128, h: 27, r: -1.8 },
      { x: 48, y: 106, w: 118, h: 25, r: 0.9 },
      { x: 36, y: 136, w: 132, h: 27, r: -0.7 },
      { x: 52, y: 168, w: 110, h: 24, r: 1.5 }
    ];

    for (var i = 0; i < count; i++) {
      var sp = specs[i];
      var fill = palette[i % palette.length];
      var cx = sp.x + sp.w / 2;
      var cy = sp.y + sp.h / 2;
      var bandColor = surface.isDark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.52)';
      var foilColor = surface.isDark ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.68)';
      items +=
        '<g transform="rotate(' + sp.r + ' ' + cx + ' ' + cy + ')">' +
        // Two-step soft cast shadow
        '<rect x="' + (sp.x + 5) + '" y="' + (sp.y + 8) + '" width="' + sp.w + '" height="' + sp.h + '" rx="4" fill="' + surface.shadowSoft + '" filter="url(#' + idPrefix + '-blur-md)" />' +
        '<rect x="' + (sp.x + 2) + '" y="' + (sp.y + 3.5) + '" width="' + sp.w + '" height="' + sp.h + '" rx="4" fill="' + surface.shadow + '" opacity="0.55" />' +
        // Hardcover body
        '<rect class="desk-trace" pathLength="100" x="' + sp.x + '" y="' + sp.y + '" width="' + sp.w + '" height="' + sp.h + '" rx="3.5" fill="' + fill + '" stroke="' + surface.propStroke + '" stroke-width="1" />' +
        // Subtle top bevel sheen
        '<rect x="' + (sp.x + 1) + '" y="' + (sp.y + 1) + '" width="' + (sp.w - 2) + '" height="' + (sp.h * 0.36).toFixed(1) + '" rx="2.5" fill="rgba(255,255,255,0.08)" />' +
        // Spine hinge crease
        '<line x1="' + (sp.x + 14) + '" y1="' + (sp.y + 1) + '" x2="' + (sp.x + 14) + '" y2="' + (sp.y + sp.h - 1) + '" stroke="' + bandColor + '" stroke-width="1" />' +
        '<line x1="' + (sp.x + 16) + '" y1="' + (sp.y + 1) + '" x2="' + (sp.x + 16) + '" y2="' + (sp.y + sp.h - 1) + '" stroke="rgba(0,0,0,0.22)" stroke-width="0.7" />' +
        // Recessed page block edge on right end
        '<rect x="' + (sp.x + sp.w - 7) + '" y="' + (sp.y + 3) + '" width="5" height="' + (sp.h - 6) + '" rx="1" fill="' + surface.pageEdge + '" opacity="0.88" />' +
        '<line x1="' + (sp.x + sp.w - 4.5) + '" y1="' + (sp.y + 4) + '" x2="' + (sp.x + sp.w - 4.5) + '" y2="' + (sp.y + sp.h - 4) + '" stroke="rgba(15,23,42,0.18)" stroke-width="0.6" />' +
        // Subtle debossed spine bands & title line
        '<line x1="' + (sp.x + 6) + '" y1="' + (sp.y + 5.5) + '" x2="' + (sp.x + 6) + '" y2="' + (sp.y + sp.h - 5.5) + '" stroke="' + foilColor + '" stroke-width="0.9" opacity="0.65" />' +
        '<line x1="' + (sp.x + 28) + '" y1="' + cy.toFixed(1) + '" x2="' + (sp.x + sp.w - 30) + '" y2="' + cy.toFixed(1) + '" stroke="' + foilColor + '" stroke-width="1" stroke-linecap="round" opacity="0.34" />' +
        '</g>';
    }
    return '<g data-prop="books" aria-hidden="true">' + items + '</g>';
  }

  function renderNotebookProp(surface, idPrefix) {
    return (
      '<g data-prop="notebook" aria-hidden="true">' +
      '<g transform="rotate(-4 106 376)">' +
      // Multi-step soft drop shadows
      '<rect x="52" y="300" width="116" height="168" rx="9" fill="' + surface.shadowSoft + '" filter="url(#' + idPrefix + '-blur-lg)" />' +
      '<rect x="49" y="295" width="116" height="168" rx="9" fill="' + surface.shadow + '" opacity="0.52" />' +
      // Exposed page block edge peeking slightly right & bottom
      '<rect x="52" y="294" width="115" height="164" rx="7" fill="' + surface.pageEdge + '" opacity="0.86" />' +
      // Subtle silk bookmark ribbon peeking out the bottom
      '<path d="M126 456 L126 477 L131 472 L136 477 L136 456 Z" fill="' + (surface.isDark ? '#64748b' : '#475569') + '" opacity="0.9" />' +
      // Hardcover top panel
      '<rect class="desk-trace" pathLength="100" x="46" y="290" width="114" height="166" rx="8" fill="' + surface.propBase + '" stroke="' + surface.propStroke + '" stroke-width="1.2" />' +
      // Cover rim highlight
      '<line x1="54" y1="291.5" x2="152" y2="291.5" stroke="rgba(255,255,255,0.2)" stroke-width="0.9" stroke-linecap="round" />' +
      // Fine stitched spine margin
      '<line x1="60" y1="292" x2="60" y2="454" stroke="' + surface.propStroke + '" stroke-width="1" />' +
      '<line x1="63" y1="298" x2="63" y2="448" stroke="' + surface.inkMuted + '" stroke-width="0.7" stroke-dasharray="3 3.5" opacity="0.55" />' +
      // Elastic closure strap
      '<rect x="142" y="290" width="4.5" height="166" fill="' + (surface.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.16)') + '" />' +
      // Minimalist debossed header lines
      '<line x1="78" y1="326" x2="124" y2="326" stroke="' + surface.inkMuted + '" stroke-width="1.1" stroke-linecap="round" opacity="0.48" />' +
      '<line x1="78" y1="338" x2="106" y2="338" stroke="' + surface.inkMuted + '" stroke-width="0.9" stroke-linecap="round" opacity="0.32" />' +
      '</g>' +
      // Tapered architectural stylus with soft contact shadow
      '<g transform="rotate(5 182 378)">' +
      '<rect x="181" y="305" width="7.5" height="142" rx="3.75" fill="' + surface.shadowSoft + '" filter="url(#' + idPrefix + '-blur-sm)" />' +
      '<rect x="179.5" y="302.5" width="7" height="140" rx="3.5" fill="' + surface.shadow + '" opacity="0.45" />' +
      '<rect class="desk-trace" pathLength="100" x="177.5" y="298" width="7.5" height="140" rx="3.75" fill="url(#' + idPrefix + '-stylus-grad)" stroke="' + surface.propStroke + '" stroke-width="0.85" />' +
      // Tapered precision nib cone
      '<polygon points="177.8,437 184.7,437 181.25,451" fill="' + (surface.isDark ? '#cbd5e1' : '#334155') + '" />' +
      '<circle cx="181.25" cy="451.2" r="0.9" fill="' + surface.ink + '" />' +
      // Subtle top clip ring & flat side seam
      '<rect x="177.5" y="306" width="7.5" height="2" fill="' + surface.inkMuted + '" opacity="0.45" />' +
      '<line x1="181.25" y1="312" x2="181.25" y2="430" stroke="rgba(255,255,255,0.22)" stroke-width="0.8" stroke-linecap="round" />' +
      '</g>' +
      '</g>'
    );
  }

  function renderClockProp(surface, idPrefix) {
    // Minimalist Braun / Dieter Rams circular dial with 12 hairline ticks & slim hands
    var cx = 848;
    var cy = 240;
    var hands = formatLocalClockHands();
    var ticks = '';
    for (var t = 0; t < 12; t++) {
      var angle = t * 30;
      var cardinal = t % 3 === 0;
      ticks +=
        '<line x1="' + cx + '" y1="' + (cy - 28) + '" x2="' + cx + '" y2="' + (cy - (cardinal ? 22 : 24.5)) + '" stroke="' + surface.ink + '" stroke-width="' + (cardinal ? '1.35' : '0.8') + '" stroke-opacity="' + (cardinal ? '0.82' : '0.42') + '" stroke-linecap="round" transform="rotate(' + angle + ' ' + cx + ' ' + cy + ')" />';
    }
    return (
      '<g data-prop="clock" aria-hidden="true">' +
      // Multi-step soft cast shadow
      '<circle cx="' + (cx + 4) + '" cy="' + (cy + 7) + '" r="37" fill="' + surface.shadowSoft + '" filter="url(#' + idPrefix + '-blur-md)" />' +
      '<circle cx="' + (cx + 2) + '" cy="' + (cy + 3.5) + '" r="36" fill="' + surface.shadow + '" opacity="0.5" />' +
      // Machined outer bezel
      '<circle class="desk-trace" pathLength="100" cx="' + cx + '" cy="' + cy + '" r="36" fill="' + surface.clockBezel + '" stroke="' + surface.propStroke + '" stroke-width="1.2" />' +
      // Recessed matte dial face
      '<circle cx="' + cx + '" cy="' + cy + '" r="31.5" fill="' + surface.clockFace + '" stroke="' + (surface.isDark ? 'rgba(0,0,0,0.45)' : 'rgba(15,23,42,0.1)') + '" stroke-width="0.9" />' +
      // Top inner lens rim highlight
      '<path d="M' + (cx - 22) + ' ' + (cy - 21) + ' A29 29 0 0 1 ' + (cx + 20) + ' ' + (cy - 22) + '" fill="none" stroke="rgba(255,255,255,' + (surface.isDark ? '0.16' : '0.68') + ')" stroke-width="1.2" stroke-linecap="round" />' +
      ticks +
      // Slim Dieter Rams hour hand
      '<line x1="' + cx + '" y1="' + (cy + 4) + '" x2="' + cx + '" y2="' + (cy - 14.5) + '" stroke="' + surface.ink + '" stroke-width="2.1" stroke-linecap="round" transform="rotate(' + hands.hourAngle.toFixed(1) + ' ' + cx + ' ' + cy + ')" />' +
      // Slim minute hand
      '<line x1="' + cx + '" y1="' + (cy + 5.5) + '" x2="' + cx + '" y2="' + (cy - 22) + '" stroke="' + surface.ink + '" stroke-width="1.3" stroke-linecap="round" opacity="0.9" transform="rotate(' + hands.minAngle.toFixed(1) + ' ' + cx + ' ' + cy + ')" />' +
      // Subtle center axle pin
      '<circle cx="' + cx + '" cy="' + cy + '" r="2.6" fill="' + surface.ink + '" />' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="1" fill="' + surface.clockFace + '" />' +
      '</g>'
    );
  }

  function renderMugProp(surface, idPrefix) {
    var cx = 836;
    var cy = 384;
    return (
      '<g data-prop="mug" aria-hidden="true">' +
      // Coaster shadow + architectural cork/felt coaster
      '<circle cx="' + (cx + 4) + '" cy="' + (cy + 7) + '" r="47" fill="' + surface.shadowSoft + '" filter="url(#' + idPrefix + '-blur-md)" />' +
      '<circle cx="' + (cx + 2) + '" cy="' + (cy + 3) + '" r="46" fill="' + surface.shadow + '" opacity="0.4" />' +
      '<circle class="desk-trace" pathLength="100" cx="' + cx + '" cy="' + cy + '" r="46" fill="' + surface.matInner + '" stroke="' + surface.propStroke + '" stroke-width="1" />' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="40" fill="none" stroke="' + surface.matStitch + '" stroke-width="0.85" stroke-dasharray="3 3.5" />' +
      // Handle shadow + architectural ceramic handle
      '<path d="M' + (cx + 26) + ' ' + (cy - 7) + ' C' + (cx + 49) + ' ' + (cy - 9) + ' ' + (cx + 49) + ' ' + (cy + 13) + ' ' + (cx + 26) + ' ' + (cy + 11) + '" fill="none" stroke="' + surface.shadow + '" stroke-width="7.5" stroke-linecap="round" transform="translate(2,3)" opacity="0.45" />' +
      '<path class="desk-trace" pathLength="100" d="M' + (cx + 26) + ' ' + (cy - 8) + ' C' + (cx + 48) + ' ' + (cy - 10) + ' ' + (cx + 48) + ' ' + (cy + 10) + ' ' + (cx + 26) + ' ' + (cy + 8) + '" fill="none" stroke="' + surface.propLight + '" stroke-width="6.5" stroke-linecap="round" />' +
      '<path d="M' + (cx + 26) + ' ' + (cy - 8) + ' C' + (cx + 48) + ' ' + (cy - 10) + ' ' + (cx + 48) + ' ' + (cy + 10) + ' ' + (cx + 26) + ' ' + (cy + 8) + '" fill="none" stroke="' + surface.propStroke + '" stroke-width="0.9" stroke-linecap="round" />' +
      // Cup soft cast shadow
      '<circle cx="' + (cx + 3.5) + '" cy="' + (cy + 5.5) + '" r="32" fill="' + surface.shadowSoft + '" filter="url(#' + idPrefix + '-blur-sm)" />' +
      // Ceramic wall rim
      '<circle class="desk-trace" pathLength="100" cx="' + cx + '" cy="' + cy + '" r="31" fill="' + surface.propLight + '" stroke="' + surface.propStroke + '" stroke-width="1.2" />' +
      // Specular ceramic top rim arc
      '<path d="M' + (cx - 21) + ' ' + (cy - 19) + ' A28 28 0 0 1 ' + (cx + 18) + ' ' + (cy - 21) + '" fill="none" stroke="rgba(255,255,255,' + (surface.isDark ? '0.28' : '0.85') + ')" stroke-width="1.4" stroke-linecap="round" />' +
      // Deep espresso/coffee interior with subtle radial sheen
      '<circle cx="' + cx + '" cy="' + cy + '" r="24" fill="url(#' + idPrefix + '-coffee-grad)" stroke="' + surface.propStroke + '" stroke-width="0.65" />' +
      // Delicate coffee surface light reflection crescent
      '<path d="M' + (cx - 14) + ' ' + (cy - 8) + ' A17 17 0 0 1 ' + (cx + 11) + ' ' + (cy - 13) + '" fill="none" stroke="rgba(255,235,212,0.22)" stroke-width="1.5" stroke-linecap="round" />' +
      '<ellipse cx="' + (cx + 6) + '" cy="' + (cy + 6) + '" rx="9" ry="4" fill="rgba(255,255,255,0.035)" transform="rotate(-24 ' + (cx + 6) + ' ' + (cy + 6) + ')" />' +
      '</g>'
    );
  }

  function renderPlantProp(surface, idPrefix) {
    var cx = 848;
    var cy = 122;
    var leafA = surface.isDark ? '#2a3d35' : '#4f6b5d';
    var leafB = surface.isDark ? '#354f44' : '#638071';
    var leafC = surface.isDark ? '#426154' : '#779685';
    var vein = surface.isDark ? 'rgba(200,235,218,0.18)' : 'rgba(255,255,255,0.34)';

    function leaf(rot, len, wid, fill, ty) {
      return (
        '<g transform="rotate(' + rot + ')">' +
        '<path d="M0 ' + ty + ' C' + wid + ' ' + (ty - len * 0.35) + ' ' + (wid * 0.8) + ' ' + (ty - len * 0.85) + ' 0 ' + (ty - len) + ' C' + (-wid * 0.8) + ' ' + (ty - len * 0.85) + ' ' + (-wid) + ' ' + (ty - len * 0.35) + ' 0 ' + ty + ' Z" fill="' + fill + '" stroke="' + surface.propStroke + '" stroke-width="0.6" />' +
        '<line x1="0" y1="' + (ty - 2) + '" x2="0" y2="' + (ty - len + 6) + '" stroke="' + vein + '" stroke-width="0.7" stroke-linecap="round" />' +
        '</g>'
      );
    }

    return (
      '<g data-prop="plant" aria-hidden="true">' +
      // Soft two-step shadow
      '<circle cx="' + (cx + 5) + '" cy="' + (cy + 8) + '" r="46" fill="' + surface.shadowSoft + '" filter="url(#' + idPrefix + '-blur-md)" />' +
      '<circle cx="' + (cx + 2.5) + '" cy="' + (cy + 4) + '" r="43" fill="' + surface.shadow + '" opacity="0.46" />' +
      // Matte ceramic planter rim + inner soil
      '<circle class="desk-trace" pathLength="100" cx="' + cx + '" cy="' + cy + '" r="43" fill="' + surface.potRim + '" stroke="' + surface.propStroke + '" stroke-width="1.2" />' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="36.5" fill="' + surface.potBase + '" stroke="rgba(0,0,0,0.16)" stroke-width="0.8" />' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="33.5" fill="' + (surface.isDark ? '#151413' : '#2a2623') + '" />' +
      // Layered botanical geometric foliage (outer canopy + inner shoots)
      '<g transform="translate(' + cx + ',' + cy + ')">' +
      leaf(-18, 42, 13, leafA, -2) +
      leaf(54, 41, 12.5, leafB, -2) +
      leaf(128, 39, 12, leafA, -2) +
      leaf(204, 42, 13, leafB, -2) +
      leaf(278, 40, 12, leafA, -2) +
      leaf(18, 28, 9.5, leafC, -2) +
      leaf(96, 26, 9, leafC, -2) +
      leaf(168, 27, 9, leafC, -2) +
      leaf(242, 26, 9, leafC, -2) +
      leaf(320, 27, 9.5, leafC, -2) +
      '<circle cx="0" cy="0" r="4.5" fill="' + (surface.isDark ? '#1f2e28' : '#3d5448') + '" />' +
      '</g>' +
      '</g>'
    );
  }

  function renderLampOverlay(cfg, surface, idPrefix) {
    var mode = cfg.lamp === 'warm' || cfg.lamp === 'cool' || cfg.lamp === 'off' ? cfg.lamp : 'warm';
    var coneColor = '';
    var peakAlpha = 0;

    if (mode === 'warm') {
      coneColor = surface.isDark ? '255,212,154' : '255,222,174';
      peakAlpha = surface.isDark ? 0.22 : 0.3;
    } else if (mode === 'cool') {
      coneColor = surface.isDark ? '168,212,255' : '192,224,255';
      peakAlpha = surface.isDark ? 0.2 : 0.28;
    }

    var gradDef =
      '<radialGradient id="' + idPrefix + '-lamp-grad" cx="50%" cy="22%" r="64%">' +
      '<stop offset="0%" stop-color="rgba(' + coneColor + ',' + peakAlpha + ')" />' +
      '<stop offset="48%" stop-color="rgba(' + coneColor + ',' + (peakAlpha * 0.36).toFixed(3) + ')" />' +
      '<stop offset="100%" stop-color="rgba(' + coneColor + ',0)" />' +
      '</radialGradient>' +
      '<linearGradient id="' + idPrefix + '-lamp-beam" x1="50%" y1="0%" x2="50%" y2="100%">' +
      '<stop offset="0%" stop-color="rgba(' + coneColor + ',' + (peakAlpha * 0.85).toFixed(3) + ')" />' +
      '<stop offset="55%" stop-color="rgba(' + coneColor + ',' + (peakAlpha * 0.16).toFixed(3) + ')" />' +
      '<stop offset="100%" stop-color="rgba(' + coneColor + ',0)" />' +
      '</linearGradient>';

    var cone =
      mode === 'off'
        ? ''
        : '<g data-lamp-cone="true" style="transform:translate(0px,0px);transition:transform 260ms cubic-bezier(0.23,1,0.32,1);pointer-events:none;">' +
          '<polygon points="392,10 568,10 830,520 130,520" fill="url(#' + idPrefix + '-lamp-beam)" opacity="0.55" />' +
          '<ellipse cx="480" cy="210" rx="410" ry="265" fill="url(#' + idPrefix + '-lamp-grad)" />' +
          '</g>';

    var ledColor = mode === 'warm' ? '#ffda9e' : mode === 'cool' ? '#c8e4ff' : surface.inkMuted;
    var lampBar =
      '<g data-prop="lamp-bar" aria-hidden="true">' +
      '<rect x="366" y="-8" width="228" height="21" rx="10.5" fill="' + surface.propBase + '" stroke="' + surface.propStroke + '" stroke-width="1" />' +
      '<rect x="392" y="7" width="176" height="3" rx="1.5" fill="' + ledColor + '" opacity="' + (mode === 'off' ? '0.26' : '0.94') + '" />' +
      '</g>';

    return { gradDef: gradDef, cone: cone, lampBar: lampBar };
  }

  function renderKeyboardGrid(surface) {
    // Precision recessed anodized keyboard deck (x=278..682, y=416..488)
    var keys = '';
    var y = 421;
    var rowSpecs = [
      { count: 14, h: 7.5, gap: 3, widths: null },
      { count: 13, h: 10.5, gap: 3, widths: null },
      { count: 13, h: 10.5, gap: 3, widths: [34, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 38] },
      { count: 12, h: 10.5, gap: 3, widths: [42, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 48] },
      { count: 9, h: 10.5, gap: 3, widths: [28, 28, 28, 34, 128, 34, 26, 26, 30] }
    ];
    var totalW = 392;
    var startX = 284;

    for (var r = 0; r < rowSpecs.length; r++) {
      var spec = rowSpecs[r];
      var curX = startX;
      var autoW = (totalW - spec.gap * (spec.count - 1)) / spec.count;
      for (var k = 0; k < spec.count; k++) {
        var kw = spec.widths ? spec.widths[k] : autoW;
        if (spec.widths && k === spec.count - 1) {
          kw = Math.max(12, startX + totalW - curX);
        }
        keys +=
          '<rect x="' + curX.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + kw.toFixed(1) + '" height="' + spec.h + '" rx="2" fill="' + surface.keyCap + '" stroke="' + surface.keyRim + '" stroke-width="0.55" />';
        curX += kw + spec.gap;
      }
      y += spec.h + 3.2;
    }

    // Subtle machined stereo speaker dot strips flanking the keyboard bay
    var speakers = '';
    for (var sy = 422; sy <= 482; sy += 6) {
      for (var sx = 0; sx < 3; sx++) {
        speakers += '<circle cx="' + (252 + sx * 6) + '" cy="' + sy + '" r="0.9" fill="' + surface.inkMuted + '" opacity="0.28" />';
        speakers += '<circle cx="' + (696 + sx * 6) + '" cy="' + sy + '" r="0.9" fill="' + surface.inkMuted + '" opacity="0.28" />';
      }
    }

    return keys + speakers;
  }

  function renderStudyDeskSVG(deskConfig, options) {
    var cfg = deskConfig || {};
    var opts = options || {};
    var interactive = opts.interactive !== false;
    var idPrefix = escapeAttr(opts.idPrefix || (interactive ? 'desk-main' : 'desk-prev'));
    var surface = DESK_SURFACES[cfg.surface] || DESK_SURFACES.obsidian;
    var lamp = renderLampOverlay(cfg, surface, idPrefix);

    var customSVG = '';
    if (cfg.customProps && typeof cfg.customProps === 'object') {
      var propNames = Object.keys(cfg.customProps);
      for (var i = 0; i < propNames.length; i++) {
        var pName = propNames[i];
        if (customPropRenderers[pName]) {
          customSVG += '<g data-prop="' + escapeAttr(pName) + '">' + customPropRenderers[pName](cfg.customProps[pName], surface) + '</g>';
        }
      }
    }

    // For the non-interactive Preferences -> Desk live miniature preview, show glowing StudySprint neon sign & Start Session pill in SVG
    var previewScreenContent = !interactive
      ? '<text x="480" y="232" text-anchor="middle" fill="#f5fbff" font-family="Inter, sans-serif" font-size="38" font-weight="700" letter-spacing="-1.2" filter="url(#' + idPrefix + '-neon-glow)">StudySprint</text>' +
        '<text x="480" y="262" text-anchor="middle" fill="rgba(226,238,255,0.68)" font-family="Inter, sans-serif" font-size="11.5" font-weight="500">Clarity beats intensity. One focused hour at a time.</text>' +
        '<rect x="422" y="286" width="116" height="30" rx="15" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.42)" stroke-width="0.9" />' +
        '<text x="480" y="305" text-anchor="middle" fill="#f8fafc" font-family="Inter, sans-serif" font-size="11" font-weight="600">Start Session</text>'
      : '';

    return (
      '<svg class="study-desk-svg" viewBox="0 0 960 600" role="img" aria-label="Minimalist customizable study desk">' +
      '<defs>' +
      // Blur filters for smooth multi-step ambient shadows
      '<filter id="' + idPrefix + '-blur-sm" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" /></filter>' +
      '<filter id="' + idPrefix + '-blur-md" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" /></filter>' +
      '<filter id="' + idPrefix + '-blur-lg" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="11" /></filter>' +
      // Refined neon glow filter (ice-cyan + electric-indigo architectural bloom)
      '<filter id="' + idPrefix + '-neon-glow" x="-40%" y="-60%" width="180%" height="220%">' +
      '<feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b1" />' +
      '<feFlood flood-color="#7cd4ff" flood-opacity="0.72" result="c1" />' +
      '<feComposite in="c1" in2="b1" operator="in" result="g1" />' +
      '<feGaussianBlur in="SourceAlpha" stdDeviation="9" result="b2" />' +
      '<feFlood flood-color="#6366f1" flood-opacity="0.48" result="c2" />' +
      '<feComposite in="c2" in2="b2" operator="in" result="g2" />' +
      '<feMerge><feMergeNode in="g2" /><feMergeNode in="g1" /><feMergeNode in="SourceGraphic" /></feMerge>' +
      '</filter>' +
      // Surface & architectural gradients
      '<linearGradient id="' + idPrefix + '-surface-grad" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="' + surface.bgA + '" />' +
      '<stop offset="100%" stop-color="' + surface.bgB + '" />' +
      '</linearGradient>' +
      '<radialGradient id="' + idPrefix + '-vignette" cx="50%" cy="46%" r="68%">' +
      '<stop offset="0%" stop-color="rgba(255,255,255,' + (surface.isDark ? '0.03' : '0.18') + ')" />' +
      '<stop offset="100%" stop-color="rgba(0,0,0,' + (surface.isDark ? '0.32' : '0.08') + ')" />' +
      '</radialGradient>' +
      '<linearGradient id="' + idPrefix + '-alu-grad" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" stop-color="' + surface.aluTop + '" />' +
      '<stop offset="52%" stop-color="' + surface.aluMid + '" />' +
      '<stop offset="100%" stop-color="' + surface.aluBottom + '" />' +
      '</linearGradient>' +
      // Deep obsidian luminous laptop display (guarantees glowing StudySprint neon legibility on all 4 finishes)
      '<linearGradient id="' + idPrefix + '-screen-grad" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#070b14" />' +
      '<stop offset="50%" stop-color="#0c1426" />' +
      '<stop offset="100%" stop-color="#080d18" />' +
      '</linearGradient>' +
      '<radialGradient id="' + idPrefix + '-screen-bloom" cx="50%" cy="42%" r="54%">' +
      '<stop offset="0%" stop-color="rgba(96,178,255,0.22)" />' +
      '<stop offset="48%" stop-color="rgba(92,104,242,0.11)" />' +
      '<stop offset="100%" stop-color="rgba(8,13,24,0)" />' +
      '</radialGradient>' +
      '<linearGradient id="' + idPrefix + '-stylus-grad" x1="0%" y1="0%" x2="100%" y2="0%">' +
      '<stop offset="0%" stop-color="' + surface.propBase + '" />' +
      '<stop offset="45%" stop-color="' + surface.propLight + '" />' +
      '<stop offset="100%" stop-color="' + surface.propBase + '" />' +
      '</linearGradient>' +
      '<radialGradient id="' + idPrefix + '-coffee-grad" cx="42%" cy="38%" r="60%">' +
      '<stop offset="0%" stop-color="#4e3525" />' +
      '<stop offset="55%" stop-color="' + surface.mugInside + '" />' +
      '<stop offset="100%" stop-color="#0e0907" />' +
      '</radialGradient>' +
      '<pattern id="' + idPrefix + '-grid" width="48" height="48" patternUnits="userSpaceOnUse">' +
      '<path d="M 48 0 L 0 0 0 48" fill="none" stroke="' + surface.grid + '" stroke-width="1" />' +
      '</pattern>' +
      lamp.gradDef +
      '</defs>' +

      // Desk surface, drafting grid & subtle radial vignette
      '<rect width="960" height="600" fill="url(#' + idPrefix + '-surface-grad)" />' +
      '<rect width="960" height="600" fill="url(#' + idPrefix + '-grid)" />' +
      '<rect width="960" height="600" fill="url(#' + idPrefix + '-vignette)" />' +

      // Layered architectural desk mat beneath centerpiece laptop
      '<rect x="208" y="108" width="548" height="448" rx="24" fill="' + surface.shadowSoft + '" filter="url(#' + idPrefix + '-blur-lg)" />' +
      '<rect x="206" y="100" width="548" height="450" rx="22" fill="' + surface.mat + '" stroke="' + surface.matStroke + '" stroke-width="1.2" />' +
      '<rect x="213" y="107" width="534" height="436" rx="17" fill="' + surface.matInner + '" stroke="' + surface.matStitch + '" stroke-width="0.9" stroke-dasharray="4 4" opacity="0.9" />' +

      // Refined modular studio props (zero clipart)
      renderBooksProp(cfg, surface, idPrefix) +
      (cfg.clock ? renderClockProp(surface, idPrefix) : '') +
      (cfg.notebook !== false ? renderNotebookProp(surface, idPrefix) : '') +
      (cfg.mug !== false ? renderMugProp(surface, idPrefix) : '') +
      (cfg.plant !== false ? renderPlantProp(surface, idPrefix) : '') +
      customSVG +

      // Centerpiece Precision MacBook Pro Unibody
      '<g data-laptop="true">' +
      // Multi-step cast shadow under lid + deck
      '<rect x="234" y="114" width="504" height="446" rx="20" fill="' + surface.shadowSoft + '" filter="url(#' + idPrefix + '-blur-lg)" />' +
      '<rect x="230" y="405" width="504" height="150" rx="18" fill="' + surface.shadow + '" opacity="0.58" filter="url(#' + idPrefix + '-blur-md)" />' +
      // Machined aluminum display lid outer shell
      '<rect class="desk-trace" pathLength="100" x="246" y="102" width="468" height="292" rx="18" fill="url(#' + idPrefix + '-alu-grad)" stroke="' + surface.aluEdge + '" stroke-width="1.2" />' +
      // Thin dark glass bezel
      '<rect x="253" y="109" width="454" height="278" rx="13" fill="' + surface.laptopBezel + '" />' +
      // Deep obsidian/midnight luminous display panel
      '<rect x="261" y="117" width="438" height="262" rx="8" fill="url(#' + idPrefix + '-screen-grad)" stroke="rgba(255,255,255,0.08)" stroke-width="0.6" />' +
      '<rect x="261" y="117" width="438" height="262" rx="8" fill="url(#' + idPrefix + '-screen-bloom)" />' +
      // Subtle diagonal glass screen reflection
      '<polygon points="261,117 440,117 315,379 261,379" fill="rgba(255,255,255,0.022)" />' +
      // Subtle camera notch & lens
      '<rect x="458" y="114" width="44" height="9" rx="4" fill="' + surface.laptopBezel + '" />' +
      '<circle cx="480" cy="118.5" r="1.8" fill="rgba(148,184,255,0.45)" />' +
      previewScreenContent +
      // Precision hinge seam
      '<rect x="296" y="392" width="368" height="9" rx="3" fill="' + surface.laptopBezel + '" />' +
      '<line x1="306" y1="396.5" x2="654" y2="396.5" stroke="rgba(255,255,255,0.14)" stroke-width="0.8" />' +
      // Machined aluminum lower deck
      '<rect class="desk-trace" pathLength="100" x="228" y="400" width="504" height="148" rx="16" fill="url(#' + idPrefix + '-alu-grad)" stroke="' + surface.aluEdge + '" stroke-width="1.2" />' +
      '<line x1="248" y1="402" x2="712" y2="402" stroke="rgba(255,255,255,' + (surface.isDark ? '0.24' : '0.78') + ')" stroke-width="1" stroke-linecap="round" />' +
      // Recessed anodized keyboard well & individual keycaps
      '<rect x="278" y="416" width="404" height="72" rx="6" fill="' + surface.keyWell + '" stroke="rgba(0,0,0,0.3)" stroke-width="0.8" />' +
      renderKeyboardGrid(surface) +
      // Force Touch glass trackpad + front thumb notch
      '<rect x="412" y="497" width="136" height="40" rx="6" fill="' + surface.trackpad + '" stroke="' + surface.trackpadStroke + '" stroke-width="0.9" />' +
      '<rect x="448" y="542" width="64" height="3.5" rx="1.75" fill="rgba(0,0,0,0.28)" />' +
      '</g>' +

      // Volumetric overhead lamp cone + housing
      lamp.cone +
      lamp.lampBar +
      '</svg>'
    );
  }

  // ---------------------------------------------------------------------------
  // Timer Swappable Face Renderers (uniform render + update contract)
  // ---------------------------------------------------------------------------

  function renderDigitalFace(container) {
    var circumference = 2 * Math.PI * 108;
    container.innerHTML =
      '<div class="timer-face timer-face-digital" data-face="digital">' +
      '<svg class="timer-svg" viewBox="0 0 260 260" aria-hidden="true">' +
      '<circle class="timer-track-stroke" cx="130" cy="130" r="108" />' +
      '<circle class="timer-progress-stroke" data-el="arc" cx="130" cy="130" r="108" stroke-dasharray="' + circumference.toFixed(2) + '" stroke-dashoffset="' + circumference.toFixed(2) + '" />' +
      '</svg>' +
      '<div class="timer-center-overlay">' +
      '<span class="timer-readout tabular" data-el="time">25:00</span>' +
      '<span class="timer-sub-label" data-el="label">Ready</span>' +
      '</div>' +
      '</div>';
  }

  function renderAnalogFace(container) {
    var ticks = '';
    for (var i = 0; i < 60; i++) {
      var major = i % 5 === 0;
      var angle = i * 6;
      ticks +=
        '<line x1="130" y1="' + (major ? 22 : 25) + '" x2="130" y2="' + (major ? 34 : 31) + '" class="' + (major ? 'analog-tick-major' : 'analog-tick-minor') + '" transform="rotate(' + angle + ' 130 130)" />';
    }
    var circumference = 2 * Math.PI * 114;
    container.innerHTML =
      '<div class="timer-face timer-face-analog" data-face="analog">' +
      '<svg class="timer-svg" viewBox="0 0 260 260" aria-hidden="true">' +
      '<circle class="analog-bezel" cx="130" cy="130" r="118" />' +
      '<circle class="timer-track-stroke" cx="130" cy="130" r="114" stroke-width="2" />' +
      '<circle class="timer-progress-stroke" data-el="arc" cx="130" cy="130" r="114" stroke-width="2.5" stroke-dasharray="' + circumference.toFixed(2) + '" stroke-dashoffset="' + circumference.toFixed(2) + '" />' +
      ticks +
      '<rect class="analog-readout-pill" x="88" y="164" width="84" height="28" rx="14" />' +
      '<text x="130" y="182.5" text-anchor="middle" class="analog-readout-text tabular" data-el="time">25:00</text>' +
      '<g data-el="hand" transform="rotate(0 130 130)">' +
      '<line x1="130" y1="146" x2="130" y2="38" class="analog-hand" />' +
      '<circle cx="130" cy="130" r="4.5" class="analog-pin" />' +
      '</g>' +
      '</svg>' +
      '<span class="timer-face-caption" data-el="label">Ready</span>' +
      '</div>';
  }

  var iceSeq = 0;

  function renderIceCubeFace(container) {
    // Unmistakable Isometric Translucent Ice Cube resting on a minimalist glass coaster
    var uid = 'ice-' + (++iceSeq);
    container.innerHTML =
      '<div class="timer-face timer-face-glacier timer-face-ice" data-face="glacier">' +
      '<svg class="timer-svg" viewBox="0 0 260 260" aria-hidden="true">' +
      '<defs>' +
      '<clipPath id="' + uid + '-coaster-clip">' +
      '<ellipse cx="130" cy="166" rx="70" ry="18" />' +
      '</clipPath>' +
      '<linearGradient id="' + uid + '-coaster-rim" x1="0%" y1="0%" x2="100%" y2="0%">' +
      '<stop offset="0%" stop-color="currentColor" stop-opacity="0.22" />' +
      '<stop offset="50%" stop-color="currentColor" stop-opacity="0.08" />' +
      '<stop offset="100%" stop-color="currentColor" stop-opacity="0.24" />' +
      '</linearGradient>' +
      '<radialGradient id="' + uid + '-puddle-grad" cx="50%" cy="46%" r="54%">' +
      '<stop offset="0%" stop-color="rgba(165,220,255,0.46)" />' +
      '<stop offset="70%" stop-color="rgba(128,196,245,0.26)" />' +
      '<stop offset="100%" stop-color="rgba(128,196,245,0.08)" />' +
      '</radialGradient>' +
      '<linearGradient id="' + uid + '-face-top" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="rgba(244,251,255,0.78)" />' +
      '<stop offset="100%" stop-color="rgba(176,222,252,0.42)" />' +
      '</linearGradient>' +
      '<linearGradient id="' + uid + '-face-left" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="rgba(196,232,255,0.52)" />' +
      '<stop offset="100%" stop-color="rgba(116,178,224,0.28)" />' +
      '</linearGradient>' +
      '<linearGradient id="' + uid + '-face-right" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" stop-color="rgba(148,204,244,0.40)" />' +
      '<stop offset="100%" stop-color="rgba(86,144,196,0.22)" />' +
      '</linearGradient>' +
      '<filter id="' + uid + '-soft" x="-25%" y="-25%" width="150%" height="150%">' +
      '<feGaussianBlur stdDeviation="2.4" />' +
      '</filter>' +
      '</defs>' +

      // Minimalist Glass Coaster ambient shadow + rim + top plane
      '<ellipse cx="130" cy="178" rx="76" ry="20" fill="currentColor" fill-opacity="0.09" filter="url(#' + uid + '-soft)" />' +
      '<path d="M56 166 L56 173 A74 20 0 0 0 204 173 L204 166 Z" fill="url(#' + uid + '-coaster-rim)" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.22" />' +
      '<ellipse class="ice-coaster-top" cx="130" cy="166" rx="74" ry="20" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.15" stroke-opacity="0.28" />' +
      '<path d="M74 159 A68 18 0 0 1 182 158" fill="none" stroke="rgba(255,255,255,0.48)" stroke-width="1.1" stroke-linecap="round" />' +

      // Expanding calm translucent meltwater puddle clipped to coaster surface
      '<g clip-path="url(#' + uid + '-coaster-clip)">' +
      '<ellipse data-el="puddle" cx="130" cy="167" rx="0" ry="0" fill="url(#' + uid + '-puddle-grad)" />' +
      '<ellipse data-el="puddle-rim" cx="130" cy="167" rx="0" ry="0" fill="none" stroke="rgba(224,244,255,0.65)" stroke-width="1" opacity="0" />' +
      '</g>' +

      // Subtle grounded contact shadow beneath the ice cube
      '<ellipse data-el="cube-shadow" cx="130" cy="166" rx="44" ry="11.5" fill="currentColor" fill-opacity="0.14" filter="url(#' + uid + '-soft)" />' +

      // Rounded-corner Isometric Translucent Ice Cube anchored at base center (130, 165)
      '<g data-el="cube" transform="translate(130 165) scale(1 1)">' +
      // Left isometric face (local coords relative to cube base center 0,0)
      '<path class="ice-edge" d="M-2 0 L-44 -20 C-48 -22 -50 -26 -50 -31 L-50 -81 C-50 -86 -47 -90 -42 -92 L-1 -110 L0 -46 Z" fill="url(#' + uid + '-face-left)" stroke="rgba(232,247,255,0.62)" stroke-width="1" stroke-linejoin="round" />' +
      // Right isometric face
      '<path class="ice-edge" d="M2 0 L44 -20 C48 -22 50 -26 50 -31 L50 -81 C50 -86 47 -90 42 -92 L1 -110 L0 -46 Z" fill="url(#' + uid + '-face-right)" stroke="rgba(204,235,255,0.5)" stroke-width="1" stroke-linejoin="round" />' +
      // Top diamond face (bright frost specular plane)
      '<path class="ice-top-edge" d="M0 -64 C-3 -64 -6 -65 -9 -66 L-43 -83 C-48 -85.5 -48 -90.5 -43 -93 L-8 -110 C-3 -112.5 3 -112.5 8 -110 L43 -93 C48 -90.5 48 -85.5 43 -83 L9 -66 C6 -65 3 -64 0 -64 Z" fill="url(#' + uid + '-face-top)" stroke="rgba(255,255,255,0.78)" stroke-width="1.15" stroke-linejoin="round" />' +
      // Front central rounded ridge bevel highlight
      '<path class="ice-ridge" d="M0 -63 L0 -2" fill="none" stroke="rgba(255,255,255,0.62)" stroke-width="1.25" stroke-linecap="round" />' +
      // Subtle internal frost highlights & trapped bubbles
      '<path d="M-31 -85 L-7 -97 C-2 -99 3 -99 8 -96 L24 -88" fill="none" stroke="rgba(255,255,255,0.72)" stroke-width="1.8" stroke-linecap="round" opacity="0.72" />' +
      '<path d="M-36 -66 L-12 -32" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="1.3" stroke-linecap="round" />' +
      '<path d="M-24 -70 L-8 -47" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="1" stroke-linecap="round" />' +
      '<path d="M16 -56 L36 -74" fill="none" stroke="rgba(220,242,255,0.3)" stroke-width="1.1" stroke-linecap="round" />' +
      '<circle cx="-22" cy="-42" r="2.2" fill="rgba(255,255,255,0.42)" />' +
      '<circle cx="-14" cy="-26" r="1.4" fill="rgba(255,255,255,0.35)" />' +
      '<circle cx="22" cy="-38" r="1.9" fill="rgba(235,248,255,0.34)" />' +
      '</g>' +

      // Falling translucent meltwater droplet (visible only while running)
      '<g class="ice-drip-wrap" data-el="drip">' +
      '<path d="M148 134 C150.4 137.8 151.6 140.2 151.6 141.8 A3.6 3.6 0 0 1 144.4 141.8 C144.4 140.2 145.6 137.8 148 134 Z" fill="rgba(186,230,255,0.76)" stroke="rgba(255,255,255,0.75)" stroke-width="0.6" />' +
      '</g>' +
      '</svg>' +
      '<div class="glacier-footer">' +
      '<span class="timer-readout timer-readout-sm tabular" data-el="time">25:00</span>' +
      '<span class="timer-sub-label" data-el="label">Ready</span>' +
      '</div>' +
      '</div>';
  }

  function renderRingFace(container) {
    var circumference = 2 * Math.PI * 98;
    container.innerHTML =
      '<div class="timer-face timer-face-ring" data-face="ring">' +
      '<svg class="timer-svg" viewBox="0 0 260 260" aria-hidden="true">' +
      '<circle class="liquid-ring-outer" cx="130" cy="130" r="118" />' +
      '<circle class="liquid-ring-mid" cx="130" cy="130" r="108" />' +
      '<circle class="timer-track-stroke" cx="130" cy="130" r="98" />' +
      '<circle class="timer-progress-stroke" data-el="arc" cx="130" cy="130" r="98" stroke-dasharray="' + circumference.toFixed(2) + '" stroke-dashoffset="' + circumference.toFixed(2) + '" />' +
      '</svg>' +
      '<div class="timer-center-overlay">' +
      '<span class="timer-readout tabular" data-el="time">25:00</span>' +
      '<span class="timer-sub-label" data-el="label">Ready</span>' +
      '</div>' +
      '</div>';
  }

  function renderTimerFace(container, faceId) {
    if (!container) return;
    var normalized = faceId === 'analog' || faceId === 'glacier' || faceId === 'ring' ? faceId : 'digital';
    if (normalized === 'analog') renderAnalogFace(container);
    else if (normalized === 'glacier') renderIceCubeFace(container);
    else if (normalized === 'ring') renderRingFace(container);
    else renderDigitalFace(container);
    container.setAttribute('data-rendered-face', normalized);
  }

  function updateTimerFace(container, faceId, info) {
    if (!container || !info) return;
    var normalized = faceId === 'analog' || faceId === 'glacier' || faceId === 'ring' ? faceId : 'digital';
    if (container.getAttribute('data-rendered-face') !== normalized) {
      renderTimerFace(container, normalized);
    }

    var faceEl = container.querySelector('.timer-face');
    if (faceEl) {
      faceEl.classList.toggle('is-running', Boolean(info.isRunning));
      faceEl.classList.toggle('is-complete', Boolean(info.isComplete));
    }

    var progress = clamp(Number(info.progress) || 0, 0, 1);
    var timeEl = container.querySelector('[data-el="time"]');
    if (timeEl) timeEl.textContent = info.formatted || '00:00';
    var labelEl = container.querySelector('[data-el="label"]');
    if (labelEl) labelEl.textContent = info.label || (info.isRunning ? 'Focusing' : 'Ready');

    if (normalized === 'digital') {
      var arcD = container.querySelector('[data-el="arc"]');
      if (arcD) {
        var cD = 2 * Math.PI * 108;
        arcD.style.strokeDashoffset = String(cD * (1 - progress));
      }
    } else if (normalized === 'ring') {
      var arcR = container.querySelector('[data-el="arc"]');
      if (arcR) {
        var cR = 2 * Math.PI * 98;
        arcR.style.strokeDashoffset = String(cR * (1 - progress));
      }
    } else if (normalized === 'analog') {
      var arcA = container.querySelector('[data-el="arc"]');
      if (arcA) {
        var cA = 2 * Math.PI * 114;
        arcA.style.strokeDashoffset = String(cA * (1 - progress));
      }
      var hand = container.querySelector('[data-el="hand"]');
      if (hand) {
        hand.setAttribute('transform', 'rotate(' + (progress * 360).toFixed(2) + ' 130 130)');
      }
    } else if (normalized === 'glacier') {
      var cube = container.querySelector('[data-el="cube"]');
      var cubeShadow = container.querySelector('[data-el="cube-shadow"]');
      var puddle = container.querySelector('[data-el="puddle"]');
      var puddleRim = container.querySelector('[data-el="puddle-rim"]');
      var drip = container.querySelector('[data-el="drip"]');

      // Ice cube shrinks & flattens softly onto the coaster (real melting proportions)
      var scaleX = Math.max(0.14, 1 - progress * 0.72);
      var scaleY = Math.max(0.08, 1 - progress * 0.88);
      if (cube) {
        cube.setAttribute('transform', 'translate(130 166) scale(' + scaleX.toFixed(3) + ' ' + scaleY.toFixed(3) + ')');
        cube.style.opacity = String(progress > 0.88 ? Math.max(0.12, (1 - progress) * 7.5) : 1);
      }
      if (cubeShadow) {
        cubeShadow.setAttribute('rx', (44 * scaleX).toFixed(2));
        cubeShadow.setAttribute('ry', (11.5 * scaleX).toFixed(2));
        cubeShadow.style.opacity = String(Math.max(0.04, (1 - progress) * 0.16));
      }

      // Calm meltwater puddle expands smoothly across the glass coaster
      var puddleRx = progress > 0.01 ? 16 + progress * 51 : 0;
      var puddleRy = progress > 0.01 ? 4.5 + progress * 12.5 : 0;
      if (puddle) {
        puddle.setAttribute('rx', puddleRx.toFixed(2));
        puddle.setAttribute('ry', puddleRy.toFixed(2));
      }
      if (puddleRim) {
        puddleRim.setAttribute('rx', puddleRx.toFixed(2));
        puddleRim.setAttribute('ry', puddleRy.toFixed(2));
        puddleRim.style.opacity = progress > 0.03 ? '0.68' : '0';
      }

      // Droplet falls periodically strictly while running and ice remains
      if (drip) {
        drip.style.opacity = info.isRunning && progress < 0.96 ? '1' : '0';
      }
    }
  }

  global.StudySprintSVGs = Object.freeze({
    DESK_SURFACES: DESK_SURFACES,
    BOOK_PALETTES: BOOK_PALETTES,
    TIMER_FACES: TIMER_FACES,
    registerDeskProp: registerDeskProp,
    renderStudyDeskSVG: renderStudyDeskSVG,
    renderTimerFace: renderTimerFace,
    updateTimerFace: updateTimerFace
  });
})(typeof window !== 'undefined' ? window : globalThis);
