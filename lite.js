// SylvaLoom Lite v1.0.0 — Free browser edition UI (client-side only, zero external dependencies)
// Copyright (c) 2026 Zhang Jun Wen
(function () {
  'use strict';
  const E = window.SylvaLoomEngine;
  const PRO_URL = 'https://wuyoung.gumroad.com/';
  const FREE_ARCH = [0, 1, 7, 10];          // Oak Tree, Pine Conifer, Berry Bush, Mossy Boulder
  const FREE_PAL = [0, 1, 2, 3];            // Spring Meadow, Summer Lush, Autumn Amber, Winter Frost
  const FREE_PRESETS = [
    { name: 'Spring Meadow Oak',    idx: 0 },
    { name: 'Summer Pine Grove',    idx: 1 },
    { name: 'Berry Bush Bramble',   idx: 7 },
    { name: 'Mossy Forest Boulder', idx: 10 }
  ].map((x) => ({ name: x.name, p: E.PRESETS[x.idx] }));
  const LOCK_TEXT = {
    details: 'Prop detail controls (foliage density, trunk / stem, detail extras, wind intensity) are part of the SylvaLoom Full Version.',
    hd: '48×48 and 64×64 HD cell sizes are part of the SylvaLoom Full Version.',
    shadow: 'The separate ground shadow layer preview and PNG export are part of the SylvaLoom Full Version.',
    anim: 'The 4-frame wind-sway & shimmer animation player is part of the SylvaLoom Full Version.',
    strip: 'The 4-frame animated wind-sway strip PNG export is part of the SylvaLoom Full Version.',
    atlas: 'Biome prop atlas sheet PNG export (4 / 9 / 16) is part of the SylvaLoom Full Version.',
    preset: 'Deterministic .sylvaloom.json preset export is part of the SylvaLoom Full Version.',
    unity: 'The Unity 2022.3 LTS+ / Unity 6 Editor plugin with 1-Click Prop Prefab is part of the SylvaLoom Full Version.',
    arch: 'This archetype is part of the SylvaLoom Full Version (16 archetypes).',
    palette: 'This biome palette is part of the SylvaLoom Full Version (14 palettes).'
  };

  const $ = (id) => document.getElementById(id);
  const state = { params: null, name: '', zoom: 6, bg: 'meadow', frame: null };

  function liteParams(src) {
    const p = E.normalizeParams(Object.assign({}, src, { size: 32 }));
    if (FREE_ARCH.indexOf(p.archetype) < 0) p.archetype = FREE_ARCH[0];
    if (FREE_PAL.indexOf(p.palette) < 0) p.palette = FREE_PAL[0];
    return p;
  }
  state.params = liteParams(FREE_PRESETS[0].p);
  state.name = FREE_PRESETS[0].name;

  function hex(n) { return '#' + (n >>> 0).toString(16).padStart(6, '0'); }
  function setStatus(m) { $('status').textContent = m; }

  function frameCanvas(fr) {
    const oc = document.createElement('canvas');
    oc.width = 32; oc.height = 32;
    const octx = oc.getContext('2d');
    const id = octx.createImageData(32, 32);
    id.data.set(fr);
    octx.putImageData(id, 0, 0);
    return oc;
  }

  function regenerate() {
    state.params = liteParams(state.params);
    state.frame = E.generateStrip(state.params).frames[0];
    render();
    syncUi();
  }

  function render() {
    const c = $('preview');
    const z = state.zoom;
    c.width = 32 * z; c.height = 32 * z;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    if (state.bg === 'light') { ctx.fillStyle = '#e9e6df'; ctx.fillRect(0, 0, c.width, c.height); }
    else if (state.bg === 'checker') {
      const s = 12;
      for (let y = 0; y < c.height; y += s) for (let x = 0; x < c.width; x += s) {
        ctx.fillStyle = (((x / s + y / s) | 0) & 1) ? '#2c2f39' : '#3a3d48';
        ctx.fillRect(x, y, s, s);
      }
    } else {
      ctx.fillStyle = '#2f5a2a'; ctx.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#3d7234' : '#274d23';
        ctx.fillRect(((i * 73 + 17) * 29) % c.width, ((i * 41 + 31) * 53) % c.height, 2, 3);
      }
    }
    ctx.drawImage(frameCanvas(state.frame), 0, 0, c.width, c.height);
    $('previewWrap').className = 'canvasWrap bg-' + state.bg;
  }

  function syncUi() {
    const p = state.params;
    document.querySelectorAll('#archGrid [data-arch]').forEach((b) => b.classList.toggle('active', Number(b.dataset.arch) === p.archetype && !b.classList.contains('locked')));
    document.querySelectorAll('#presetButtons [data-preset]').forEach((b) => b.classList.toggle('active', b.dataset.preset === state.name));
    document.querySelectorAll('#paletteButtons [data-pal]').forEach((b) => b.classList.toggle('active', Number(b.dataset.pal) === p.palette && !b.classList.contains('locked')));
    document.querySelectorAll('#outlineSeg [data-outline]').forEach((b) => b.classList.toggle('active', Number(b.dataset.outline) === p.outline));
    $('seedInput').value = String(p.seed);
    $('frameInfo').textContent = 'Static rest frame (sway0_rest) · 32×32 · ' + E.ARCHETYPES[p.archetype];
    const kv = $('shipKv');
    kv.textContent = '';
    [['Name', state.name], ['Archetype', E.ARCHETYPES[p.archetype]], ['Palette', E.PALETTES[p.palette].name], ['Outline', E.OUTLINE_MODES[p.outline]], ['Seed', String(p.seed)]].forEach((pair) => {
      const a = document.createElement('span'); a.textContent = pair[0];
      const b = document.createElement('span'); b.textContent = pair[1];
      kv.appendChild(a); kv.appendChild(b);
    });
  }

  function miniCanvas(params, scale) {
    const fr = E.generateStrip(liteParams(params)).frames[0];
    const c = document.createElement('canvas');
    c.width = 32 * scale; c.height = 32 * scale;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(frameCanvas(fr), 0, 0, c.width, c.height);
    return c;
  }

  function buildLists() {
    const ag = $('archGrid');
    E.ARCHETYPES.forEach((name, i) => {
      const b = document.createElement('button');
      const free = FREE_ARCH.indexOf(i) >= 0;
      b.dataset.arch = String(i);
      b.title = free ? name : name + ' (Full Version)';
      b.appendChild(miniCanvas(Object.assign({}, state.params, { archetype: i, palette: state.params.palette }), 2));
      const s = document.createElement('span'); s.textContent = name; b.appendChild(s);
      if (free) {
        b.addEventListener('click', () => { state.params.archetype = i; state.name = name; regenerate(); });
      } else {
        b.className = 'locked'; b.dataset.lock = 'arch';
        const l = document.createElement('span'); l.className = 'lk'; l.textContent = '🔒'; b.appendChild(l);
      }
      ag.appendChild(b);
    });
    const pb = $('presetButtons');
    FREE_PRESETS.forEach((pr) => {
      const b = document.createElement('button');
      b.textContent = pr.name;
      b.dataset.preset = pr.name;
      b.addEventListener('click', () => {
        state.params = liteParams(Object.assign({}, pr.p, { outline: state.params.outline }));
        state.name = pr.name;
        regenerate();
      });
      pb.appendChild(b);
    });
    const more = document.createElement('button');
    more.className = 'locked'; more.dataset.lock = 'preset';
    more.innerHTML = '<span>+20 more presets</span> <span class="lock">🔒 PRO</span>';
    pb.appendChild(more);
    const pl = $('paletteButtons');
    E.PALETTES.forEach((pal, i) => {
      const b = document.createElement('button');
      b.dataset.pal = String(i);
      const sw = document.createElement('span');
      sw.className = 'sw';
      sw.style.background = hex(pal.lm);
      b.appendChild(sw);
      const t = document.createElement('span');
      t.textContent = pal.name;
      b.appendChild(t);
      if (FREE_PAL.indexOf(i) >= 0) {
        b.addEventListener('click', () => { state.params.palette = i; regenerate(); });
      } else {
        b.className = 'locked'; b.dataset.lock = 'palette';
        const l = document.createElement('span'); l.className = 'lock'; l.textContent = '🔒'; b.appendChild(l);
      }
      pl.appendChild(b);
    });
  }

  function openModal(key) {
    $('modalText').textContent = LOCK_TEXT[key] || 'This feature is part of the SylvaLoom Full Version.';
    $('modal').hidden = false;
  }
  function closeModal() { $('modal').hidden = true; }

  function wire() {
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lock]');
      if (b && b.classList.contains('locked')) { e.preventDefault(); openModal(b.dataset.lock); }
    });
    $('modalClose').addEventListener('click', closeModal);
    $('modal').addEventListener('click', (e) => { if (e.target === $('modal')) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
    document.querySelectorAll('#outlineSeg [data-outline]').forEach((b) => b.addEventListener('click', () => { state.params.outline = Number(b.dataset.outline); regenerate(); }));
    document.querySelectorAll('#zoomSeg [data-zoom]').forEach((b) => b.addEventListener('click', () => {
      state.zoom = Number(b.dataset.zoom);
      document.querySelectorAll('#zoomSeg [data-zoom]').forEach((x) => x.classList.toggle('active', x === b));
      render();
    }));
    document.querySelectorAll('#bgSeg [data-bg]').forEach((b) => b.addEventListener('click', () => {
      state.bg = b.dataset.bg;
      document.querySelectorAll('#bgSeg [data-bg]').forEach((x) => x.classList.toggle('active', x === b));
      render();
    }));
    $('seedInput').addEventListener('change', (e) => {
      const v = parseInt(e.target.value, 10);
      state.params.seed = isNaN(v) ? 104729 : (v & 0x7fffffff);
      regenerate();
    });
    $('btnRandom').addEventListener('click', () => {
      state.params.seed = (Math.floor(Math.random() * 2147483646) + 1) | 0;
      regenerate();
      setStatus('New seed ' + state.params.seed);
    });
    $('btnExportPng').addEventListener('click', () => {
      frameCanvas(state.frame).toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement('a');
        const url = URL.createObjectURL(blob);
        a.href = url;
        a.download = ('SylvaLoom_' + E.ARCHETYPES[state.params.archetype] + '_' + state.params.seed + '_32.png').replace(/[^A-Za-z0-9_.]+/g, '_');
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setStatus('Exported ' + a.download);
      }, 'image/png');
    });
  }

  buildLists();
  wire();
  regenerate();
  window.__sylvaLoomLite = { state, PRO_URL, FREE_ARCH, FREE_PAL };
})();
