// Generates the contact section's walking dog from src/assets/service-2.svg (props dropped), with a walk cycle.
// npm run dog                                  -> writes src/assets/dog-walk.svg and dog-return.svg
// POSE=0.3 OUT=x.svg node scripts/dog-rig.mjs  -> static pose at that phase of the cycle (for checking), DEBUG=1 marks joints
import fs from 'node:fs';
const ROOT = new URL('../src/assets/', import.meta.url).pathname;
const src = fs.readFileSync(ROOT + 'service-2.svg', 'utf8');
const d = src.match(/<path d="([^"]+)"/s)[1];
// split into subpaths with absolute starts (potrace: M/m, c, l, z)
const toks = d.match(/[MmCcLlZz]|-?\d*\.?\d+/g);
let i = 0,
  cx = 0,
  cy = 0,
  sx = 0,
  sy = 0,
  cmd = '',
  subs = [],
  cur;
const num = () => +toks[i++];
while (i < toks.length) {
  const t = toks[i];
  if (/[A-Za-z]/.test(t)) {
    cmd = t;
    i++;
    if (cmd === 'z' || cmd === 'Z') {
      cur.d += 'z';
      cx = sx;
      cy = sy;
      continue;
    }
  }
  if (cmd === 'M' || cmd === 'm') {
    const x = num(),
      y = num();
    if (cmd === 'm') {
      cx += x;
      cy += y;
    } else {
      cx = x;
      cy = y;
    }
    sx = cx;
    sy = cy;
    cur = { d: `M${cx} ${cy}`, p: [[cx, cy]] };
    subs.push(cur);
    cmd = cmd === 'm' ? 'l' : 'L';
  } else if (cmd === 'c') {
    const a = [num(), num(), num(), num(), num(), num()];
    cur.d += `c${a.join(' ')}`;
    cx += a[4];
    cy += a[5];
    cur.p.push([cx, cy]);
  } else {
    const x = num(),
      y = num();
    cur.d += `l${x} ${y}`;
    cx += x;
    cy += y;
    cur.p.push([cx, cy]);
  }
}
// 0 = the whole ink outline, 1..24 = white holes in it, 25..27 = the hip screw (ink disc + its holes); 28+ = props
const P = ks => ks.map(k => subs[k].d).join('');
const bottom = k => Math.max(...subs[k].p.map(q => 912 - q[1] / 10)); // viewBox coords: X = x/10, Y = 912 - y/10

// ---- rig. The ink is one shape, so a limb segment is redrawn from its holes: white fill + an ink-wide stroke outside.
// h = hip/shoulder, k = knee/elbow, a = ankle (viewBox coords, rest pose); u/l/f = holes of upper, lower, foot;
// xc = where the foot is mid-stance; bend = which way the knee points (+1 back, -1 forward); ph = phase in the cycle.
// Lateral-sequence walk: near hind, near front, far hind, far front, a quarter cycle apart.
const LEGS = {
  rb: { h: [1150, 455], k: [1094, 652], a: [1082, 815], u: [9], l: [18], f: [24], xc: 1135, bend: -1, ph: 0.5, far: 1 },
  fb: { h: [838, 525], k: [872, 686], a: [888, 819], u: [11], l: [19], f: [23], xc: 842, bend: 1, ph: 0.75, far: 1 },
  ra: {
    h: [1248, 400],
    k: [1256, 586],
    a: [1268, 797],
    u: [4, 5],
    l: [12, 13],
    f: [22],
    xc: 1250,
    bend: -1,
    ph: 0,
    extra: [25, 26, 27],
  },
  fa: { h: [805, 470], k: [722, 623], a: [630, 781], u: [7, 10], l: [16, 17], f: [21], xc: 775, bend: 1, ph: 0.25 },
};
const T = +(process.env.T ?? 0.9); // s per cycle
const S = +(process.env.S ?? 180); // stance length = ground covered per cycle * DUTY
const DUTY = 0.65,
  LIFT = 34,
  TOE = 16,
  BOB = 5,
  N = 20,
  GROUND = 866,
  INK = 190;
