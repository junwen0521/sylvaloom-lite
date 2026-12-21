// SylvaLoom v1.0.0 — Deterministic 2D Pixel Art Foliage, Tree & Natural Environment Prop Engine
// Copyright (c) 2026 Zhang Jun Wen
// 100% deterministic 32-bit integer math — bit-identical with SylvaLoomGenerator.cs
(function (root) {
  'use strict';

  const VERSION = '1.0.0';

  const ARCHETYPES = [
    'Oak Tree', 'Pine Conifer', 'Weeping Willow', 'Palm Tree', 'Cherry Blossom',
    'Dead Gnarled Tree', 'Giant Mushroom', 'Berry Bush', 'Fern Cluster', 'Tall Grass Tuft',
    'Mossy Boulder', 'Crystal Cluster', 'Tree Stump', 'Fallen Log', 'Desert Cactus', 'Alien Flora'
  ];
  const OUTLINE_MODES = ['Black', 'Darkened Tint', 'None'];
  const FRAME_NAMES = ['sway0_rest', 'sway1_right', 'sway2_rest', 'sway3_left'];
  const VALID_SIZES = [32, 48, 64];
  const ATLAS_COUNTS = [4, 9, 16];

  // Palette keys: o outline, bd/bm/bl bark dark/mid/light, ld/lm/ll/lh foliage dark/mid/light/highlight,
  // ac/ah accent (berry/flower) & highlight, cd/cm/cl crystal dark/mid/light, rd/rm/rl rock dark/mid/light,
  // mo moss, sn snow/frost, gl glow/spore
  const PALETTES = [
    { name: 'Spring Meadow',    o: 0x1d2a1a, bd: 0x5a3a22, bm: 0x7d5230, bl: 0xa3714a, ld: 0x2f7a34, lm: 0x4faa3f, ll: 0x7fd356, lh: 0xb6ef7a, ac: 0xf27fa8, ah: 0xffd1e0, cd: 0x3f8fbf, cm: 0x6fc3ea, cl: 0xc8f1ff, rd: 0x5c5f66, rm: 0x84888f, rl: 0xb0b4ba, mo: 0x6fae3a, sn: 0xf4f8ff, gl: 0xfff2a8 },
    { name: 'Summer Lush',      o: 0x142414, bd: 0x4a2f1c, bm: 0x6b4426, bl: 0x8f6238, ld: 0x1f5e24, lm: 0x2f8a2e, ll: 0x55b83c, lh: 0x8fdd55, ac: 0xd8323c, ah: 0xff7a6e, cd: 0x2d7fa8, cm: 0x55b6d8, cl: 0xb8ecff, rd: 0x4e5157, rm: 0x767a80, rl: 0xa3a7ad, mo: 0x4f9a30, sn: 0xf0f6ff, gl: 0xfff08a },
    { name: 'Autumn Amber',     o: 0x2a1810, bd: 0x4a2e1c, bm: 0x6a4228, bl: 0x8e6039, ld: 0x8a3414, lm: 0xc25a1c, ll: 0xe88a2a, lh: 0xf6c24e, ac: 0xb8281e, ah: 0xf06a3a, cd: 0x8a5a2a, cm: 0xc08a44, cl: 0xf0cf8a, rd: 0x55504a, rm: 0x7d766c, rl: 0xa89f92, mo: 0x8a7a2a, sn: 0xf6efe0, gl: 0xffe08a },
    { name: 'Winter Frost',     o: 0x1a2230, bd: 0x3e3a3a, bm: 0x5c5654, bl: 0x847c76, ld: 0x2c4a52, lm: 0x446a70, ll: 0x6f9494, lh: 0xa8c8c0, ac: 0xc8323c, ah: 0xf07a7a, cd: 0x4a7fa8, cm: 0x86b8dc, cl: 0xdcf2ff, rd: 0x4a5260, rm: 0x707a8a, rl: 0x9aa6b6, mo: 0x5a7a6a, sn: 0xf2f8ff, gl: 0xdff6ff },
    { name: 'Sakura Pink',      o: 0x2e1a26, bd: 0x4e3228, bm: 0x6e4a38, bl: 0x946a50, ld: 0xb04a78, lm: 0xdc78a2, ll: 0xf4a6c4, lh: 0xffd6e6, ac: 0xfff0f6, ah: 0xffffff, cd: 0xb05888, cm: 0xe08ab0, cl: 0xffd8ea, rd: 0x5a5258, rm: 0x847a80, rl: 0xb0a6ac, mo: 0x7aa85a, sn: 0xfff4f8, gl: 0xfff0fa },
    { name: 'Haunted Swamp',    o: 0x101410, bd: 0x2e2820, bm: 0x443c30, bl: 0x605444, ld: 0x243a22, lm: 0x38552c, ll: 0x547438, lh: 0x7a9a4c, ac: 0x8a4aa8, ah: 0xc08ae0, cd: 0x4a7a5a, cm: 0x76b07a, cl: 0xb8f0b0, rd: 0x3a3e38, rm: 0x565c52, rl: 0x7a8274, mo: 0x5a7a30, sn: 0xb8c8b0, gl: 0xa8ff7a },
    { name: 'Volcanic Ash',     o: 0x140c0c, bd: 0x2a2222, bm: 0x3e3230, bl: 0x584844, ld: 0x3a2a2a, lm: 0x56403a, ll: 0x7a5a4c, lh: 0xa07860, ac: 0xe04a18, ah: 0xffb03a, cd: 0x8a1e14, cm: 0xd8401e, cl: 0xffa04a, rd: 0x2e2a2c, rm: 0x484244, rl: 0x6a6264, mo: 0x6a5a3a, sn: 0xc8c0bc, gl: 0xff7a2a },
    { name: 'Tropical Jungle',  o: 0x0e2218, bd: 0x4e3420, bm: 0x70502e, bl: 0x98703f, ld: 0x0f5a34, lm: 0x1c8a44, ll: 0x3cba52, lh: 0x86e86a, ac: 0xf2c02a, ah: 0xfff08a, cd: 0x1a8a7a, cm: 0x3cc0a8, cl: 0xa8f8e0, rd: 0x46524a, rm: 0x6a7a6e, rl: 0x96a89a, mo: 0x3aa040, sn: 0xf0fff8, gl: 0xfff27a },
    { name: 'Desert Oasis',     o: 0x2a2014, bd: 0x6a4a2a, bm: 0x8e6a3c, bl: 0xb8905a, ld: 0x4a6a2a, lm: 0x6a8e38, ll: 0x94b450, lh: 0xc4dc78, ac: 0xe05a6a, ah: 0xffa0a0, cd: 0x3a8aa0, cm: 0x62bcd0, cl: 0xc0f0f8, rd: 0x7a6448, rm: 0xa88c64, rl: 0xd0b488, mo: 0x7a9a40, sn: 0xfff6e0, gl: 0xfff0a0 },
    { name: 'Crystal Cavern',   o: 0x120e22, bd: 0x36304a, bm: 0x4e4668, bl: 0x6e648c, ld: 0x2a3a6a, lm: 0x3e5694, ll: 0x5a7cc0, lh: 0x8aa8e8, ac: 0xe06ad0, ah: 0xffb0f0, cd: 0x4a3aa8, cm: 0x7a64e0, cl: 0xc8b8ff, rd: 0x34304a, rm: 0x504a6a, rl: 0x746c92, mo: 0x4a6a8a, sn: 0xe8e4ff, gl: 0xa0f0ff },
    { name: 'Bioluminescent',   o: 0x060e18, bd: 0x1e2a3a, bm: 0x2e4054, bl: 0x46607a, ld: 0x0e3a4a, lm: 0x146070, ll: 0x1e9090, lh: 0x3ad0b8, ac: 0xff5ad0, ah: 0xffb0ec, cd: 0x1a6aa8, cm: 0x30b0e0, cl: 0xa0f8ff, rd: 0x1e2a38, rm: 0x30445a, rl: 0x4a647e, mo: 0x1a8a7a, sn: 0xd0ffff, gl: 0x7affe0 },
    { name: 'Pixel GameBoy',    o: 0x0f380f, bd: 0x0f380f, bm: 0x306230, bl: 0x306230, ld: 0x0f380f, lm: 0x306230, ll: 0x8bac0f, lh: 0x9bbc0f, ac: 0x9bbc0f, ah: 0x9bbc0f, cd: 0x306230, cm: 0x8bac0f, cl: 0x9bbc0f, rd: 0x0f380f, rm: 0x306230, rl: 0x8bac0f, mo: 0x8bac0f, sn: 0x9bbc0f, gl: 0x9bbc0f },
    { name: 'Pastel Cozy',      o: 0x4a3a4a, bd: 0x8a6450, bm: 0xa8806a, bl: 0xc8a48c, ld: 0x7ab08a, lm: 0x9ccca0, ll: 0xbee2b4, lh: 0xe0f4d0, ac: 0xf0a0b8, ah: 0xffd8e4, cd: 0x9a9ad8, cm: 0xbcbcf0, cl: 0xe4e4ff, rd: 0x9a9098, rm: 0xbab0b6, rl: 0xdcd4d8, mo: 0xa8d090, sn: 0xfffaff, gl: 0xfff8c8 },
    { name: 'Twilight Violet',  o: 0x18102a, bd: 0x3a2a44, bm: 0x54405e, bl: 0x745c7e, ld: 0x3a2a6a, lm: 0x5640a0, ll: 0x7a62cc, lh: 0xa890f0, ac: 0xf08ad0, ah: 0xffc8f0, cd: 0x5a3ab0, cm: 0x8a64e0, cl: 0xd0b8ff, rd: 0x3a3450, rm: 0x564e72, rl: 0x7a709a, mo: 0x5a6a9a, sn: 0xf0e8ff, gl: 0xc0a0ff }
  ];

  // 24 curated presets
  const PRESETS = [
    { name: 'Spring Meadow Oak',        archetype: 0,  palette: 0,  density: 3, trunk: 2, extras: 2, wind: 2, outline: 0, size: 48, shadow: 1, seed: 104729 },
    { name: 'Summer Pine Grove',        archetype: 1,  palette: 1,  density: 3, trunk: 2, extras: 1, wind: 2, outline: 0, size: 48, shadow: 1, seed: 202613 },
    { name: 'Riverside Willow',         archetype: 2,  palette: 1,  density: 3, trunk: 2, extras: 1, wind: 3, outline: 0, size: 64, shadow: 1, seed: 318811 },
    { name: 'Tropical Oasis Palm',      archetype: 3,  palette: 7,  density: 3, trunk: 2, extras: 2, wind: 3, outline: 0, size: 48, shadow: 1, seed: 415337 },
    { name: 'Sakura Blossom Tree',      archetype: 4,  palette: 4,  density: 3, trunk: 2, extras: 3, wind: 2, outline: 0, size: 64, shadow: 1, seed: 529861 },
    { name: 'Haunted Gnarled Tree',     archetype: 5,  palette: 5,  density: 2, trunk: 3, extras: 2, wind: 2, outline: 0, size: 48, shadow: 1, seed: 611953 },
    { name: 'Autumn Giant Mushroom',    archetype: 6,  palette: 2,  density: 3, trunk: 2, extras: 2, wind: 1, outline: 0, size: 48, shadow: 1, seed: 733121 },
    { name: 'Berry Bush Bramble',       archetype: 7,  palette: 1,  density: 3, trunk: 2, extras: 3, wind: 2, outline: 0, size: 32, shadow: 1, seed: 842749 },
    { name: 'Forest Fern Cluster',      archetype: 8,  palette: 7,  density: 3, trunk: 2, extras: 1, wind: 3, outline: 0, size: 32, shadow: 1, seed: 951203 },
    { name: 'Meadow Tall Grass',        archetype: 9,  palette: 0,  density: 3, trunk: 2, extras: 2, wind: 4, outline: 1, size: 32, shadow: 1, seed: 1063031 },
    { name: 'Mossy Forest Boulder',     archetype: 10, palette: 1,  density: 3, trunk: 2, extras: 3, wind: 0, outline: 0, size: 32, shadow: 1, seed: 1171081 },
    { name: 'Cavern Crystal Cluster',   archetype: 11, palette: 9,  density: 3, trunk: 2, extras: 3, wind: 1, outline: 0, size: 48, shadow: 1, seed: 1280219 },
    { name: 'Old Forest Stump',         archetype: 12, palette: 2,  density: 2, trunk: 3, extras: 2, wind: 0, outline: 0, size: 32, shadow: 1, seed: 1399219 },
    { name: 'Mossy Fallen Log',         archetype: 13, palette: 5,  density: 2, trunk: 2, extras: 3, wind: 0, outline: 0, size: 48, shadow: 1, seed: 1402033 },
    { name: 'Desert Saguaro Cactus',    archetype: 14, palette: 8,  density: 3, trunk: 2, extras: 2, wind: 1, outline: 0, size: 48, shadow: 1, seed: 1511093 },
    { name: 'Bioluminescent Alien Flora', archetype: 15, palette: 10, density: 3, trunk: 2, extras: 3, wind: 3, outline: 0, size: 48, shadow: 1, seed: 1620077 },
    { name: 'Winter Frosted Pine',      archetype: 1,  palette: 3,  density: 3, trunk: 2, extras: 3, wind: 2, outline: 0, size: 64, shadow: 1, seed: 1738091 },
    { name: 'Autumn Amber Oak',         archetype: 0,  palette: 2,  density: 4, trunk: 3, extras: 2, wind: 3, outline: 0, size: 64, shadow: 1, seed: 1847117 },
    { name: 'Volcanic Dead Tree',       archetype: 5,  palette: 6,  density: 2, trunk: 2, extras: 1, wind: 1, outline: 0, size: 48, shadow: 1, seed: 1956079 },
    { name: 'GameBoy Retro Oak',        archetype: 0,  palette: 11, density: 3, trunk: 2, extras: 1, wind: 2, outline: 0, size: 32, shadow: 0, seed: 2064037 },
    { name: 'Pastel Cozy Blossom',      archetype: 4,  palette: 12, density: 3, trunk: 2, extras: 3, wind: 2, outline: 1, size: 48, shadow: 1, seed: 2173091 },
    { name: 'Twilight Violet Mushroom', archetype: 6,  palette: 13, density: 3, trunk: 2, extras: 3, wind: 1, outline: 0, size: 48, shadow: 1, seed: 2282081 },
    { name: 'Glowing Crystal Shards',   archetype: 11, palette: 10, density: 4, trunk: 3, extras: 3, wind: 1, outline: 1, size: 64, shadow: 1, seed: 2391053 },
    { name: 'Desert Blooming Cactus',   archetype: 14, palette: 8,  density: 2, trunk: 3, extras: 3, wind: 1, outline: 1, size: 32, shadow: 1, seed: 2500079 }
  ];

  // ---------------- integer utilities ----------------
  function createRng(seed) {
    let a = (seed >>> 0) || 1;
    return {
      nextU32() {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = Math.imul(a ^ (a >>> 15), (1 | a) >>> 0) >>> 0;
        t = (t + Math.imul(t ^ (t >>> 7), (61 | t) >>> 0)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0);
      },
      range(min, max) {
        if (max <= min) return min;
        return min + (this.nextU32() % (max - min + 1));
      },
      chance(pct) {
        return (this.nextU32() % 100) < pct;
      }
    };
  }

  function hash2D(x, y, seed) {
    let h = ((seed >>> 0) ^ Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  }

  function clampInt(v, lo, hi) {
    v = v | 0;
    return v < lo ? lo : (v > hi ? hi : v);
  }

  // round-half-away-from-zero division (a, b integers, b > 0)
  function rdiv(a, b) {
    return a >= 0 ? (((2 * a + b) / (2 * b)) | 0) : -((((-2 * a) + b) / (2 * b)) | 0);
  }

  function normalizeParams(raw) {
    const p = raw || {};
    let sz = p.size | 0;
    if (sz !== 32 && sz !== 48 && sz !== 64) sz = 48;
    const dflt = (v, d) => (v === undefined || v === null) ? d : (v | 0);
    return {
      archetype: clampInt(dflt(p.archetype, 0), 0, ARCHETYPES.length - 1),
      palette: clampInt(dflt(p.palette, 0), 0, PALETTES.length - 1),
      density: clampInt(dflt(p.density, 3), 1, 4),
      trunk: clampInt(dflt(p.trunk, 2), 1, 4),
      extras: clampInt(dflt(p.extras, 2), 0, 3),
      wind: clampInt(dflt(p.wind, 2), 0, 4),
      outline: clampInt(dflt(p.outline, 0), 0, 2),
      size: sz,
      shadow: (p.shadow === undefined || p.shadow === null) ? 1 : (p.shadow ? 1 : 0),
      seed: ((p.seed === undefined || p.seed === null ? 104729 : (p.seed | 0)) & 0x7fffffff)
    };
  }

  function defaultParams() {
    return normalizeParams(PRESETS[0]);
  }

  function darkenColor(hex, pct) {
    const r = ((((hex >>> 16) & 255) * pct) / 100) | 0;
    const g = ((((hex >>> 8) & 255) * pct) / 100) | 0;
    const b = (((hex & 255) * pct) / 100) | 0;
    return (r << 16) | (g << 8) | b;
  }

  function lightenColor(hex, amt) {
    const r = clampInt(((hex >>> 16) & 255) + amt, 0, 255);
    const g = clampInt(((hex >>> 8) & 255) + amt, 0, 255);
    const b = clampInt((hex & 255) + amt, 0, 255);
    return (r << 16) | (g << 8) | b;
  }

  // ---------------- canvas (64-unit canonical space) ----------------
  const U = 64;
  const GROUND = 60; // canonical ground row (prop base sits at row 59)

  // materials
  const M_NONE = 0, M_BARK = 1, M_LEAF = 2, M_ACCENT = 3, M_CRYSTAL = 4, M_ROCK = 5, M_MOSS = 6, M_SNOW = 7, M_GLOW = 8, M_CAP = 9, M_CACTUS = 10;

  function createCanvas() {
    return { mat: new Uint8Array(U * U), tone: new Int8Array(U * U), sway: new Uint8Array(U * U), flex: 4, baseHalfW: 6 };
  }

  function inb(x, y) { return x >= 0 && y >= 0 && x < U && y < U; }

  function plot(c, x, y, m, t, s) {
    x = x | 0; y = y | 0;
    if (!inb(x, y)) return;
    const i = y * U + x;
    c.mat[i] = m; c.tone[i] = t; c.sway[i] = s;
  }

  function get(c, x, y) {
    if (!inb(x, y)) return 0;
    return c.mat[y * U + x];
  }

  // Filled ellipse. light: apply top-left lighting tones.
  function ellipse(c, cx, cy, rx, ry, m, s, light) {
    if (rx < 1) rx = 1;
    if (ry < 1) ry = 1;
    for (let y = cy - ry; y <= cy + ry; y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const dx = x - cx, dy = y - cy;
        const v = rdiv(dx * dx * 1024, rx * rx) + rdiv(dy * dy * 1024, ry * ry);
        if (v > 1024) continue;
        let t = 0;
        if (light) {
          const l = rdiv((dx * rx + dy * ry) * 100, rx * rx + ry * ry); // approx normalized direction
          if (l < -38) t = 2; else if (l < -8) t = 1; else if (l > 42) t = -2; else if (l > 14) t = -1;
          if (v > 760 && t > -1 && l > 0) t = -1;
        }
        plot(c, x, y, m, t, s);
      }
    }
  }

  function rect(c, x0, y0, x1, y1, m, t, s) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) plot(c, x, y, m, t, s);
  }

  // Thick line from (x0,y0) to (x1,y1) with width w.
  function thickLine(c, x0, y0, x1, y1, w, m, t, s) {
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    let x = x0, y = y0;
    const hw = (w / 2) | 0;
    for (let guard = 0; guard < 400; guard++) {
      if (w <= 1) plot(c, x, y, m, t, s);
      else {
        for (let oy = -hw; oy <= hw - (w % 2 === 0 ? 1 : 0); oy++)
          for (let ox = -hw; ox <= hw - (w % 2 === 0 ? 1 : 0); ox++)
            plot(c, x + ox, y + oy, m, t, s);
      }
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }

  // Trunk with bark shading: darken left edge? light from top-left => left lighter, right darker
  function trunkColumn(c, cx, yTop, yBot, halfW, rng, s, lean) {
    for (let y = yTop; y <= yBot; y++) {
      const k = yBot - yTop > 0 ? rdiv((y - yTop) * lean, yBot - yTop) : 0;
      const flare = (y >= yBot - 2) ? (yBot - y === 0 ? 2 : 1) : 0;
      const x0 = cx + k - halfW - flare, x1 = cx + k + halfW - 1 + flare;
      for (let x = x0; x <= x1; x++) {
        let t = 0;
        if (x === x0) t = 1;
        if (x >= x1 - (halfW >= 3 ? 1 : 0)) t = -1;
        if (x > x0 && x < x1 && rng && (hash2D(x, y, 77) % 9) === 0) t = -1;
        plot(c, x, y, M_BARK, t, s);
      }
    }
  }

  function leafBlob(c, cx, cy, rx, ry, s, rng, lumpiness) {
    ellipse(c, cx, cy, rx, ry, M_LEAF, s, true);
    if (lumpiness > 0) {
      const n = lumpiness;
      for (let i = 0; i < n; i++) {
        const ang = i;
        // place lumps around the rim using integer offsets
        const ox = [-rx, -((rx * 3) / 4) | 0, 0, ((rx * 3) / 4) | 0, rx, ((rx * 3) / 4) | 0, 0, -((rx * 3) / 4) | 0][ang % 8];
        const oy = [0, -((ry * 3) / 4) | 0, -ry, -((ry * 3) / 4) | 0, 0, ((ry * 3) / 4) | 0, ry, ((ry * 3) / 4) | 0][ang % 8];
        const lr = 2 + rng.range(0, 2);
        ellipse(c, cx + ox, cy + oy, lr + 1, lr, M_LEAF, s, true);
      }
    }
  }

  // ---------------- archetype builders ----------------
  function buildOak(c, p, rng) {
    const hw = 1 + p.trunk;
    const top = 30 - p.trunk;
    trunkColumn(c, 32, top, 59, hw, rng, 0, rng.range(-2, 2));
    thickLine(c, 32, top + 6, 22, top - 2, 2, M_BARK, -1, 1);
    thickLine(c, 32, top + 5, 42, top - 3, 2, M_BARK, 0, 1);
    const d = p.density;
    const rx = 14 + d * 2, ry = 11 + d * 2;
    const cy = 22 - d;
    leafBlob(c, 32, cy, rx, ry, 3, rng, 3 + d * 2);
    leafBlob(c, 32 - rx + 3, cy + 4, 7 + d, 6 + d, 3, rng, 2);
    leafBlob(c, 32 + rx - 3, cy + 3, 7 + d, 6 + d, 3, rng, 2);
    leafBlob(c, 32 + rng.range(-3, 3), cy - ry + 4, 8 + d, 6 + d, 3, rng, 2);
    c.flex = 3; c.baseHalfW = hw + 4;
  }

  function buildPine(c, p, rng) {
    const hw = p.trunk >= 3 ? 2 : 1;
    trunkColumn(c, 32, 46, 59, hw, rng, 0, 0);
    const tiers = 3 + ((p.density + 1) / 2 | 0);
    const topY = 3;
    const botY = 48;
    const span = botY - topY;
    for (let t = tiers - 1; t >= 0; t--) {
      const yTop = topY + ((t * span) / (tiers + 1)) | 0;
      const yBot = yTop + ((span / tiers) | 0) + 4;
      const halfMax = 6 + ((t + 1) * (10 + p.density * 2)) / tiers | 0;
      for (let y = yTop; y <= yBot && y < 60; y++) {
        const k = yBot > yTop ? rdiv((y - yTop) * halfMax, yBot - yTop) : halfMax;
        const jag = (y === yBot) ? 0 : ((hash2D(y, t, p.seed) % 3) === 0 ? 1 : 0);
        for (let x = 32 - k - jag; x <= 32 + k + jag - 1 + (k === 0 ? 1 : 0); x++) {
          let tone = 0;
          if (x < 32 - ((k * 2) / 5 | 0)) tone = 1;
          if (x < 32 - ((k * 4) / 5 | 0)) tone = 2;
          if (x > 32 + ((k * 2) / 5 | 0)) tone = -1;
          if (x > 32 + ((k * 4) / 5 | 0)) tone = -2;
          if (y >= yBot - 1 && k > 2) tone = tone - 1;
          plot(c, x, y, M_LEAF, tone, 2);
        }
      }
    }
    // tip
    plot(c, 32, topY - 1, M_LEAF, 1, 3);
    c.flex = 3; c.baseHalfW = hw + 3;
  }

  function buildWillow(c, p, rng) {
    const hw = 1 + p.trunk;
    trunkColumn(c, 32, 26, 59, hw, rng, 0, rng.range(-2, 2));
    thickLine(c, 32, 32, 22, 22, 2, M_BARK, 0, 1);
    thickLine(c, 32, 32, 42, 22, 2, M_BARK, -1, 1);
    leafBlob(c, 32, 18, 17 + p.density, 9 + p.density, 3, rng, 3 + p.density);
    // hanging strands
    const strands = 8 + p.density * 3;
    for (let i = 0; i < strands; i++) {
      const x = 32 - 18 - p.density + rdiv(i * (36 + p.density * 2), strands - 1) + rng.range(-1, 1);
      const startY = 20 + rng.range(0, 5) + (((x - 32) * (x - 32)) / 60 | 0);
      const len = 14 + rng.range(0, 12) + p.density * 2;
      for (let y = startY; y < startY + len && y < 59; y++) {
        const prog = y - startY;
        const drift = rdiv((x < 32 ? -1 : 1) * prog, 9);
        const tone = (prog % 3 === 2) ? -1 : (x < 32 ? 1 : 0);
        if (get(c, x + drift, y) === M_BARK) continue;
        plot(c, x + drift, y, M_LEAF, tone, 4);
        if (prog < (len / 2 | 0) && (prog % 4 === 1)) plot(c, x + drift + (x < 32 ? 1 : -1), y, M_LEAF, -1, 4);
      }
    }
    c.flex = 4; c.baseHalfW = hw + 4;
  }

  // Palm frond curve tables (percent along frond -> droop), indexed by shape class
  function buildPalm(c, p, rng) {
    const lean = rng.chance(50) ? 1 : -1;
    const hw = p.trunk >= 3 ? 2 : 1;
    let topX = 32;
    for (let y = 59; y >= 24; y--) {
      const k = rdiv((59 - y) * (59 - y) * lean * 6, 35 * 35);
      const x0 = 32 + k - hw, x1 = 32 + k + hw - 1 + (hw === 1 ? 1 : 0);
      for (let x = x0; x <= x1; x++) {
        let t = x === x0 ? 1 : (x === x1 ? -1 : 0);
        if ((59 - y) % 4 === 0 && x !== x0) t = -1;
        plot(c, x, y, M_BARK, t, 1);
      }
      if (y === 24) topX = 32 + k;
    }
    const cy = 23;
    // frond descriptors: [dirX, dirY, droop, length] dir in 1/16 units
    const FR = [
      [-16, -3, 10, 20], [16, -3, 10, 20],
      [-13, -10, 8, 19], [13, -10, 8, 19],
      [-7, -15, 6, 17], [7, -15, 6, 17],
      [-15, 4, 9, 17], [15, 4, 9, 17]
    ];
    const n = 5 + p.density; // 6..9
    for (let i = 0; i < n && i < FR.length; i++) {
      const fx = FR[i][0], fy = FR[i][1], droop = FR[i][2], len = FR[i][3] + (p.density - 2);
      const side = fx < 0 ? -1 : 1;
      let lx = topX, ly = cy;
      for (let k = 0; k <= len; k++) {
        const x = topX + rdiv(fx * k, 16);
        const y = cy + rdiv(fy * k, 16) + rdiv(droop * k * k, len * len);
        lx = x; ly = y;
        plot(c, x, y, M_LEAF, 0, 4);
        // leaflets: perpendicular-ish, pointing down/out, longer in the middle
        const lw = (k < 2 || k > len - 2) ? 1 : (k < (len / 2 | 0) ? 3 : 2);
        for (let j = 1; j <= lw; j++) {
          // lower leaflet
          const bx = x + (Math.abs(fx) > 12 ? 0 : side * ((j / 2) | 0));
          const by = y + j;
          plot(c, bx, by, M_LEAF, j === lw ? -2 : -1, 4);
          // upper leaflet (shorter)
          if (j <= lw - 1 && k % 2 === 0) {
            const ux = x + side * j;
            const uy = y - ((j + 1) / 2 | 0) - (Math.abs(fy) > 12 ? 0 : 1);
            if (get(c, ux, uy) !== M_LEAF) plot(c, ux, uy, M_LEAF, side < 0 ? 2 : 1, 4);
          }
        }
        if (k === len) plot(c, x, y + 1, M_LEAF, -1, 4);
      }
    }
    ellipse(c, topX, cy, 2, 2, M_LEAF, 0, false);
    if (p.extras > 0) {
      plot(c, topX - 2, cy + 2, M_ACCENT, 0, 1); plot(c, topX + 1, cy + 2, M_ACCENT, -1, 1);
      if (p.extras > 1) { plot(c, topX, cy + 3, M_ACCENT, -1, 1); plot(c, topX - 1, cy + 1, M_ACCENT, 1, 1); }
      if (p.extras > 2) { plot(c, topX + 2, cy + 3, M_ACCENT, 0, 1); }
    }
    c.flex = 4; c.baseHalfW = hw + 4;
  }

  function buildCherry(c, p, rng) {
    const hw = 1 + ((p.trunk + 1) / 2 | 0);
    trunkColumn(c, 32, 32, 59, hw, rng, 0, rng.range(-3, 3));
    thickLine(c, 32, 36, 20, 26, 2, M_BARK, 0, 1);
    thickLine(c, 32, 35, 44, 25, 2, M_BARK, -1, 1);
    thickLine(c, 32, 33, 31, 22, 2, M_BARK, 1, 1);
    const d = p.density;
    leafBlob(c, 21, 24, 9 + d, 7 + d, 3, rng, 3);
    leafBlob(c, 43, 23, 9 + d, 7 + d, 3, rng, 3);
    leafBlob(c, 32, 17, 12 + d, 9 + d, 3, rng, 4);
    leafBlob(c, 32, 27, 10 + d, 5 + d, 3, rng, 2);
    c.flex = 3; c.baseHalfW = hw + 4;
  }

  function branchRec(c, x, y, dx, dy, len, w, depth, rng, p) {
    // dx,dy in 1/16 units
    const x1 = x + rdiv(dx * len, 16), y1 = y + rdiv(dy * len, 16);
    thickLine(c, x, y, x1, y1, w, M_BARK, dx < 0 ? 1 : -1, depth >= 2 ? 2 : 1);
    if (depth <= 0 || len < 4) {
      c._tips.push([x1, y1]);
      return;
    }
    const spread = 4 + rng.range(0, 3);
    branchRec(c, x1, y1, clampInt(dx - spread, -16, 16), clampInt(dy - rng.range(0, 3) + (dy > -6 ? -3 : 0), -16, 6), (len * 3) / 4 | 0, w > 2 ? w - 1 : 1, depth - 1, rng, p);
    branchRec(c, x1, y1, clampInt(dx + spread, -16, 16), clampInt(dy - rng.range(0, 3) + (dy > -6 ? -3 : 0), -16, 6), (len * 3) / 4 | 0, w > 2 ? w - 1 : 1, depth - 1, rng, p);
    if (rng.chance(35 + p.density * 10)) branchRec(c, x1, y1, clampInt(dx + rng.range(-2, 2), -16, 16), -16, (len * 2) / 4 | 0, 1, depth - 1, rng, p);
  }

  function buildDead(c, p, rng) {
    const hw = 1 + p.trunk;
    trunkColumn(c, 32, 34, 59, hw, rng, 0, rng.range(-2, 2));
    c._tips = [];
    branchRec(c, 32, 36, 0, -16, 12, hw + 1, 2 + ((p.density + 1) / 2 | 0), rng, p);
    thickLine(c, 32, 44, 32 - 10 - p.density, 34, 2, M_BARK, 1, 1);
    thickLine(c, 32 - 10 - p.density, 34, 32 - 14 - p.density, 27, 1, M_BARK, 1, 2);
    thickLine(c, 32, 42, 32 + 11 + p.density, 33, 2, M_BARK, -1, 1);
    thickLine(c, 32 + 11 + p.density, 33, 32 + 15 + p.density, 26, 1, M_BARK, -1, 2);
    c._tips.push([32 - 14 - p.density, 27], [32 + 15 + p.density, 26]);
    c.flex = 2; c.baseHalfW = hw + 4;
  }

  function buildMushroom(c, p, rng) {
    const hw = 2 + p.trunk;
    for (let y = 34; y <= 59; y++) {
      const flare = y >= 56 ? (y - 55) : 0;
      for (let x = 32 - hw - flare; x <= 32 + hw - 1 + flare; x++) {
        let t = x < 32 - hw + 2 - flare ? 1 : (x > 32 + hw - 3 + flare ? -1 : 0);
        if ((hash2D(x, y, 5) % 11) === 0) t = -1;
        plot(c, x, y, M_BARK, t, 0);
      }
    }
    const rx = 14 + p.density * 3, ry = 9 + p.density * 2;
    const cy = 33;
    for (let y = cy - ry; y <= cy + 3; y++) {
      for (let x = 32 - rx; x <= 32 + rx; x++) {
        const dx = x - 32, dy = y - cy;
        if (y > cy) {
          // underside band
          if (Math.abs(dx) <= rx - 2 && y <= cy + 2) plot(c, x, y, M_BARK, y === cy + 2 ? -1 : 0, 1);
          continue;
        }
        const v = rdiv(dx * dx * 1024, rx * rx) + rdiv(dy * dy * 1024, ry * ry);
        if (v > 1024) continue;
        let t = 0;
        const l = rdiv((dx * rx + dy * ry) * 100, rx * rx + ry * ry);
        if (l < -40) t = 2; else if (l < -10) t = 1; else if (l > 40) t = -2; else if (l > 12) t = -1;
        if (y >= cy - 1) t = t - 1;
        plot(c, x, y, M_CAP, t, 1);
      }
    }
    c.flex = 2; c.baseHalfW = hw + 5;
    c._cap = [rx, ry, cy];
  }

  function buildBush(c, p, rng) {
    const d = p.density;
    // small stems
    thickLine(c, 32, 50, 30, 59, 2, M_BARK, 0, 0);
    thickLine(c, 32, 52, 36, 59, 1, M_BARK, -1, 0);
    leafBlob(c, 32, 42, 14 + d * 2, 12 + d, 2, rng, 4 + d);
    leafBlob(c, 32 - 10 - d, 47, 8 + d, 8 + d, 2, rng, 2);
    leafBlob(c, 32 + 10 + d, 47, 8 + d, 8 + d, 2, rng, 2);
    leafBlob(c, 32, 34 - d, 9 + d, 7 + d, 3, rng, 2);
    // flatten bottom
    for (let y = 59; y < 64; y++) for (let x = 0; x < 64; x++) { const i = y * 64 + x; if (c.mat[i] === M_LEAF) c.mat[i] = 0; }
    c.flex = 3; c.baseHalfW = 12 + d;
  }

  function frond(c, bx, by, dx, dy, len, s, rng) {
    // dx,dy direction in 1/16
    for (let k = 0; k <= len; k++) {
      const x = bx + rdiv(dx * k, 16), y = by + rdiv(dy * k, 16);
      plot(c, x, y, M_LEAF, dx < 0 ? 1 : 0, s);
      const w = k > 1 && k < len - 1 ? (k < (len * 2) / 3 ? 2 : 1) : 0;
      // perpendicular leaflets
      const px = -dy, py = dx;
      for (let j = 1; j <= w; j++) {
        const lx = x + rdiv(px * j, 16), ly = y + rdiv(py * j, 16);
        const rx2 = x - rdiv(px * j, 16), ry2 = y - rdiv(py * j, 16);
        if (k % 2 === 0 || j === 1) {
          plot(c, lx, ly, M_LEAF, j === w ? 2 : 1, s);
          plot(c, rx2, ry2, M_LEAF, -1, s);
        }
      }
    }
  }

  function buildFern(c, p, rng) {
    const n = 4 + p.density * 2;
    for (let i = 0; i < n; i++) {
      const dir = rdiv((2 * i - (n - 1)) * 13, n - 1); // -13..13
      const len = 18 + p.density * 2 + rng.range(-3, 4) - (Math.abs(dir) / 2 | 0);
      // direction (dir, -16) normalized roughly to 16
      frond(c, 32 + rdiv(dir, 4), 58, dir, -15, len, 3, rng);
    }
    ellipse(c, 32, 58, 3, 2, M_LEAF, -1, 0, false);
    c.flex = 4; c.baseHalfW = 8;
  }

  function buildGrass(c, p, rng) {
    const n = 7 + p.density * 3;
    for (let i = 0; i < n; i++) {
      const bx = 32 - 7 - p.density + rdiv(i * (14 + p.density * 2), n - 1);
      const bend = rng.range(-7, 7) + (bx < 32 ? -3 : 3);
      const h = 14 + rng.range(0, 12) + p.density * 3 + (Math.abs(bx - 32) < 4 ? 6 : 0);
      for (let k = 0; k <= h; k++) {
        const x = bx + rdiv(bend * k * k, h * h * 2);
        const y = 59 - k;
        const tone = (i % 3 === 0) ? 1 : ((i % 3 === 1) ? 0 : -1);
        plot(c, x, y, M_LEAF, k > h - 3 ? tone + 1 : tone, 4);
        if (k < (h / 3 | 0) && k % 1 === 0 && h > 20) plot(c, x + 1, y, M_LEAF, tone - 1, 4);
      }
    }
    c.flex = 5; c.baseHalfW = 9 + p.density;
  }

  function buildBoulder(c, p, rng) {
    const rx = 13 + p.trunk * 2 + p.density, ry = 10 + p.trunk + p.density;
    const cy = 59 - ry + 1;
    for (let y = cy - ry; y <= 59; y++) {
      for (let x = 32 - rx - 2; x <= 32 + rx + 2; x++) {
        const dx = x - 32, dy = y - cy;
        // irregular radius via hash lumps
        const lump = (hash2D((x / 4) | 0, (y / 4) | 0, p.seed) % 3) - 1;
        const v = rdiv(dx * dx * 1024, (rx + lump) * (rx + lump)) + rdiv(dy * dy * 1024, (ry + lump) * (ry + lump));
        if (v > 1024) continue;
        let t = 0;
        const l = rdiv((dx * rx + dy * ry) * 100, rx * rx + ry * ry);
        if (l < -45) t = 2; else if (l < -12) t = 1; else if (l > 45) t = -2; else if (l > 15) t = -1;
        if ((hash2D(x, y, p.seed + 3) % 13) === 0) t = t - 1;
        plot(c, x, y, M_ROCK, t, 0);
      }
    }
    // side pebble
    if (p.density >= 2) ellipse(c, 32 + rx + 1, 56, 4, 3, M_ROCK, 0, true);
    c._rockTop = cy - ry;
    c.flex = 0; c.baseHalfW = rx + 3;
  }

  function crystalShard(c, bx, by, dx, leanTop, h, w, s) {
    for (let k = 0; k < h; k++) {
      const y = by - k;
      const cx = bx + rdiv(leanTop * k, h);
      const prog = rdiv(k * 100, h - 1 > 0 ? h - 1 : 1);
      let half = prog < 70 ? w : rdiv(w * (100 - prog), 30);
      if (half < 0) half = 0;
      for (let x = cx - half; x <= cx + half; x++) {
        let t = 0;
        if (x < cx) t = 1;
        if (x === cx - half && half > 0) t = 2;
        if (x > cx) t = -1;
        if (x === cx && half > 1) t = 0;
        plot(c, x, y, M_CRYSTAL, t, s);
      }
      if (k === h - 1) plot(c, cx, y - 1, M_CRYSTAL, 2, s);
    }
  }

  function buildCrystal(c, p, rng) {
    // rocky base
    ellipse(c, 32, 57, 12 + p.density, 3, M_ROCK, -1, true);
    const n = 3 + p.density;
    crystalShard(c, 32, 58, 0, rng.range(-2, 2), 26 + p.trunk * 4 + p.density * 2, 3 + (p.trunk > 2 ? 1 : 0), 0);
    for (let i = 1; i < n; i++) {
      const side = i % 2 === 1 ? -1 : 1;
      const off = side * (4 + ((i / 2) | 0) * 4 + rng.range(0, 2));
      const h = 12 + rng.range(0, 10) + p.trunk * 2 - ((i / 2) | 0) * 2;
      crystalShard(c, 32 + off, 58, 0, side * (3 + rng.range(0, 3)), h, 2, 0);
    }
    ellipse(c, 32, 58, 13 + p.density, 2, M_ROCK, 0, true);
    c.flex = 1; c.baseHalfW = 13 + p.density;
  }

  function buildStump(c, p, rng) {
    const hw = 6 + p.trunk * 2;
    const top = 40 - p.trunk;
    for (let y = top; y <= 59; y++) {
      const flare = y >= 56 ? (y - 55) : 0;
      for (let x = 32 - hw - flare; x <= 32 + hw - 1 + flare; x++) {
        let t = 0;
        if (x < 32 - hw + 2) t = 1;
        if (x > 32 + hw - 3) t = -1;
        if ((x - 32) % 4 === 0 && y > top + 3) t = -1;
        plot(c, x, y, M_BARK, t, 0);
      }
      // root flare at the base sides
    }
    thickLine(c, 32 - hw, 59, 32 - hw - 4, 59, 2, M_BARK, -1, 0);
    thickLine(c, 32 + hw, 59, 32 + hw + 4, 59, 2, M_BARK, -1, 0);
    // top cut face
    for (let y = top - 3; y <= top + 3; y++) {
      for (let x = 32 - hw; x <= 32 + hw - 1; x++) {
        const dx = x - 32, dy = y - top;
        const v = rdiv(dx * dx * 1024, hw * hw) + rdiv(dy * dy * 1024, 9);
        if (v > 1024) continue;
        let t = 1;
        const ring = ((v / 170) | 0) % 2;
        if (ring === 1) t = 0;
        if (v > 850) t = -1;
        plot(c, x, y, M_BARK, t + 2, 0);
      }
    }
    c._stumpTop = top;
    c.flex = 0; c.baseHalfW = hw + 4;
  }

  function buildLog(c, p, rng) {
    const rh = 5 + p.trunk;
    const x0 = 8 - (p.density > 2 ? 2 : 0), x1 = 55 + (p.density > 2 ? 2 : 0);
    const cy = 59 - rh;
    for (let x = x0 + 2; x <= x1; x++) {
      for (let y = cy - rh; y <= 59; y++) {
        const dy = y - cy;
        if (dy < -rh) continue;
        let t = 0;
        if (dy < -rh + 3) t = 1;
        if (dy > rh - 4 && y < 59) t = -1;
        if (y >= 58) t = -2;
        if ((y - cy) % 3 === 0 && Math.abs(dy) < rh - 2) t = t - 1;
        plot(c, x, y, M_BARK, t, 0);
      }
    }
    // cut end on the right
    const ex = x1 - 3;
    for (let y = cy - rh; y <= cy + rh; y++) {
      for (let x = ex - 4; x <= x1 + 1; x++) {
        const dx = x - ex, dy = y - cy;
        const v = rdiv(dx * dx * 1024, 16) + rdiv(dy * dy * 1024, rh * rh);
        if (v > 1024 || y > 59) continue;
        let t = 2;
        const ring = ((v / 200) | 0) % 2;
        if (ring === 1) t = 1;
        if (v > 850) t = 0;
        plot(c, x, y, M_BARK, t, 0);
      }
    }
    // broken branch stub
    if (p.density >= 3) thickLine(c, 24, cy - rh + 1, 21, cy - rh - 5, 2, M_BARK, 0, 0);
    c._logTop = cy - rh; c._logX = [x0, x1];
    c.flex = 0; c.baseHalfW = 24;
  }

  function cactusArm(c, x, y, side, up, w) {
    thickLine(c, x, y, x + side * 6, y, w, M_CACTUS, side < 0 ? 1 : -1, 0);
    thickLine(c, x + side * 6, y, x + side * 6, y - up, w, M_CACTUS, side < 0 ? 1 : -1, 0);
    ellipse(c, x + side * 6, y - up, (w / 2) | 0, (w / 2) | 0, M_CACTUS, 0, false);
  }

  function buildCactus(c, p, rng) {
    const hw = 3 + p.trunk;
    const top = 14 - p.density;
    for (let y = top; y <= 59; y++) {
      for (let x = 32 - hw; x <= 32 + hw - 1; x++) {
        const dx = x - 32;
        let t = 0;
        if (dx < -hw + 3) t = 1;
        if (dx > hw - 4) t = -1;
        if ((x - (32 - hw)) % 3 === 1) t = t - 1; // ribs
        plot(c, x, y, M_CACTUS, t, 0);
      }
    }
    ellipse(c, 32, top, hw - 1, 3, M_CACTUS, 1, true);
    const aw = hw >= 5 ? 4 : 3;
    cactusArm(c, 32 - hw + 1, 36 - p.density, -1, 10 + p.trunk * 2, aw);
    if (p.density >= 2) cactusArm(c, 32 + hw - 2, 30, 1, 8 + p.trunk * 2, aw);
    // spines
    for (let y = top + 2; y < 59; y += 3) {
      plot(c, 32 - hw - 1, y, M_SNOW, 0, 0);
      plot(c, 32 + hw, y + 1, M_SNOW, -1, 0);
    }
    c._cactusTop = top;
    c.flex = 1; c.baseHalfW = hw + 6;
  }

  function buildAlien(c, p, rng) {
    const lean = rng.range(-3, 3);
    thickLine(c, 32, 59, 32 + lean, 34, 3, M_BARK, 0, 1);
    const stalks = 2 + p.density;
    c._bulbs = [];
    for (let i = 0; i < stalks; i++) {
      const dir = rdiv((2 * i - (stalks - 1)) * 14, stalks - 1);
      const len = 12 + rng.range(0, 6) + p.density;
      let ex = 32 + lean, ey = 36;
      for (let k = 1; k <= len; k++) {
        ex = 32 + lean + rdiv(dir * k, 16) + rdiv(dir * k * k, len * len * 2);
        ey = 36 - k + rdiv(k * k * Math.abs(dir), len * len * 3);
        plot(c, ex, ey, M_BARK, dir < 0 ? 1 : -1, 2);
      }
      const br = 3 + (p.trunk > 2 ? 1 : 0) + (i === ((stalks / 2) | 0) ? 1 : 0);
      ellipse(c, ex, ey - br + 1, br, br, M_GLOW, 0, true);
      plot(c, ex - 1, ey - br, M_GLOW, 2, 3);
      c._bulbs.push([ex, ey - br + 1, br]);
    }
    // base leaves
    for (let s = -1; s <= 1; s += 2) {
      for (let k = 0; k < 8 + p.density; k++) {
        const x = 32 + s * (2 + k), y = 58 - rdiv(k * k, 14);
        plot(c, x, y, M_LEAF, s < 0 ? 1 : -1, 2);
        plot(c, x, y + 1, M_LEAF, -1, 2);
      }
    }
    c.flex = 3; c.baseHalfW = 8;
  }

  // ---------------- extras (berries, flowers, crystals, moss, snow) ----------------
  function scatterOn(c, p, rng, targetMat, placeMat, count, toneFn, onlyTop) {
    const cand = [];
    for (let y = 1; y < 60; y++) for (let x = 1; x < 63; x++) {
      const i = y * U + x;
      if (c.mat[i] !== targetMat) continue;
      if (onlyTop && get(c, x, y - 1) === targetMat) continue;
      cand.push(i);
    }
    if (cand.length === 0) return;
    let placed = 0, tries = 0;
    while (placed < count && tries < count * 12) {
      tries++;
      const i = cand[rng.nextU32() % cand.length];
      const x = i % U, y = (i / U) | 0;
      // keep spacing
      let ok = true;
      for (let oy = -1; oy <= 1 && ok; oy++) for (let ox = -1; ox <= 1; ox++) if (get(c, x + ox, y + oy) === placeMat) { ok = false; break; }
      if (!ok) continue;
      plot(c, x, y, placeMat, toneFn ? toneFn(rng) : 0, c.sway[i]);
      placed++;
    }
  }

  function applyExtras(c, p, rng) {
    const e = p.extras;
    const a = p.archetype;
    if (e === 0) return;
    const leafy = [0, 1, 2, 3, 4, 7, 8].indexOf(a) >= 0;
    if (a === 4) {
      scatterOn(c, p, rng, M_LEAF, M_ACCENT, 6 + e * 8 + p.density * 2, (r) => (r.chance(40) ? 1 : 0), false);
      return;
    }
    if (a === 0) {
      if (p.palette === 4) scatterOn(c, p, rng, M_LEAF, M_ACCENT, e * 6, null, false);
      else scatterOn(c, p, rng, M_LEAF, M_ACCENT, e * 3, (r) => -1, false);
      return;
    }
    if (a === 7) { scatterOn(c, p, rng, M_LEAF, M_ACCENT, 3 + e * 4, (r) => (r.chance(50) ? 1 : 0), false); return; }
    if (a === 6) {
      // cap spots
      const [rx, ry, cy] = c._cap;
      const n = 2 + e * 2 + p.density;
      for (let i = 0; i < n; i++) {
        const x = 32 + rng.range(-(rx - 4), rx - 4);
        const y = cy - rng.range(2, ry - 2);
        if (get(c, x, y) !== M_CAP) continue;
        const big = rng.chance(50) && e > 1;
        plot(c, x, y, M_SNOW, 0, 1);
        if (big) { plot(c, x + 1, y, M_SNOW, 0, 1); plot(c, x, y - 1, M_SNOW, -1, 1); plot(c, x + 1, y - 1, M_SNOW, 0, 1); }
      }
      return;
    }
    if (a === 5) {
      // hanging moss / sparse dead leaves at branch tips
      const tips = c._tips || [];
      for (let i = 0; i < tips.length; i++) {
        if (!rng.chance(30 + e * 20)) continue;
        const [tx, ty] = tips[i];
        const len = 2 + rng.range(0, e + 1);
        for (let k = 1; k <= len; k++) if (get(c, tx, ty + k) === M_NONE) plot(c, tx, ty + k, M_MOSS, k === 1 ? 1 : 0, 3);
      }
      return;
    }
    if (a === 9) {
      if (e >= 2) {
        for (let i = 0; i < e * 2; i++) {
          const x = rng.range(20, 44), y = rng.range(34, 50);
          if (get(c, x, y) === M_LEAF && get(c, x, y - 1) === M_NONE) plot(c, x, y - 1, M_ACCENT, 1, 4);
        }
      }
      return;
    }
    if (a === 10) {
      // moss on top
      for (let y = 0; y < 60; y++) for (let x = 0; x < 64; x++) {
        const i = y * U + x;
        if (c.mat[i] !== M_ROCK) continue;
        const above = get(c, x, y - 1);
        if (above === M_ROCK || above === M_MOSS) continue;
        const depth = 1 + ((e + 1) / 2 | 0) + (hash2D(x, 0, p.seed) % 2) - (y > 50 ? 1 : 0);
        for (let k = 0; k < depth; k++) {
          const j = (y + k) * U + x;
          if (depth > 0 && y + k < 60 && c.mat[j] === M_ROCK && (k === 0 || (hash2D(x, y + k, p.seed + 9) % 3) !== 0)) {
            c.mat[j] = M_MOSS; c.tone[j] = k === 0 ? 1 : 0;
          }
        }
      }
      return;
    }
    if (a === 11) {
      // small glowing sparkles around base
      for (let i = 0; i < e * 2; i++) {
        const x = 32 + rng.range(-16, 16), y = rng.range(52, 59);
        if (get(c, x, y) === M_NONE) { plot(c, x, y, M_GLOW, 1, 0); }
      }
      return;
    }
    if (a === 12) {
      // moss and tiny mushrooms at the base
      for (let x = 0; x < 64; x++) for (let y = 50; y < 60; y++) {
        const i = y * U + x;
        if (c.mat[i] === M_BARK && c.tone[i] < 2 && (hash2D(x, y, p.seed) % (9 - e * 2)) === 0 && (x < 30 || x > 34)) { c.mat[i] = M_MOSS; c.tone[i] = 0; }
      }
      if (e >= 2) { plot(c, 32 - c.baseHalfW + 1, 58, M_BARK, 1, 0); plot(c, 32 - c.baseHalfW + 1, 57, M_CAP, 1, 0); plot(c, 32 - c.baseHalfW, 57, M_CAP, 0, 0); plot(c, 32 - c.baseHalfW + 2, 57, M_CAP, -1, 0); }
      return;
    }
    if (a === 13) {
      const top = c._logTop;
      for (let x = c._logX[0] + 2; x < c._logX[1] - 4; x++) {
        if (get(c, x, top) === M_BARK && (hash2D(x, 1, p.seed) % (6 - e)) < 3) {
          plot(c, x, top, M_MOSS, 1, 0);
          if (e >= 2 && get(c, x, top + 1) === M_BARK && (hash2D(x, 2, p.seed) % 2) === 0) plot(c, x, top + 1, M_MOSS, 0, 0);
        }
      }
      if (e >= 3) { plot(c, 18, top - 1, M_CAP, 1, 0); plot(c, 19, top - 1, M_CAP, 0, 0); plot(c, 18, top, M_BARK, 1, 0); }
      return;
    }
    if (a === 14) {
      // blossoms on the crown and arm tips
      const top = c._cactusTop;
      for (let i = 0; i < e * 2; i++) {
        const x = 32 + rng.range(-4, 3);
        if (get(c, x, top - 2) === M_NONE && get(c, x, top - 1) !== M_NONE) plot(c, x, top - 2, M_ACCENT, 1, 0);
      }
      if (e >= 1) { plot(c, 32 - 3 - p.trunk - 6, 36 - p.density - 10 - p.trunk * 2 - 1, M_ACCENT, 1, 0); }
      return;
    }
    if (a === 15) {
      // floating spores
      for (let i = 0; i < e * 3; i++) {
        const x = rng.range(8, 56), y = rng.range(6, 40);
        if (get(c, x, y) === M_NONE) plot(c, x, y, M_GLOW, rng.chance(50) ? 2 : 1, 4);
      }
      return;
    }
    if (leafy) {
      scatterOn(c, p, rng, M_LEAF, M_ACCENT, e * 3, null, false);
    }
  }

  function applySnow(c, p) {
    if (p.palette !== 3) return;
    for (let y = 1; y < 60; y++) {
      for (let x = 0; x < 64; x++) {
        const i = y * U + x;
        const m = c.mat[i];
        if (m === M_NONE || m === M_SNOW) continue;
        const above = get(c, x, y - 1);
        if (above !== M_NONE && above !== M_SNOW) continue;
        if (m === M_BARK && p.archetype !== 12 && p.archetype !== 13) continue;
        c.mat[i] = M_SNOW; c.tone[i] = 0;
        if (p.extras >= 2 && y + 1 < 60 && c.mat[i + U] !== M_NONE && (hash2D(x, y, p.seed) % 3) === 0) { c.mat[i + U] = M_SNOW; c.tone[i + U] = -1; }
      }
    }
  }

  function buildProp(p) {
    const c = createCanvas();
    const rng = createRng(p.seed);
    switch (p.archetype) {
      case 0: buildOak(c, p, rng); break;
      case 1: buildPine(c, p, rng); break;
      case 2: buildWillow(c, p, rng); break;
      case 3: buildPalm(c, p, rng); break;
      case 4: buildCherry(c, p, rng); break;
      case 5: buildDead(c, p, rng); break;
      case 6: buildMushroom(c, p, rng); break;
      case 7: buildBush(c, p, rng); break;
      case 8: buildFern(c, p, rng); break;
      case 9: buildGrass(c, p, rng); break;
      case 10: buildBoulder(c, p, rng); break;
      case 11: buildCrystal(c, p, rng); break;
      case 12: buildStump(c, p, rng); break;
      case 13: buildLog(c, p, rng); break;
      case 14: buildCactus(c, p, rng); break;
      default: buildAlien(c, p, rng); break;
    }
    const rng2 = createRng((p.seed ^ 0x5bd1e995) & 0x7fffffff);
    applyExtras(c, p, rng2);
    applySnow(c, p);
    return c;
  }

  // ---------------- colouring ----------------
  function materialColor(pal, m, t) {
    let base;
    switch (m) {
      case M_BARK: base = t <= -1 ? pal.bd : (t === 0 ? pal.bm : pal.bl); break;
      case M_LEAF: base = t <= -2 ? pal.ld : (t === -1 ? pal.lm : (t === 0 ? pal.lm : (t === 1 ? pal.ll : pal.lh))); break;
      case M_ACCENT: base = t >= 1 ? pal.ah : pal.ac; break;
      case M_CRYSTAL: base = t <= -1 ? pal.cd : (t === 0 ? pal.cm : (t === 1 ? pal.cm : pal.cl)); if (t === 1) base = lightenColor(pal.cm, 30); break;
      case M_ROCK: base = t <= -1 ? pal.rd : (t === 0 ? pal.rm : (t === 1 ? pal.rl : lightenColor(pal.rl, 24))); break;
      case M_MOSS: base = t >= 1 ? lightenColor(pal.mo, 28) : (t <= -1 ? darkenColor(pal.mo, 70) : pal.mo); break;
      case M_SNOW: base = t <= -1 ? darkenColor(pal.sn, 86) : pal.sn; break;
      case M_GLOW: base = t >= 2 ? lightenColor(pal.gl, 40) : (t === 1 ? pal.gl : darkenColor(pal.gl, 75)); break;
      case M_CAP: base = t <= -2 ? darkenColor(pal.ac, 60) : (t === -1 ? darkenColor(pal.ac, 80) : (t === 0 ? pal.ac : (t === 1 ? pal.ah : lightenColor(pal.ah, 20)))); break;
      case M_CACTUS: base = t <= -2 ? pal.ld : (t === -1 ? pal.lm : (t === 0 ? pal.ll : pal.lh)); break;
      default: base = 0; break;
    }
    return base;
  }

  function isShimmerMat(m) { return m === M_ACCENT || m === M_CRYSTAL || m === M_GLOW || m === M_SNOW; }

  // Rasterise canonical canvas into a size x size colour buffer (top-down), with outline. Returns {col, mat, sway, alpha}
  function rasterize(c, p) {
    const S = p.size;
    const pal = PALETTES[p.palette];
    const col = new Int32Array(S * S);
    const mat = new Uint8Array(S * S);
    const sway = new Uint8Array(S * S);
    for (let y = 0; y < S; y++) {
      const cy = ((y * U + (S >> 1)) / S) | 0;
      for (let x = 0; x < S; x++) {
        const cx = ((x * U + (S >> 1)) / S) | 0;
        const ci = cy * U + cx;
        const m = c.mat[ci];
        if (m === M_NONE) continue;
        const i = y * S + x;
        mat[i] = m; sway[i] = c.sway[ci];
        col[i] = materialColor(pal, m, c.tone[ci]);
      }
    }
    if (p.outline !== 2) {
      const src = mat.slice();
      const srcCol = col.slice();
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const i = y * S + x;
          if (src[i] !== M_NONE) continue;
          let nb = -1;
          if (x > 0 && src[i - 1] !== M_NONE) nb = i - 1;
          else if (x < S - 1 && src[i + 1] !== M_NONE) nb = i + 1;
          else if (y > 0 && src[i - S] !== M_NONE) nb = i - S;
          else if (y < S - 1 && src[i + S] !== M_NONE) nb = i + S;
          if (nb < 0) continue;
          mat[i] = 255; // outline marker
          sway[i] = sway[nb];
          col[i] = p.outline === 0 ? pal.o : darkenColor(srcCol[nb], 45);
        }
      }
    }
    return { col, mat, sway };
  }

  const SWAY_PHASE = [0, 1, 0, -1];
  const SHIMMER_PHASE = [0, 1, 2, 1];

  function generateStrip(rawParams) {
    const p = normalizeParams(rawParams);
    const S = p.size;
    const c = buildProp(p);
    const r = rasterize(c, p);
    const groundRow = (((GROUND) * S) / U) | 0; // first row below base
    const stripW = S * 4;
    const out = new Uint8Array(stripW * S * 4);
    const frames = [];
    for (let f = 0; f < 4; f++) {
      const fr = new Uint8Array(S * S * 4);
      const phase = SWAY_PHASE[f];
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          // inverse map: find source pixel
          let sx = x;
          if (phase !== 0 && p.wind !== 0 && c.flex !== 0) {
            // iterate: estimate shift from destination row (rows map identically)
            const h = groundRow - y;
            for (let it = 0; it < 2; it++) {
              if (sx < 0 || sx >= S) break;
              const si = y * S + sx;
              const sw = r.mat[si] === M_NONE ? 0 : r.sway[si];
              const amp = h > 0 ? rdiv(p.wind * c.flex * sw * h * h, groundRow * groundRow * 16) : 0;
              sx = x - phase * amp;
            }
          }
          if (sx < 0 || sx >= S) continue;
          const si = y * S + sx;
          if (r.mat[si] === M_NONE) continue;
          let rgb = r.col[si];
          if (isShimmerMat(r.mat[si]) || (p.archetype === 11 && r.mat[si] === 255)) {
            const hv = hash2D(sx, y, p.seed + 101) % 4;
            if (hv === SHIMMER_PHASE[f] && f !== 0) rgb = lightenColor(rgb, 48);
            else if (hv === SHIMMER_PHASE[f]) rgb = lightenColor(rgb, 20);
          }
          const di = (y * S + x) * 4;
          fr[di] = (rgb >>> 16) & 255; fr[di + 1] = (rgb >>> 8) & 255; fr[di + 2] = rgb & 255; fr[di + 3] = 255;
        }
      }
      frames.push(fr);
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const si = (y * S + x) * 4;
          const di = (y * stripW + f * S + x) * 4;
          out[di] = fr[si]; out[di + 1] = fr[si + 1]; out[di + 2] = fr[si + 2]; out[di + 3] = fr[si + 3];
        }
      }
    }
    return { params: p, width: stripW, height: S, cellSize: S, rgba: out, frames, baseHalfW: c.baseHalfW };
  }

  function generateShadow(rawParams) {
    const p = normalizeParams(rawParams);
    const S = p.size;
    const c = buildProp(p);
    const out = new Uint8Array(S * S * 4);
    if (!p.shadow) return { params: p, width: S, height: S, rgba: out };
    const groundRow = ((GROUND * S) / U) | 0;
    const cy = groundRow; // centre on the ground line
    let rx = rdiv(c.baseHalfW * S, U) + 2;
    if (rx > (S >> 1) - 1) rx = (S >> 1) - 1;
    let ry = rdiv(S, 16) + 1;
    const cx = S >> 1;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - cx, dy = y - cy;
        const v = rdiv(dx * dx * 1024, rx * rx) + rdiv(dy * dy * 1024, ry * ry);
        let a = 0;
        if (v <= 420) a = 120; else if (v <= 760) a = 84; else if (v <= 1024) a = 44;
        if (a === 0) continue;
        const i = (y * S + x) * 4;
        out[i] = 8; out[i + 1] = 12; out[i + 2] = 10; out[i + 3] = a;
      }
    }
    return { params: p, width: S, height: S, rgba: out };
  }

  function atlasVariant(p, i) {
    if (i === 0) return p;
    const subSeed = ((p.seed + Math.imul(i, 7919) + Math.imul(i + 1, 104729)) & 0x7fffffff);
    const rng = createRng(subSeed);
    return normalizeParams({
      archetype: p.archetype,
      palette: p.palette,
      density: clampInt(p.density + rng.range(-1, 1), 1, 4),
      trunk: clampInt(p.trunk + rng.range(-1, 1), 1, 4),
      extras: clampInt(p.extras + rng.range(-1, 1), 0, 3),
      wind: p.wind,
      outline: p.outline,
      size: p.size,
      shadow: p.shadow,
      seed: subSeed
    });
  }

  function generateAtlas(rawParams, count) {
    const p = normalizeParams(rawParams);
    const cols = count === 16 ? 4 : (count === 9 ? 3 : 2);
    const S = p.size;
    const W = cols * S;
    const out = new Uint8Array(W * W * 4);
    const shadow = new Uint8Array(W * W * 4);
    for (let i = 0; i < cols * cols; i++) {
      const vp = atlasVariant(p, i);
      const st = generateStrip(vp);
      const sh = generateShadow(vp);
      const ox = (i % cols) * S, oy = ((i / cols) | 0) * S;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const si = (y * S + x) * 4;
          const di = ((oy + y) * W + ox + x) * 4;
          // shadow underneath, prop composited on top
          let br = sh.rgba[si], bg = sh.rgba[si + 1], bb = sh.rgba[si + 2], ba = sh.rgba[si + 3];
          if (st.frames[0][si + 3] === 255) { br = st.frames[0][si]; bg = st.frames[0][si + 1]; bb = st.frames[0][si + 2]; ba = 255; }
          out[di] = br; out[di + 1] = bg; out[di + 2] = bb; out[di + 3] = ba;
          shadow[di] = sh.rgba[si]; shadow[di + 1] = sh.rgba[si + 1]; shadow[di + 2] = sh.rgba[si + 2]; shadow[di + 3] = sh.rgba[si + 3];
        }
      }
    }
    return { params: p, width: W, height: W, cols, count: cols * cols, cellSize: S, rgba: out, shadow };
  }

  function buildStripJson(rawParams, baseName) {
    const p = normalizeParams(rawParams);
    const sz = p.size;
    const prefix = baseName || 'sylvaloom_prop';
    const frames = {};
    for (let f = 0; f < 4; f++) {
      frames[prefix + '_' + FRAME_NAMES[f]] = { frame: { x: f * sz, y: 0, w: sz, h: sz }, pivot: { x: 0.5, y: 0.0 } };
    }
    return {
      meta: {
        app: 'SylvaLoom',
        version: VERSION,
        image: prefix + '_wind_strip.png',
        shadowImage: prefix + '_shadow.png',
        size: { w: sz * 4, h: sz },
        cellSize: sz,
        frameCount: 4,
        archetype: ARCHETYPES[p.archetype],
        palette: PALETTES[p.palette].name,
        wind: p.wind,
        shadow: p.shadow
      },
      frames
    };
  }

  function buildPresetJson(rawParams, name) {
    const p = normalizeParams(rawParams);
    return {
      format: 'sylvaloom-preset',
      version: VERSION,
      name: name || ARCHETYPES[p.archetype],
      params: p
    };
  }

  const API = {
    VERSION, ARCHETYPES, OUTLINE_MODES, FRAME_NAMES, VALID_SIZES, ATLAS_COUNTS, PALETTES, PRESETS,
    normalizeParams, defaultParams, generateStrip, generateShadow, generateAtlas, atlasVariant, buildStripJson, buildPresetJson
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  } else {
    root.SylvaLoomEngine = API;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
