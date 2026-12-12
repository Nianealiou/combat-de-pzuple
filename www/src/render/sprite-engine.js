'use strict';
/* =====================================================================
   SPRITE ENGINE — Sprite Sheets (SPR) + Sprites Modulaires Semi-3D (MOD_SPR)
   Couches : corps, tête, yeux, coiffure, haut, bas, chaussures, accessoires, armes.
   Si aucun sprite modulaire ou sprite sheet n'est présent, bascule sur drawPuppet().
   ===================================================================== */
const SPR = {};
const MOD_SPR = {
  loaded: false,
  bodies: {},
  heads: {},
  eyes: {},
  hair: {},
  tops: {},
  bottoms: {},
  shoes: {},
  accessories: {},
  weapons: {}
};
const _tintCache = new Map();

const ANIM_FALLBACK = {
  idle: ['idle'],
  walk: ['walk', 'idle'],
  jump: ['jump', 'idle'],
  crouch: ['crouch', 'block', 'idle'],
  block: ['block', 'idle'],
  punch: ['punch', 'idle'],
  kick: ['kick', 'punch', 'idle'],
  sweep: ['sweep', 'kick', 'crouch', 'idle'],
  special: ['special', 'punch', 'idle'],
  grab: ['grab', 'punch', 'idle'],
  brk: ['brk', 'punch', 'idle'],
  combo: ['combo', 'special', 'kick', 'punch', 'idle'],
  lpunch: ['lpunch', 'punch', 'idle'],
  upper: ['upper', 'punch', 'idle'],
  bkick: ['bkick', 'kick', 'idle'],
  clinch: ['clinch', 'grab', 'punch', 'idle'],
  gsp: ['gsp', 'grab', 'special', 'punch', 'idle'],
  ult: ['ult', 'special', 'punch', 'idle'],
  held: ['held', 'hit', 'idle'],
  run: ['run', 'walk', 'idle'],
  ultrush: ['run', 'ult', 'punch', 'idle'],
  dodge: ['dodge', 'walk', 'idle'],
  hit: ['hit', 'idle'],
  down: ['down', 'hit', 'idle'],
  ko: ['ko', 'down', 'hit', 'idle'],
  win: ['win', 'idle']
};

function loadSprites() {
  const el = document.getElementById('sprites');
  if (el) {
    let data = {};
    try { data = JSON.parse(el.textContent || '{}'); } catch (e) { data = {}; }
    for (const id in data) {
      if (!FIGHTERS[id]) continue;
      const p = data[id], o = { stand: p.stand || 0.8, feet: p.feet || 0.94, anims: {} };
      for (const k in p.anims) {
        const a = p.anims[k], img = new Image();
        img.onload = () => { if (window.__refreshPortraits) window.__refreshPortraits(); };
        img.src = a.src;
        o.anims[k] = { img, n: a.n || 1, cols: a.cols || 2, rows: a.rows || 2, fps: a.fps || 8, ax: a.ax == null ? 0.5 : a.ax };
      }
      SPR[id] = o;
    }
  }
  loadModularSprites();
}

function loadModularSprites() {
  if (typeof fetch !== 'function') return;
  fetch('assets/sprites/manifest.json')
    .then(r => r.ok ? r.json() : null)
    .then(manifest => {
      if (!manifest) return;
      ['bodies', 'heads', 'eyes', 'hair', 'tops', 'bottoms', 'shoes', 'accessories', 'weapons'].forEach(cat => {
        const group = manifest[cat] || {};
        for (const key in group) {
          const item = group[key];
          const entry = {
            stand: item.stand || 0.8,
            feet: item.feet || 0.94,
            tintable: item.tintable !== false,
            zBehind: !!item.zBehind,
            anims: {}
          };
          for (const animName in (item.anims || {})) {
            const a = item.anims[animName];
            const img = new Image();
            img.onload = () => { if (window.__refreshPortraits) window.__refreshPortraits(); };
            img.src = 'assets/sprites/' + a.src;
            entry.anims[animName] = {
              img, start: a.start || 0, n: a.n || 1, cols: a.cols || 4, rows: a.rows || 1, fps: a.fps || 8, ax: a.ax == null ? 0.5 : a.ax
            };
          }
          MOD_SPR[cat][key] = entry;
        }
      });
      MOD_SPR.loaded = true;
    })
    .catch(() => { /* mode hors-ligne ou sans manifeste : fallback silencieux sur drawPuppet */ });
}