export const SPEED = S / (DUTY * T); // viewBox units per second; ContactDog.astro: walk distance / time must match

const hyp = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
  ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const deg = r => {
  let x = (r * 180) / Math.PI;
  while (x > 180) x -= 360;
  while (x <= -180) x += 360;
  return x;
};
for (const L of Object.values(LEGS)) {
  L.l1 = hyp(L.h, L.k);
  L.l2 = hyp(L.k, L.a);
  L.r1 = ang(L.h, L.k);
  L.r2 = ang(L.k, L.a);
  L.sole = bottom(L.f[0]) + 9 - L.a[1]; // ankle height over the ground
  // lowest the hip may sit so the leg still reaches both ends of the stance
  const far = Math.max(Math.abs(L.xc - S / 2 - L.h[0]), Math.abs(L.xc + S / 2 - L.h[0]));
  L.maxG = L.h[1] + Math.sqrt((0.995 * (L.l1 + L.l2)) ** 2 - far ** 2) + L.sole;
}
const G = Math.min(...Object.values(LEGS).map(L => L.maxG)) - BOB; // ground level in the dog's own coords
const DROP = GROUND - G; // so the dog is lowered by this much
const bob = t => BOB * Math.cos(4 * Math.PI * t); // twice per cycle
// joint angles (deg, relative to parent) at cycle time t in 0..1
function pose(L, t) {
  const u = (((t + L.ph) % 1) + 1) % 1;
  let x,
    lift = 0,
    toe = 0;
  if (u < DUTY)
    x = L.xc - S / 2 + S * (u / DUTY); // stance: foot goes back at ground speed
  else {
    const v = (u - DUTY) / (1 - DUTY);
    x = L.xc + S / 2 - S * (v - Math.sin(2 * Math.PI * v) / (2 * Math.PI));
    lift = LIFT * Math.sin(Math.PI * v) ** 1.5;
    toe = -TOE * Math.sin(Math.PI * v) * (1 - v) * 2;
  } // swing: lift, carry forward, toes hang
  const A = [x, G - L.sole - lift - bob(t)];
  const dist = Math.min(hyp(L.h, A), 0.999 * (L.l1 + L.l2));
  const al = Math.acos((L.l1 ** 2 + dist ** 2 - L.l2 ** 2) / (2 * L.l1 * dist));
  let best;
  for (const s of [1, -1]) {
    const t1 = ang(L.h, A) + s * al;
    const K = [L.h[0] + L.l1 * Math.cos(t1), L.h[1] + L.l1 * Math.sin(t1)];
    if (!best || (K[0] - best.K[0]) * L.bend > 0) best = { t1, K };
  }
  const a1 = deg(best.t1 - L.r1),
    a2 = deg(ang(best.K, A) - L.r2);
  return [a1, a2 - a1, toe - a2];
}

// ---- output
const POSE = process.env.POSE,
  f1 = n => +n.toFixed(1);
const F = 'transform="translate(0 912) scale(.1 -.1)"';
const seg = ks => `<path class="s" ${F} d="${P(ks)}"/>`;
let css = '',
  limbs = { far: '', near: '' };
for (const [name, L] of Object.entries(LEGS)) {
  const piv = [L.h, L.k, L.a],
    tr = [0, 1, 2].map(j => (POSE != null ? ` transform="rotate(${f1(pose(L, +POSE)[j])})"` : ''));
  limbs[L.far ? 'far' : 'near'] +=
    `<g id="${name}1"${tr[0]}>${seg(L.u)}${L.extra ? `<path ${F} d="${P(L.extra)}"/>` : ''}<g id="${name}2"${tr[1]}>${seg(L.l)}<g id="${name}3"${tr[2]}>${seg(L.f)}</g></g></g>`;
  for (const j of [0, 1, 2]) {
    css += `#${name}${j + 1}{transform-origin:${piv[j][0]}px ${piv[j][1]}px;animation-name:${name}${j + 1}}@keyframes ${name}${j + 1}{`;
    for (let n = 0; n <= N; n++) css += `${(n * 100) / N}%{transform:rotate(${f1(pose(L, n / N)[j])}deg)}`;
    css += '}';
  }
}
css +=
  '@keyframes bob{' +
  Array.from({ length: N + 1 }, (_, n) => `${(n * 100) / N}%{transform:translateY(${f1(DROP + bob(n / N))}px)}`).join(
    '',
  ) +
  '}';
