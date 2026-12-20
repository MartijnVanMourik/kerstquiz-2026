import { sorteer, tijdstip } from './regels.js';
// Alle tekeningen: de vier kerstmannen, het landschap en het lichtsnoer.

export const TEAMSTIJL = {
  rood:  { naam: 'Team Arrenslee', kleur: '#d8323c', donker: '#9c1f2a', voertuig: 'slee' },
  groen: { naam: 'Team Bakfiets',  kleur: '#1f9d63', donker: '#116a41', voertuig: 'bakfiets' },
  blauw: { naam: 'Team Schaatsen', kleur: '#2f8fd8', donker: '#1b629a', voertuig: 'schaatsen' },
  paars: { naam: 'Team Step',      kleur: '#9a5bd0', donker: '#6b3a98', voertuig: 'step' },
};

const INKT = '#16264a';
const VOERTUIG = {
  slee: `<path d="M14 96h74c12 0 18-6 18-16" fill="none" stroke="#f3c969" stroke-width="5" stroke-linecap="round"/>
    <path d="M34 96V84M76 96V84" stroke="#f3c969" stroke-width="4"/>
    <path d="M18 58c2 18 8 27 20 27h46c9 0 14-7 14-18-10 5-18 5-27 5H46c-9 0-14-5-16-15z" fill="#7a3b22"/>
    <path d="M18 58c2 18 8 27 20 27" fill="none" stroke="#f3c969" stroke-width="4" stroke-linecap="round"/>`,
  bakfiets: `<circle cx="24" cy="86" r="13" fill="none" stroke="${INKT}" stroke-width="4"/><circle cx="94" cy="87" r="11" fill="none" stroke="${INKT}" stroke-width="4"/>
    <path d="M24 86l22-18h20M46 68l10 18H24" fill="none" stroke="#f3c969" stroke-width="4" stroke-linejoin="round"/>
    <path d="M68 60h44l-6 24H76z" fill="#b0713c"/><path d="M71 70h38" stroke="#8a5426" stroke-width="3"/>
    <rect x="78" y="46" width="15" height="14" rx="2" fill="#f3c969"/><path d="M85 46v14" stroke="#d8323c" stroke-width="3"/><rect x="95" y="50" width="11" height="10" rx="2" fill="#e8f0f7"/>`,
  schaatsen: `<path d="M22 99h24l5-4M62 99h24l5-4" fill="none" stroke="#6d82ab" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M52 74L32 90M60 74l14 16" stroke="${INKT}" stroke-width="11" stroke-linecap="round"/>
    <path d="M27 92h15M69 92h15" stroke="${INKT}" stroke-width="8" stroke-linecap="round"/>`,
  step: `<circle cx="28" cy="91" r="8" fill="${INKT}"/><circle cx="94" cy="91" r="8" fill="${INKT}"/><circle cx="28" cy="91" r="3" fill="#f3c969"/><circle cx="94" cy="91" r="3" fill="#f3c969"/>
    <path d="M28 87h56l8-38M84 48h14" fill="none" stroke="#f3c969" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M54 72v12M62 72l3 12" stroke="${INKT}" stroke-width="10" stroke-linecap="round"/>`,
};

