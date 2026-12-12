'use strict';
/* ---------- Mes champions (créés par le joueur, sauvegardés dans le téléphone) ---------- */
const CUSTOM_KEY = 'cdp_custom';

function loadCustom() {
  for (const k of Object.keys(FIGHTERS)) if (k.startsWith('custom_')) delete FIGHTERS[k];
  let arr = [];
  try { arr = JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[]'); } catch (e) { arr = []; }
  arr.forEach((c, i) => {
    try { FIGHTERS['custom_' + i] = buildCustom(c, 'custom_' + i); } catch (e) {}
  });
  return arr;
}

function buildCustom(c, id) {
  const d0 = DISC[c.base] || DISC.evala;
  const cn = COUNTRIES[c.country] || COUNTRIES.togo;
  const techDisc = DISC[c.tech] || d0;
  const f = buildFighter(id, c.base, {
    name: c.name || 'Champion',
    g: c.g || 'm',
    arch: c.arch || 'vif',
    country: c.country,
    sp: techDisc.sp,
    story: 'Ton champion : il combat pour ' + cn.name + ' avec le style « ' + d0.disc + ' » et la technique « ' + techDisc.sp.name + ' ».'
  });

  const heightMul = clamp(Number(c.height) || 1, 0.85, 1.15);
  const bulkMul = clamp(Number(c.bulk) || d0.bulk || 1, 0.82, 1.6);
  f.h = Math.round(d0.h * heightMul);
  f.head = +(d0.head * (0.92 + heightMul * 0.08)).toFixed(1);
  f.bulk = bulkMul;
  f.w = Math.round(d0.w * (0.72 + bulkMul * 0.28));

  const isFem = c.g === 'f';
  const topStyle = c.topStyle || (c.top ? 'tunic' : (isFem ? 'crop' : 'none'));
  const resolvedTop = topStyle === 'none' ? null : (c.top || d0.look.top || d0.look.topF || d0.look.accent || '#c0282d');

  f.look = Object.assign({}, d0.look, {
    f: isFem,
    skin: c.skin || d0.look.skin,
    hair: c.hairColor || d0.look.hair || '#111111',
    hs: c.hs || 'short',
    muscle: c.muscle || 'athletic',
    headType: c.headType || 'oval',
    eyeStyle: c.eyeStyle || 'normal',
    eyeColor: c.eyeColor || '#111111',
    facialHair: isFem ? 'none' : (c.facialHair || 'none'),
    facePaint: c.facePaint || 'none',
    topStyle,
    top: topStyle === 'crop' ? null : resolvedTop,
    topF: topStyle === 'crop' ? resolvedTop : (isFem ? resolvedTop : null),
    legs: c.legs || d0.look.legs || 'short',
    bottom: c.bottom || d0.look.bottom || '#1f6f8b',
    belt: c.belt === undefined ? (d0.look.belt || null) : c.belt,
    shoes: c.shoes || 'barefoot',
    feet: c.feet || '#2b241d',
    hat: c.hat || null,
    hatc: c.hatc || c.accent || '#e9c46a',
    band: c.band || null,
    mask: c.mask || null,
    beads: c.beads || null,
    glove: c.glove || null,
    weapon: c.weapon || null,
    weaponCol: c.weaponCol || '#8a6238',
    accent: c.belt || resolvedTop || c.bottom || d0.look.accent
  });

  if (c.facePaint === 'stripes' || c.facePaint === 'warpaint') {
    f.look.paint = c.paintCol || f.look.accent || '#f4ecd8';
  } else {
    delete f.look.paint;
  }

  f.custom = true;
  f.cid = c.country;
  return f;
}

function saveCustom(arr) {
  try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(arr.slice(0, 8))); } catch (e) {}
}