const okImg = an => {
  if (!an) return false;
  if (an.__ok) return true;
  if (an.img.complete && an.img.naturalWidth > 0) { an.__ok = true; return true; }
  return false;
};

function spriteReady(id) {
  const P = SPR[id];
  return !!(P && okImg(P.anims.idle));
}

function modularBodyKey(d) {
  if (d.did === 'alien' || d.did === 'alien2' || d.did === 'alien3') return d.did;
  const sex = (d.look && d.look.f) ? 'female' : 'male';
  if ((d.bulk || 1) >= 1.35) return sex + '_sumo';
  const mus = (d.look && d.look.muscle) || 'athletic';
  if (MOD_SPR.bodies[sex + '_' + mus]) return sex + '_' + mus;
  return sex + '_athletic';
}

function modularReady(a) {
  const bk = modularBodyKey(a.d);
  const body = MOD_SPR.bodies[bk] || MOD_SPR.bodies.male_athletic || MOD_SPR.bodies.male_standard;
  return !!(body && okImg(body.anims.idle));
}

function atkTotal(A) {
  const p = A.p, T = A.kind === 'special' ? p.type : null;
  if (T === 'flurry') return p.hits[p.hits.length - 1] + p.re;
  if (T === 'leap') return p.su + 0.6 + p.re;
  return p.su + (p.ac || 0) + p.re;
}

function resolveAnimState(a) {
  let want = 'idle', mode = 'loop', prog = 0;
  const air = a.y < GROUND - 1;
  if (a.st === 'free') {
    if (air) { want = 'jump'; mode = 'prog'; prog = clamp((a.vy + 750) / 1500, 0, 0.999); }
    else if (a.blocking) want = 'block';
    else if (a.crouching) want = 'crouch';
    else if (a.running) want = 'run';
    else if (Math.abs(a.vx) > 20) want = 'walk';
  } else if (a.st === 'atk') { want = a.atk.kind === 'special' ? 'special' : a.atk.kind; mode = 'prog'; prog = clamp(a.atk.t / atkTotal(a.atk), 0, 0.999); }
  else if (a.st === 'dodge') { want = 'dodge'; mode = 'prog'; prog = clamp(1 - (a.dodgeT || 0) / (a.dodgeDur || 0.3), 0, 0.999); }
  else if (a.st === 'held') want = 'held';
  else if (a.st === 'hit') { want = 'hit'; mode = 'prog'; prog = clamp(a.stT / Math.max(0.1, a.stun), 0, 0.999); }
  else if (a.st === 'down' || a.st === 'ko') { want = a.st; mode = 'prog'; prog = a.air ? Math.min(0.45, a.stT * 1.2) : 0.5 + Math.min(0.49, a.lie * 0.7); }
  else if (a.st === 'win') want = 'win';
  return { want, mode, prog };
}

function chooseSpriteFromPack(a, P) {
  const { want, mode, prog } = resolveAnimState(a);
  let name = null;
  for (const n of (ANIM_FALLBACK[want] || ['idle'])) {
    if (okImg(P.anims[n])) { name = n; break; }
  }
  if (!name) return null;
  const an = P.anims[name];
  const idx = (an.start || 0) + (mode === 'prog' ? Math.min(an.n - 1, Math.floor(prog * an.n)) : Math.floor(a.anim * an.fps) % an.n);
  return { name, an, idx, prog, fallback: name !== want && want !== 'idle' };
}

function chooseSprite(a, P) {
  return chooseSpriteFromPack(a, P);
}

/* Recoloration dynamique d'une planche de sprite neutre (semi-3D niveaux de gris -> couleur cible) */
function getTintedImage(img, col) {
  if (!col || col === '#ffffff' || col === 'none') return img;
  const key = img.src + '|' + col;
  let cached = _tintCache.get(key);
  if (cached) return cached;
  const off = document.createElement('canvas');
  off.width = img.naturalWidth;
  off.height = img.naturalHeight;
  const oc = off.getContext('2d');
  oc.drawImage(img, 0, 0);
  oc.globalCompositeOperation = 'multiply';
  oc.fillStyle = col;
  oc.fillRect(0, 0, off.width, off.height);
  oc.globalCompositeOperation = 'destination-in';
  oc.drawImage(img, 0, 0);
  if (_tintCache.size > 240) _tintCache.clear();
  _tintCache.set(key, off);
  return off;
}