// Een kerstman van opzij, 120 bij 104.
export function kerstman(teamId, extra = '') {
  const s = TEAMSTIJL[teamId];
  const zak = s.voertuig === 'schaatsen' || s.voertuig === 'step' ? '' :
    '<path d="M22 60c-9-14 0-31 13-31 9 0 15 9 13 20l-5 16z" fill="#c79a5d"/><path d="M30 31l8-5 4 6" fill="none" stroke="#8a5426" stroke-width="3" stroke-linecap="round"/>';
  return `<svg class="kerstman" viewBox="0 0 120 104" ${extra} aria-hidden="true">
    ${s.voertuig === 'step' || s.voertuig === 'schaatsen' ? VOERTUIG[s.voertuig] : ''}
    ${zak}
    <path d="M42 78c-5-22 1-41 17-41s21 18 16 41z" fill="${s.kleur}"/>
    <path d="M41 73h35v8H41z" fill="#fff"/>
    <path d="M46 62h31" stroke="${INKT}" stroke-width="6"/><rect x="62" y="58" width="8" height="8" rx="1.5" fill="#f3c969"/>
    <circle cx="64" cy="28" r="12" fill="#f2c3a2"/>
    <path d="M54 27c-3 16 5 24 14 22 8-2 11-9 10-16-3 3-7 2-9 0-5 3-11 0-15-6z" fill="#fff"/>
    <circle cx="76" cy="27" r="3.4" fill="#e58f7c"/><circle cx="69" cy="24" r="1.7" fill="${INKT}"/>
    <path d="M52 20C50 6 62 1 70 7c4 3 6 8 7 12z" fill="${s.kleur}"/>
    <path d="M56 6C44 2 36 9 35 17" fill="none" stroke="${s.kleur}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="34" cy="20" r="5" fill="#fff"/>
    <path d="M51 20h27" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
    ${s.voertuig === 'slee' || s.voertuig === 'bakfiets' ? VOERTUIG[s.voertuig] : ''}
    <path d="M58 48c4 8 12 10 ${s.voertuig === 'schaatsen' ? '24 2' : '25 5'}" fill="none" stroke="${s.donker}" stroke-width="9" stroke-linecap="round"/>
    <circle cx="${s.voertuig === 'schaatsen' ? 83 : 84}" cy="${s.voertuig === 'schaatsen' ? 50 : 53}" r="5" fill="#fff"/>
  </svg>`;
}