const limbHoles = Object.values(LEGS).flatMap(L => [...L.u, ...L.l, ...L.f]);
const style = `.s{fill:#fff;stroke:#000;stroke-width:${INK};stroke-linejoin:round;paint-order:stroke}
[id]{transform-box:view-box;animation:${T}s linear infinite}
.env{transform-origin:392px 785px;animation:nod ${T / 2}s ease-in-out infinite alternate}
@keyframes nod{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
${css}
@media (prefers-reduced-motion:reduce){[id],.env{animation:none}}
.env rect{fill:#fff;stroke:#000;stroke-width:9}.env path{fill:none;stroke:#000;stroke-width:9;stroke-linejoin:round;stroke-linecap:round}.env circle{fill:#185ef7}`;
// NOENV=1: no letter (the way back); MIRROR=1: flipped, so the dog walks right
const NOENV = !!process.env.NOENV,
  MIRROR = !!process.env.MIRROR;
const EX = process.env.EX ?? 318,
  EY = process.env.EY ?? 778,
  ER = process.env.ER ?? -16;
const env = `<g transform="translate(0 ${f1(-DROP)})"><g class="env"><g transform="translate(${EX} ${EY}) rotate(${ER})"><rect x="-78" y="-52" width="156" height="104" rx="10"/><path d="M-72 -44l72 52 72-52"/><circle cx="0" cy="10" r="13"/></g></g></g>`;
const dbg = process.env.DEBUG
  ? Object.values(LEGS)
      .map(L => [L.h, L.k, L.a].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="red"/>`).join(''))
      .join('') + `<path d="M230 ${GROUND - DROP}h1143" stroke="red" stroke-width="2"/>`
  : '';
const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="230 33 1143 843"><style>${style}</style>
<!-- generated (scripts/dog-rig.mjs) from service-2.svg without its props. The drawing is one ink outline, so the body is that
     outline with the legs masked out, and each leg segment is redrawn from its white holes and turned at its joint. -->
<defs><path id="d" ${F} d="${P([...Array(25).keys()])}"/>
<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="1500" height="1000"><rect width="1500" height="1000" fill="#fff"/><path ${F} d="${P(limbHoles)}" stroke="#000" stroke-width="${INK + 60}"/></mask></defs>
${MIRROR ? '<g transform="translate(1603 0) scale(-1 1)">' : ''}<g id="dog"${POSE != null ? ` transform="translate(0 ${f1(DROP + bob(+POSE))})"` : ''} style="animation-name:bob">
${NOENV ? '' : env}
${limbs.far}
<path ${F} fill="#fff" d="${P([2, 3, 8, 14, 15, 20])}"/><use href="#d" mask="url(#m)"/>
${limbs.near}${dbg}
</g>${MIRROR ? '</g>' : ''}
</svg>
`;
fs.writeFileSync(
  process.env.OUT ?? ROOT + 'dog-walk.svg',
  POSE != null ? out.replace(/animation[^;}"]*[;}"]/g, m => (m.endsWith('}') ? '}' : m.endsWith('"') ? '"' : '')) : out,
);
console.log(
  (out.length / 1024).toFixed(1) + ' KB',
  'speed',
  SPEED.toFixed(0),
  'units/s; drop',
  DROP.toFixed(1),
  Object.entries(LEGS)
    .map(([n, L]) => n + ':' + L.maxG.toFixed(0))
    .join(' '),
);