function drawSpriteLayer(c, pack, a, col) {
  if (!pack) return;
  const ch = chooseSpriteFromPack(a, pack);
  if (!ch) return;
  const an = ch.an, i = ch.idx, colIdx = i % an.cols, rowIdx = Math.floor(i / an.cols);
  const sw = an.img.naturalWidth / an.cols, sh = an.img.naturalHeight / an.rows;
  const u = 120 / (sh * (pack.stand || 0.8));
  const srcImg = (pack.tintable && col) ? getTintedImage(an.img, col) : an.img;
  c.drawImage(srcImg, colIdx * sw, rowIdx * sh, sw, sh, -an.ax * sw * u, -sh * u * (pack.feet || 0.94), sw * u, sh * u);
}

function drawAuras(c, a) {
  const d = a.d;
  if (d.boss) { c.fillStyle = 'rgba(139,92,246,.22)'; c.beginPath(); c.ellipse(0, -70, 46, 84, 0, 0, 7); c.fill(); }
  if (a.st === 'atk' && a.atk.p.col && a.atk.kind !== 'punch' && a.atk.kind !== 'kick' && a.atk.kind !== 'sweep') {
    const A = a.atk, g = clamp(A.t / (A.p.su || 0.2), 0, 1), act = A.t >= A.p.su ? 1 : 0;
    c.fillStyle = rgba(A.p.col, 0.18 + 0.22 * g + 0.12 * act);
    c.beginPath(); c.ellipse(0, -64, 34 + 18 * g + 10 * act, 70 + 10 * g, 0, 0, 7); c.fill();
  }
  if (a.buff) { const pu = 0.5 + 0.5 * Math.sin(a.anim * 8); c.fillStyle = rgba(a.buff.col, 0.16 + 0.12 * pu); c.beginPath(); c.ellipse(0, -64, 40 + 6 * pu, 78, 0, 0, 7); c.fill(); }
  if (a.charge > 0) { c.strokeStyle = rgba('#ffd166', 0.3 + 0.5 * a.charge); c.lineWidth = 3 + 3 * a.charge; c.beginPath(); c.ellipse(0, -64, 26 + 18 * a.charge, 68, 0, 0, 7); c.stroke(); }
  if (a.slowT > 0) { c.fillStyle = 'rgba(168,218,220,.28)'; c.beginPath(); c.ellipse(0, -62, 36, 76, 0, 0, 7); c.fill(); }
  if (a.revBlinkT > 0 && Math.floor(a.revBlinkT * 8) % 2) {
    const rc = (d.sp && d.sp.col) || (d.look && d.look.accent) || '#ffffff';
    c.fillStyle = rgba(rc, 0.26); c.beginPath(); c.ellipse(0, -64, 46, 86, 0, 0, 7); c.fill();
    c.strokeStyle = rgba(rc, 0.6); c.lineWidth = 2.6; c.beginPath(); c.ellipse(0, -64, 46, 86, 0, 0, 7); c.stroke();
  }
}

