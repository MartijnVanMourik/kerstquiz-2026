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
  // Lampjes staan op hun maand. Liggen ze te dicht op elkaar, dan hangen ze schuin over
  // elkaar heen, zoals een bosje lampjes aan een echt snoer: elk volgend lampje iets naar
  // rechts en iets lager, met een donker randje zodat je ze nog apart ziet.
  const geplaatst = [], r0 = klein ? 8 : 10;
  sorteer(items).forEach(it => {
    const j = parseInt(it.datum, 10), plek = xt(tijdstip(it.datum));
    const h = geplaatst.filter(p => Math.abs(p - plek) < r0 * 1.8).length + 1;
    geplaatst.push(plek);
    // Elk lampje hangt aan het snoer op zijn eigen x, met een iets langer draadje.
    const r = klein ? 8 : 10, px = plek + (h - 1) * r * 0.75, wy = y(px), py = wy + (klein ? 9 : 12) + (h - 1) * (klein ? 3 : 4);
    const is = it.id === nieuw;
    lampen += `<g class="lamp${is ? ' nieuw' : ''}" style="transform-origin:${px}px ${wy}px">
      ${is ? `<circle cx="${px}" cy="${py + 4}" r="34" fill="#ffc24b" opacity=".28"/>` : ''}
      ${py - r > wy + 1 ? `<path d="M${px} ${wy}V${py - r}" stroke="#8fa4cc" stroke-width="2"/>` : ''}<path d="M${px - 3} ${py - r}h6v5h-6z" fill="#8fa4cc"/><ellipse cx="${px}" cy="${py + 4}" rx="${is ? r * 1.4 : r * .85}" ry="${is ? r * 1.7 : r}" fill="${kleur || '#ffc24b'}"${h > 1 ? ' stroke="#1a2549" stroke-width="1.5"' : ''}/></g>`;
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

// ---------- kerstsfeer voor de lobby en de pauze ----------
// Een versierde kerstboom met knipperende lampjes en een stralende ster.
export function kerstboom(klasse = 'kerstboom') {
  const kleuren = ['#ff5a5f', '#ffc24b', '#6fd3ff', '#9cf09c', '#ff9ad5'];
  const lampjes = [[100, 62], [84, 84], [118, 90], [72, 118], [100, 112], [130, 124], [60, 152], [88, 150], [116, 156], [144, 150],
    [52, 188], [80, 190], [108, 194], [136, 188], [158, 184], [68, 214], [124, 218]]
    .map(([x, y], i) => `<circle class="lichtje" cx="${x}" cy="${y}" r="5" fill="${kleuren[i % 5]}" style="animation-delay:${(i * 0.37) % 1.6}s"/>`).join('');
  return `<svg class="${klasse}" viewBox="0 0 200 270" aria-hidden="true">
    <rect x="88" y="222" width="24" height="34" fill="#6b3a2c"/>
    <path d="M100 30L150 110H50z" fill="#2a7d55"/><path d="M100 70L168 170H32z" fill="#23704b"/><path d="M100 120L184 232H16z" fill="#1f6b49"/>
    <path d="M62 102q38 14 76 0M46 160q54 20 108 0M30 220q70 22 140 0" fill="none" stroke="#e9b949" stroke-width="4" stroke-linecap="round"/>
    <path d="M50 110q8-6 16 0t16 0 16 0 16 0 16 0 16 0M32 170q9-6 17 0t17 0 17 0 17 0 17 0 17 0 17 0 17 0M16 232q10-6 21 0t21 0 21 0 21 0 21 0 21 0 21 0 21 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>
    ${lampjes}
    <circle class="gloed" cx="100" cy="26" r="26" fill="#ffe08a"/>
    <path d="M100 6l6 13 14 1-11 9 4 14-13-8-13 8 4-14-11-9 14-1z" fill="#ffd76a"/></svg>`;
}

// De slee van de kerstman met twee rendieren; het voorste heeft een rode neus.
export function rendierSlee() {
  const hert = (x, neus) => `<g transform="translate(${x} 0)"><g class="hert" style="animation-delay:${x === 200 ? 0 : -0.22}s">
    <g class="poot a" stroke="#6e4630" stroke-width="7" stroke-linecap="round"><path d="M18 78v34"/><path d="M78 78v34"/></g>
    <g class="poot b" stroke="#5c3a27" stroke-width="7" stroke-linecap="round"><path d="M30 78v34"/><path d="M90 78v34"/></g>
    <ellipse cx="54" cy="70" rx="48" ry="20" fill="#8a5a3c"/><path d="M8 66q-12-4-14 6" stroke="#8a5a3c" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M92 62l14-30 12 4-10 32z" fill="#8a5a3c"/><ellipse cx="122" cy="34" rx="17" ry="12" fill="#8a5a3c"/>
    <path d="M110 24l-6-18M106 14l-10-4M116 22l4-20M118 10l10-6" stroke="#d9b98c" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="124" cy="30" r="2.6" fill="#16264a"/>
    ${neus ? '<circle class="neus" cx="139" cy="37" r="7" fill="#ff3b3b"/><circle cx="139" cy="37" r="13" fill="#ff3b3b" class="neusgloed"/>' : '<circle cx="138" cy="37" r="5" fill="#3a2418"/>'}
    <path d="M96 66q8 6 18 2" stroke="#d8323c" stroke-width="5" fill="none"/><circle cx="104" cy="70" r="4" fill="#ffd76a"/></g></g>`;
  return `<svg class="rendierslee" viewBox="0 0 560 140" aria-hidden="true">
    <path d="M150 62L262 70M150 62L402 70" stroke="#e9d3a5" stroke-width="2.5" fill="none"/>
    <g class="slee">
      <path d="M12 96q-14 0-10 14 4 10 20 10h128q14 0 22-12" fill="none" stroke="#e9b949" stroke-width="6" stroke-linecap="round"/>
      <path d="M20 40h104q30 0 34 30l-4 26H30q-14 0-16-14z" fill="#d8323c"/><path d="M20 40h104q30 0 34 30" fill="none" stroke="#ffd76a" stroke-width="5"/>
      <path d="M42 44q-10-16 6-26h24q16 10 6 26z" fill="#c79a5d"/><path d="M52 18q-6-8 0-12q8 4 16 0q6 4 0 12z" fill="#c79a5d"/><path d="M50 18h20" stroke="#8a5a3c" stroke-width="4" stroke-linecap="round"/><rect x="82" y="18" width="24" height="24" rx="3" fill="#2a7d55"/><path d="M94 18v24M82 30h24" stroke="#ffd76a" stroke-width="3"/>
      <circle cx="132" cy="22" r="11" fill="#f3c9a6"/><path d="M121 20q11-24 26 0z" fill="#d8323c"/><circle cx="148" cy="12" r="5" fill="#fff"/>
      <path d="M122 26q10 16 21 0" fill="#fff"/><path d="M118 34h30v14h-30z" fill="#d8323c"/></g>
    ${hert(200, false)}${hert(380, true)}</svg>`;
}

// Een kerstdorpje dat in de lobby en de pauze over het landschap van de race ligt.
export function kerstdorp() {
  const huis = (x, w, h, kleur, rook) => {
    const y = 186 - h;
    return `<g transform="translate(${x} ${y})">
      ${rook ? `<rect x="${w * 0.66}" y="-26" width="12" height="26" fill="#5b2f25"/><g class="rook"><circle cx="${w * 0.66 + 6}" cy="-32" r="7"/><circle cx="${w * 0.66 + 10}" cy="-46" r="9"/><circle cx="${w * 0.66 + 4}" cy="-62" r="11"/></g>` : ''}
      <path d="M-8 ${h * 0.42}L${w / 2} -14 ${w + 8} ${h * 0.42}z" fill="#6b3a2c"/><path d="M-8 ${h * 0.42}L${w / 2} -14 ${w / 2 + 10} -4 4 ${h * 0.42}z" fill="#f4f8fc"/>
      <rect x="0" y="${h * 0.4}" width="${w}" height="${h * 0.6}" fill="${kleur}"/>
      <rect class="raam" x="${w * 0.14}" y="${h * 0.54}" width="${w * 0.24}" height="${h * 0.22}" fill="#ffc857"/>
      <rect class="raam" x="${w * 0.62}" y="${h * 0.54}" width="${w * 0.24}" height="${h * 0.22}" fill="#ffc857" style="animation-delay:1.3s"/>
      <path d="M0 ${h * 0.4}h${w}" stroke="#fff" stroke-width="5"/></g>`;
  };
  const snoer = (x1, x2, y) => {
    const n = Math.round((x2 - x1) / 26);
    let lampen = '';
    for (let i = 1; i < n; i++) {
      const t = i / n, x = x1 + (x2 - x1) * t, yy = y + Math.sin(Math.PI * t) * 16;
      lampen += `<circle class="lichtje" cx="${x.toFixed(1)}" cy="${(yy + 4).toFixed(1)}" r="4" fill="${['#ff5a5f', '#ffc24b', '#6fd3ff', '#9cf09c'][i % 4]}" style="animation-delay:${(i * 0.41) % 1.6}s"/>`;
    }
    return `<path d="M${x1} ${y}Q${(x1 + x2) / 2} ${y + 32} ${x2} ${y}" fill="none" stroke="#1a2c55" stroke-width="2"/>${lampen}`;
  };
  return `<svg class="kerstdorp" viewBox="0 0 1920 260" preserveAspectRatio="none" aria-hidden="true">
    ${huis(400, 92, 96, '#8d3f34', true)}${huis(510, 70, 76, '#2f5d8a', false)}${huis(600, 104, 108, '#a8643a', true)}
    ${snoer(446, 556, 128)}${snoer(556, 652, 134)}
    <g transform="translate(880 0) scale(0.78)">${kerstboom('').replace('<svg class="" viewBox="0 0 200 270" aria-hidden="true">', '<g>').replace(/<\/svg>$/, '</g>')}</g>
    <g transform="translate(1108 168)">
      <ellipse class="vuurgloed" cx="26" cy="20" rx="70" ry="34" fill="#ff9a3c"/>
      <g class="vlammen"><path class="vlam" d="M8 16q-6-22 10-38 0 16 8 18 2-12 10-18 10 20 4 38z" fill="#ff7a2f"/>
      <path class="vlam" style="animation-delay:-.15s" d="M14 16q-2-14 8-24 2 10 6 12 2-6 6-10 6 12 2 22z" fill="#ffc24b"/></g>
      <path d="M-2 16h56l-8 14H6z" fill="#2b2b36"/><path d="M8 30l-8 24M44 30l8 24M26 30v24" stroke="#2b2b36" stroke-width="4"/></g>
    ${huis(1350, 86, 90, '#2f5d8a', true)}${huis(1452, 108, 112, '#8d3f34', true)}${huis(1576, 74, 80, '#a8643a', false)}
    ${snoer(1394, 1506, 132)}${snoer(1506, 1612, 128)}</svg>`;
}