// Besneeuwde polder met dijk, molens en rechts de verlichte stolpboerderij.
export function landschap() {
  const ster = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  let sterren = '';
  for (let i = 0; i < 46; i++) sterren += ster((i * 397) % 1920, (i * 61) % 84, 1 + (i % 3) * 0.6);
  const molen = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#2a3d6b">
    <path d="M-13 0l5-46H8l5 46z"/><path d="M-9-46Q0-60 9-46z"/>
    <g stroke="#2a3d6b" stroke-width="3"><path d="M-34-82L34-18M34-82L-34-18"/></g></g>`;
  const knot = (x, y) => `<g transform="translate(${x} ${y})" stroke="#2a3d6b" stroke-linecap="round"><path d="M0 0V-22" stroke-width="7"/><path d="M0-22L-9-40M0-22L-3-44M0-22L4-44M0-22L11-38" stroke-width="2.5"/></g>`;
  return `<svg class="landschap" viewBox="0 0 1920 260" preserveAspectRatio="none" aria-hidden="true">
    <g fill="#dfe9f5" opacity=".75">${sterren}</g>
    <path d="M0 118h1920v60H0z" fill="#3b4f80"/>
    ${molen(250, 120, 1)}${molen(760, 119, .72)}${molen(1290, 119, .6)}
    ${[70, 130, 480, 545, 610, 930, 1010, 1430, 1490].map(x => knot(x, 122)).join('')}
    <path d="M0 128Q480 112 960 126T1920 122V260H0z" fill="#b9cbe2"/>
    <path d="M0 190Q500 168 1000 182T1920 172V260H0z" fill="#e8f0f7"/>
    <path d="M0 232Q600 216 1200 226T1920 220V260H0z" fill="#fff"/>
    <g transform="translate(1756 30)">
      <path d="M-14 96L66-6 146 96z" fill="#6b3a2c"/><path d="M-14 96L66-6 84 18 22 96z" fill="#f4f8fc"/>
      <path d="M-4 94h140v50H-4z" fill="#8d3f34"/><path d="M-4 94h140v7H-4z" fill="#fff"/>
      <g class="ramen" fill="#ffc857"><rect x="10" y="110" width="22" height="20"/><rect x="90" y="110" width="22" height="20"/></g>
      <rect x="50" y="106" width="24" height="38" rx="2" fill="#1f6b49"/><circle cx="62" cy="116" r="7" fill="none" stroke="#e9b949" stroke-width="3"/>
      <path d="M21 110v20M10 120h22M101 110v20M90 120h22" stroke="#8d3f34" stroke-width="2"/>
    </g></svg>`;
}

// Het lichtsnoer is de hoofdtijdlijn: ieder onthuld item is een lampje.
// opties: { nieuw: id, markers: [{team, jaar, goed}] }
export function lichtsnoer(decennia, items, { nieuw = null, markers = [], kleur = null, breedte = 1840, hoogte = 200, klein = false } = {}) {
  const n = decennia.length, vak = breedte / n, top = klein ? 14 : 62, door = klein ? 12 : 26;
  const x = jaar => ((jaar - decennia[0] + .5) / (n * 10)) * breedte;
  const xt = t => ((t - decennia[0]) / (n * 10)) * breedte; // t = jaar met maand als breuk
  const y = px => { const t = (px % vak) / vak; return top + door * 4 * t * (1 - t); };
  let pad = `M0 ${top}`, palen = '', lampen = '', vlag = '';
  decennia.forEach((d, i) => {
    pad += `Q${(i + .5) * vak} ${top + door * 2} ${(i + 1) * vak} ${top}`;
    palen += `<circle cx="${i * vak}" cy="${top}" r="${klein ? 4 : 6}" fill="#8fa4cc"/>`;
    if (!klein) palen += `<text class="decennium" x="${i * vak + 14}" y="${top - 16}">${d}</text>`;
  });
  palen += `<circle cx="${breedte}" cy="${top}" r="${klein ? 4 : 6}" fill="#8fa4cc"/>`;
  // Lampjes staan op hun maand. Liggen ze te dicht op elkaar, dan hangen ze onder elkaar,
  // het vroegste bovenaan.
  const geplaatst = [], r0 = klein ? 8 : 10;
  sorteer(items).forEach(it => {
    const j = parseInt(it.datum, 10), px = xt(tijdstip(it.datum));
    const h = geplaatst.filter(p => Math.abs(p - px) < r0 * 1.8).length + 1;
    geplaatst.push(px);
    const r = klein ? 8 : 10, py = y(px) + (klein ? 9 : 12) + (h - 1) * (r * 2 + 1);
    const is = it.id === nieuw;
    lampen += `<g class="lamp${is ? ' nieuw' : ''}" style="transform-origin:${px}px ${y(px)}px">
      ${is ? `<circle cx="${px}" cy="${py + 4}" r="34" fill="#ffc24b" opacity=".28"/>` : ''}
      <path d="M${px - 3} ${py - r}h6v5h-6z" fill="#8fa4cc"/><ellipse cx="${px}" cy="${py + 4}" rx="${is ? r * 1.4 : r * .85}" ry="${is ? r * 1.7 : r}" fill="${kleur || '#ffc24b'}"/></g>`;
    if (is && !klein) vlag = `<text class="vlag" x="${Math.min(Math.max(px, 60), breedte - 60)}" y="${py + 62}">${j}</text>`;
  });
  const naast = {};
  const spelden = markers.map(m => {
    const px = x(m.jaar), vakje = Math.round(px / 30), v = naast[vakje] = (naast[vakje] || 0) + 1;
    const mx = px + (v - 1) * 27, s = TEAMSTIJL[m.team];
    return `<g class="speld" transform="translate(${mx} ${y(px) - 6})"><path d="M0 0L-12-19a12 12 0 1 1 24 0z" fill="${s.kleur}" stroke="#fff" stroke-width="2.5"/>
      ${m.goed ? '<path d="M-6-23l4 5 8-9" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' : '<path d="M-5-28l10 10M5-28l-10 10" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>'}</g>`;
  }).join('');
  return `<svg class="snoer" viewBox="-12 0 ${breedte + 24} ${hoogte}" aria-hidden="true">
    <path d="${pad}" fill="none" stroke="#8fa4cc" stroke-width="${klein ? 2.5 : 4}"/>${palen}${lampen}${vlag}${spelden}</svg>`;
}