function drawModularFighter(c, a) {
  const d = a.d, L = d.look, s = d.h / 120, hgt = Math.max(0, GROUND - a.y);
  const bk = modularBodyKey(d);
  const body = MOD_SPR.bodies[bk] || MOD_SPR.bodies.male_athletic || MOD_SPR.bodies.male_standard;
  if (!window.__noShadow) {
    c.fillStyle = 'rgba(0,0,0,' + (0.32 * Math.max(0, 1 - hgt / 220)) + ')';
    c.beginPath(); c.ellipse(a.x, GROUND + 3, d.w * 0.55, 7, 0, 0, 7); c.fill();
  }
  c.save();
  if (a.inv > 0 && Math.floor(a.inv * 20) % 2) c.globalAlpha = 0.5;
  const sx = a.f * s * (0.85 + (d.bulk || 1) * 0.15);
  c.translate(a.x, a.y - (a.hover || 0)); c.scale(sx, s);
  drawAuras(c, a);
  if ((a.st === 'down' || a.st === 'ko') && !okImg(body.anims[a.st])) c.rotate(a.rot);

  // Ordre des couches semi-3D de profil :
  const hairPack = MOD_SPR.hair[L.hs];
  if (hairPack && hairPack.zBehind) drawSpriteLayer(c, hairPack, a, L.hair);
  drawSpriteLayer(c, body, a, L.skin);

  if (L.headType && MOD_SPR.heads[L.headType]) drawSpriteLayer(c, MOD_SPR.heads[L.headType], a, L.skin);
  if (L.eyeStyle && MOD_SPR.eyes[L.eyeStyle]) drawSpriteLayer(c, MOD_SPR.eyes[L.eyeStyle], a, L.eyeColor || '#111111');
  if (L.shoes && L.shoes !== 'barefoot' && MOD_SPR.shoes[L.shoes]) drawSpriteLayer(c, MOD_SPR.shoes[L.shoes], a, L.feet);

  const botKey = L.legs || 'short';
  if (MOD_SPR.bottoms[botKey]) drawSpriteLayer(c, MOD_SPR.bottoms[botKey], a, L.bottom);

  const topKey = L.topStyle && L.topStyle !== 'none' ? L.topStyle : (L.top ? 'tunic' : (L.f ? 'crop' : null));
  if (topKey && MOD_SPR.tops[topKey]) drawSpriteLayer(c, MOD_SPR.tops[topKey], a, L.top || L.topF || L.accent);

  if (L.belt && MOD_SPR.accessories.belt) drawSpriteLayer(c, MOD_SPR.accessories.belt, a, L.belt);
  if (L.glove && MOD_SPR.accessories.glove) drawSpriteLayer(c, MOD_SPR.accessories.glove, a, L.glove);
  if (L.beads && MOD_SPR.accessories.beads) drawSpriteLayer(c, MOD_SPR.accessories.beads, a, L.beads);
  if (hairPack && !hairPack.zBehind && L.hs !== 'bald') drawSpriteLayer(c, hairPack, a, L.hair);
  if (L.facialHair && L.facialHair !== 'none' && MOD_SPR.accessories['facial_' + L.facialHair]) {
    drawSpriteLayer(c, MOD_SPR.accessories['facial_' + L.facialHair], a, L.hair);
  }
  if (L.band && MOD_SPR.accessories.band) drawSpriteLayer(c, MOD_SPR.accessories.band, a, L.band);
  if (L.hat && MOD_SPR.accessories['hat_' + L.hat]) drawSpriteLayer(c, MOD_SPR.accessories['hat_' + L.hat], a, L.hatc || L.accent);
  if (L.mask && MOD_SPR.accessories.mask) drawSpriteLayer(c, MOD_SPR.accessories.mask, a, L.mask);
  if (L.weapon && L.weapon !== 'none' && MOD_SPR.weapons[L.weapon]) drawSpriteLayer(c, MOD_SPR.weapons[L.weapon], a, L.weaponCol || null);

  if (a.blockFlash > 0) { c.strokeStyle = 'rgba(159,232,255,.85)'; c.lineWidth = 4; c.beginPath(); c.arc(20, -80, 48, -1, 1); c.stroke(); }
  c.restore();
}

function drawSpriteFighter(c, a) {
  const d = a.d, P = SPR[a.id], s = d.h / 120, hgt = Math.max(0, GROUND - a.y), ch = chooseSprite(a, P);
  if (!ch) { drawPuppet(c, a); return; }
  const lyingFB = (a.st === 'down' || a.st === 'ko') && ch.name !== 'down' && ch.name !== 'ko';
  const lie = Math.min(1, Math.abs(a.rot) / (Math.PI / 2));
  if (!window.__noShadow) {
    c.fillStyle = 'rgba(0,0,0,' + (0.32 * Math.max(0, 1 - hgt / 220)) + ')';
    c.beginPath(); c.ellipse(a.x, GROUND + 3, d.w * (0.55 + (lyingFB ? lie * 0.5 : 0)), 7, 0, 0, 7); c.fill();
  }
  c.save();
  if (a.inv > 0 && Math.floor(a.inv * 20) % 2) c.globalAlpha = 0.5;
  c.translate(a.x, a.y - (a.hover || 0) - (lyingFB ? lie * 10 : 0)); c.scale(a.f * s, s);
  drawAuras(c, a);
  if (lyingFB) c.rotate(a.rot);
  const an = ch.an, i = ch.idx, col = i % an.cols, row = Math.floor(i / an.cols);
  const sw = an.img.naturalWidth / an.cols, sh = an.img.naturalHeight / an.rows, u = 120 / (sh * P.stand);
  c.drawImage(an.img, col * sw, row * sh, sw, sh, -an.ax * sw * u, -sh * u * P.feet, sw * u, sh * u);
  if (a.blockFlash > 0) { c.strokeStyle = 'rgba(159,232,255,.85)'; c.lineWidth = 4; c.beginPath(); c.arc(20, -80, 48, -1, 1); c.stroke(); }
  c.restore();
}

function drawFighter(c, a) {
  if (spriteReady(a.id)) drawSpriteFighter(c, a);
  else if (modularReady(a)) drawModularFighter(c, a);
  else drawPuppet(c, a);
}
