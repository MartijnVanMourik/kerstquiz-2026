import { backend, volg, veilig, $, $$ } from './backend.js';
import { leesbaar, inDecennium, jarenOpPlek, decenniumNaam, buren, jokersVan, decenniumVan, plekTekst } from './regels.js';
import { kerstman, TEAMSTIJL } from './plaatjes.js';

const q = new URLSearchParams(location.search), code = (q.get('spel') || '').toUpperCase();
const main = $('main'), voet = $('#voet'), kop = $('#kop');
// De balk onderaan staat vast over de inhoud heen: geef de inhoud onderaan precies zoveel
// ruimte als die balk hoog is (plus wat lucht), zodat de laatste regel altijd leesbaar blijft.
const ruimte = () => { const v = $('.vast', voet); main.style.paddingBottom = `${(v ? v.offsetHeight : 0) + 32}px`; };
new MutationObserver(() => requestAnimationFrame(ruimte)).observe(voet, { childList: true, subtree: true, characterData: true });
addEventListener('resize', ruimte);
// In demomodus kun je vier teams in één browser openen met ?team=rood enzovoort.
const bewaarplek = `kqteam:${code}${q.get('team') ? ':' + q.get('team') : ''}`;
const opslag = {
  lees: () => { try { return JSON.parse(localStorage.getItem(bewaarplek)) || {}; } catch { return {}; } },
  zet: o => { try { localStorage.setItem(bewaarplek, JSON.stringify({ ...opslag.lees(), ...o })); } catch { /* privémodus */ } },
};
let { token, team: teamId } = opslag.lees();
if (!token) { token = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''); opslag.zet({ token }); }

let state = null, bezet = [], keuze = {}, verstuurd = null, bezig = false, volger;
let conceptTimer = null, laatsteConcept = '';
const ik = () => state.teams.find(t => t.id === teamId);

function storing(tekst) { $('.storing').textContent = tekst; $('.storing').hidden = !tekst; }
function tekenKop() {
  if (!teamId) { kop.innerHTML = ''; return; }
  const t = ik();
  document.body.style.setProperty('--team', TEAMSTIJL[teamId].kleur);
  kop.innerHTML = `<header>${kerstman(teamId)}<div><h1>${veilig(t.naam)}</h1><p>${state.standVerborgen ? 'Punten verborgen' : `${t.punten} ${t.punten === 1 ? 'punt' : 'punten'}`}, ${jokersVan(t)} ${jokersVan(t) === 1 ? 'joker' : 'jokers'}</p></div><span class="tijd"></span></header>`;
}
const tijdlijnHtml = t => !t.kaarten.length ? '' : `<div class="tl"><h2>Jullie tijdlijn</h2>${state.decennia.filter(d => inDecennium(t.kaarten, d).length).map(d =>
  `<h3>${decenniumNaam(d)}</h3><div class="rij">${inDecennium(t.kaarten, d).map(kaart).join('')}</div>`).join('')}</div>`;
const kaart = (k, extra = '') => `<div class="kaart ${extra}"><b>${leesbaar(k.datum)}</b> ${veilig(k.titel)}</div>`;
const rustig = (titel, tekst, extra = '') => { main.innerHTML = `<div class="rustig">${kerstman(teamId)}<h2>${titel}</h2><p>${tekst}</p>${extra}</div>${tijdlijnHtml(ik())}`; voet.innerHTML = ''; };

function kiesTeam() {
  main.innerHTML = `<h2>Welk team zijn jullie?</h2><div class="kiezen">${state.teams.map(t =>
    `<button data-team="${t.id}" style="background:${TEAMSTIJL[t.id].kleur}" ${bezet.includes(t.id) ? 'disabled' : ''}>${kerstman(t.id)}<span><h2>${veilig(t.naam)}</h2>${bezet.includes(t.id) ? 'Al gekozen op een andere telefoon' : veilig(t.leden)}</span></button>`).join('')}</div>`;
  voet.innerHTML = '';
  $$('.kiezen button').forEach(b => { b.onclick = async () => {
    b.disabled = true;
    try {
      if (await backend.kies(code, b.dataset.team, token)) { teamId = b.dataset.team; opslag.zet({ team: teamId }); teken(); }
      else storing('Dit team is net door een andere telefoon gekozen.');
    } catch { storing('Dat lukte niet. Controleer de wifi en probeer het nog eens.'); b.disabled = false; }
  }; });
}

// Een item met een bonusvraag gaat in twee stappen: eerst de plek versturen, die dan
// vastligt, en pas daarna verschijnt de bonusvraag. Zo verraden de opties niets.
function bonusForm() {
  const t = ik(), i = state.item, v = verstuurd, k = keuze;
  const plek = v.jaar ? `${v.jaar}` : plekTekst(t.kaarten, v.decennium, v.plek);
  main.innerHTML = `<p class="hint">Jullie antwoord ligt vast: <b>${veilig(plek)}</b>${v.joker ? ', met joker' : ''}.</p>
    <h2>Bonusvraag: ${veilig(i.bonus.vraag)}</h2><div class="keuzes">${i.bonus.opties.map((o, n) =>
      `<button data-bonus="${n}" aria-pressed="${k.bonus === n}" ${bezig ? 'disabled' : ''}>${veilig(o)}</button>`).join('')}</div>`;
  voet.innerHTML = `<div class="vast"><p>${v.bonus === undefined ? 'Tik op een antwoord: dat wordt meteen verstuurd.' : 'Bonusantwoord is binnen. Wijzigen kan tot de tijd om is.'}</p></div>`;
  $$('[data-bonus]').forEach(b => { b.onclick = () => { keuze = { ...verstuurd, bonus: +b.dataset.bonus }; stuur(); }; });
}

function antwoordForm() {
  const t = ik(), i = state.item, k = keuze;
  if (i.bonus && verstuurd) return bonusForm();
  let html = `<h2>In welk decennium?</h2><div class="decennia">${state.decennia.map(d => {
    const n = inDecennium(t.kaarten, d).length;
    return `<button data-dec="${d}" aria-pressed="${k.decennium === d}">${d}<small>${n ? `${n} ${n === 1 ? 'kaart' : 'kaarten'}` : 'nog leeg'}</small></button>`;
  }).join('')}</div>`;
  if (k.decennium !== undefined) {
    const rij = inDecennium(t.kaarten, k.decennium);
    if (!t.kaarten.length) {
      html += `<p class="hint" id="stap2" style="margin-top:14px">Jullie tijdlijn is nog leeg. Klopt het decennium, dan is dat een punt en komt dit item op jullie tijdlijn.</p>`;
    } else {
      // Laat ook de kaart vlak voor en vlak na dit decennium zien: daartussen schuif je.
      const { voor, na } = buren(t.kaarten, k.decennium, 0), eerder = voor[voor.length - 1], later = na.find(x => decenniumVan(x.datum) > k.decennium);
      const plek = (p, tekst) => `<button class="plek" data-plek="${p}" aria-pressed="${k.plek === p}">${tekst}</button>`;
      html += `<h2 id="stap2">${rij.length ? 'Tik op de juiste plek' : 'Hier komt hij te liggen'}</h2><div class="rij">
        ${eerder ? kaart(eerder, 'buur') : ''}
        ${rij.length ? rij.map((x, p) => plek(p, p === 0 && !eerder ? 'Hiervoor' : 'Hiertussen') + kaart(x)).join('') + plek(rij.length, later ? 'Hiertussen' : 'Hierna')
          : plek(0, eerder && later ? 'Hiertussen' : eerder ? 'Hierna' : 'Hiervoor')}
        ${later ? kaart(later, 'buur') : ''}</div>`;
    }
    if (k.plek !== undefined) {
      const { van, tot } = jarenOpPlek(t.kaarten, k.decennium, k.plek);
      html += `<h2 id="stap3">Durven jullie het exacte jaar te noemen?</h2><p class="hint">Niet verplicht. ${jokersVan(t) >= 3 ? 'Jullie hebben al 3 jokers, het maximum. Zet er eerst een in om een nieuwe te kunnen verdienen.' : 'Goed geraden levert een extra joker op (maximaal 3). Fout kost niets.'}</p><div class="keuzes">${
        Array.from({ length: tot - van + 1 }, (_, n) => van + n).map(j => `<button data-jaar="${j}" aria-pressed="${k.jaar === j}">${j}</button>`).join('')}</div>`;
    }
  }
  const j = jokersVan(t);
  const vanaf = state.jokerVanaf ?? 1;
  if (j && state.nummer < vanaf) html += `<p class="hint jokerhint">Jokers mogen vanaf item ${vanaf} worden ingezet. Nu nog item ${state.nummer}.</p>`;
  else if (j) html += `<label class="joker"><input type="checkbox" ${k.joker ? 'checked' : ''}><span><b>Joker inzetten</b><br>2 punten in plaats van 1 voor de goede plek. Jullie hebben er nog ${j}. Een ingezette joker is daarna op, ook als de plek goed is.</span></label>`;
  main.innerHTML = html;
  const gelijk = verstuurd && JSON.stringify(verstuurd) === JSON.stringify(k);
  voet.innerHTML = `<div class="vast"><button class="knop" ${k.plek === undefined || gelijk || bezig ? 'disabled' : ''}>${gelijk ? 'Antwoord is binnen' : i.bonus ? 'Versturen, dan de bonusvraag' : verstuurd ? 'Wijziging versturen' : 'Antwoord versturen'}</button>${
    i.bonus ? '<p>Na het versturen ligt jullie plek vast en volgt de bonusvraag.</p>' : gelijk ? '<p>Wijzigen kan tot de tijd om is.</p>' : k.plek !== undefined ? '<p>Vergeten te versturen? Jullie laatste keuze telt automatisch mee als de tijd om is.</p>' : ''}</div>`;

  const zet = (o, naar) => { keuze = { ...keuze, ...o }; clearTimeout(conceptTimer); conceptTimer = setTimeout(bewaarConcept, 400); antwoordForm(); const el = naar && $(naar); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  $$('[data-dec]').forEach(b => { b.onclick = () => {
    const d = +b.dataset.dec, leeg = !inDecennium(t.kaarten, d).length;
    zet({ decennium: d, plek: leeg ? 0 : undefined, jaar: undefined }, '#stap2');
  }; });
  $$('[data-plek]').forEach(b => { b.onclick = () => zet({ plek: +b.dataset.plek, jaar: undefined }, '#stap3'); });
  $$('[data-jaar]').forEach(b => { b.onclick = () => zet({ jaar: keuze.jaar === +b.dataset.jaar ? undefined : +b.dataset.jaar }); });
  if ($('.joker input')) $('.joker input').onchange = e => zet({ joker: e.target.checked });
  $('.vast .knop').onclick = stuur;
}

// Barrage: alleen de teams die gelijk staan tikken een getal in.
function barrageForm() {
  const i = state.item, k = keuze;
  if (!$('#getal')) {
    main.innerHTML = `<h2>Barrage</h2><p class="hint" style="margin-top:0">Jullie staan gelijk bovenaan. Wie het dichtst bij het goede getal zit, wint 1 punt.</p>
      <h2 style="margin-top:22px">${veilig(i.vraag)}</h2><input id="getal" class="getal" type="number" inputmode="numeric" pattern="[0-9]*" placeholder="Tik een getal" value="${k.getal ?? ''}">`;
    $('#getal').oninput = e => {
      const v = e.target.value.trim();
      keuze = { ...keuze, getal: v === '' || !Number.isFinite(+v) ? undefined : Math.round(+v) };
      clearTimeout(conceptTimer); conceptTimer = setTimeout(bewaarConcept, 400); barrageVoet();
    };
  }
  barrageVoet();
}
function barrageVoet() {
  const k = keuze, gelijk = verstuurd && verstuurd.getal === k.getal;
  voet.innerHTML = `<div class="vast"><button class="knop" ${k.getal === undefined || gelijk || bezig ? 'disabled' : ''}>${gelijk ? 'Antwoord is binnen' : verstuurd ? 'Wijziging versturen' : 'Antwoord versturen'}</button><p>${gelijk ? 'Wijzigen kan tot de tijd om is.' : 'Vergeten te versturen? Het getal telt automatisch mee als de tijd om is.'}</p></div>`;
  $('.vast .knop').onclick = stuur;
}
const formulier = () => state.item.soort === 'barrage' ? barrageForm() : antwoordForm();

// Bewaart de keuze stilletjes als concept. Vergeet een team op versturen te drukken,
// dan telt deze keuze toch mee zodra de tijd om is.
function bewaarConcept() {
  if (!state || state.fase !== 'open' || (keuze.plek === undefined && keuze.getal === undefined) || bezig) return;
  const item = state.item.id, a = { ...keuze }, tekst = JSON.stringify([item, a]);
  if (tekst === laatsteConcept || (verstuurd && JSON.stringify(verstuurd) === JSON.stringify(a))) return;
  laatsteConcept = tekst;
  backend.stuur(code, teamId, token, item, { ...a, concept: true })
    .then(uit => { if (uit !== 'ok') laatsteConcept = ''; }).catch(() => { laatsteConcept = ''; });
}

async function stuur() {
  const item = state.item.id, antwoord = keuze;
  bezig = true; formulier();
  let uit;
  try { uit = await backend.stuur(code, teamId, token, item, antwoord); } catch { uit = 'storing'; }
  bezig = false;
  if (!state.item || state.item.id !== item || state.fase !== 'open') return;
  if (uit === 'ok') {
    verstuurd = antwoord; opslag.zet({ item, verstuurd }); storing('');
    if (navigator.vibrate) navigator.vibrate(40);
  } else if (uit === 'geen toegang') return losgelaten();
  else storing(uit === 'dicht' ? 'De tijd is om, dit antwoord telt niet meer.' : 'Versturen lukte niet. Controleer de wifi en probeer het nog eens.');
  formulier();
}
function losgelaten() { teamId = undefined; opslag.zet({ team: null }); teken(); }

function teken() {
  if (!teamId || !ik()) { teamId = undefined; tekenKop(); kiesTeam(); return; }
  tekenKop();
  const t = ik();
  if (state.fase === 'open') {
    if (keuze._item !== state.item.id) {
      const o = opslag.lees();
      verstuurd = o.item === state.item.id ? o.verstuurd : null;
      keuze = verstuurd ? { ...verstuurd } : { _item: state.item.id };
      scrollTo(0, 0); main.innerHTML = '';
    }
    if (state.item.soort !== 'barrage') antwoordForm();
    else if (state.item.teams.includes(teamId)) barrageForm();
    else rustig('Barrage', `${new Intl.ListFormat('nl', { type: 'conjunction' }).format(state.item.teams.map(id => veilig(state.teams.find(t => t.id === id).naam)))} staan gelijk bovenaan en spelen een barragevraag. Kijk mee op de tv.`);
  } else if (state.fase === 'uitslag' && state.uitslag.barrage) {
    const u = state.uitslag, r = u.teams[teamId];
    if (!r) rustig('Barrage', `Het goede antwoord was ${u.antwoord}. Kijk op de tv wie er het dichtst bij zat.`);
    else rustig(r.wint ? 'Barrage gewonnen!' : u.gelijk && r.afstand !== null && Object.values(u.teams).filter(x => x.afstand !== null).every(x => x.afstand === r.afstand) ? 'Even ver ernaast' : 'Barrage verloren',
      `Het goede antwoord was ${u.antwoord}. Jullie zeiden ${r.getal === null ? 'niets' : r.getal}${r.afstand === null ? '' : r.afstand === 0 ? ': precies goed!' : `, ${r.afstand} ernaast`}.`,
      `<p class="uitkomst">+${r.wint ? 1 : 0}</p>${u.gelijk ? '<p>Dan beslist het aantal kaarten op de tijdlijn.</p>' : ''}`);
    scrollTo(0, 0);
  } else if (state.fase === 'uitslag') {
    const r = state.uitslag.teams[teamId], d = leesbaar(state.uitslag.datum);
    const extra = [r.goed && 'plek goed', r.jaarGoed && (r.jokerVol ? 'exacte jaar goed, maar jullie hadden al 3 jokers (het maximum), dus geen joker erbij' : 'exacte jaar goed: een joker erbij'), r.bonusGoed && 'bonusvraag goed', r.joker && (r.goed ? 'joker: dubbel punt voor de plek' : 'joker helaas verspeeld')].filter(Boolean).join(', ');
    rustig(state.uitslag.start ? (r.goed ? 'Goed decennium' : 'Startkaart erbij') : r.goed ? 'Goed geplaatst' : r.punten ? 'Plek fout, bonus goed' : 'Helaas, deze valt af', `Het was ${d}: ${veilig(state.uitslag.titel)}.`,
      `<p class="uitkomst">+${r.punten}</p><p>${extra}</p>${state.uitslag.start ? '<p style="margin-top:8px">Dit is jullie startkaart: hij ligt nu op jullie tijdlijn. Vanaf nu telt alleen de volgorde.</p>' : ''}`);
    scrollTo(0, 0);
  } else if (state.fase === 'dicht') rustig('De tijd is om', 'Kijk naar de tv voor het antwoord.');
  else if (state.fase === 'lobby') rustig('Jullie doen mee', 'Leg de telefoon klaar. Het eerste item verschijnt op de tv.');
  else if (state.fase === 'einde') {
    const plaats = state.teams.filter(x => x.punten > t.punten || (x.punten === t.punten && x.kaarten.length > t.kaarten.length)).length + 1;
    rustig(plaats === 1 ? 'Gewonnen' : `Plaats ${plaats}`, `${t.punten} punten en ${t.kaarten.length} items op jullie tijdlijn.`);
  } else rustig('Even pauze', 'Straks gaat het verder. Dit is jullie tijdlijn tot nu toe.');
}
// Bij pauze staat de klok stil: dan bewaart het item zelf hoeveel tijd er nog over is (rest).
const resterend = it => it.rest !== undefined ? it.rest : it.deadline - Date.now();
setInterval(() => {
  const el = $('header .tijd');
  if (el) el.textContent = state && state.fase === 'open' ? Math.ceil(Math.max(0, Math.min(state.item.tijd, resterend(state.item) / 1000))) : '';
  if (state && state.fase === 'open' && resterend(state.item) < 2000) bewaarConcept(); // laatste kans
}, 200);

if (!code) location.href = 'index.html';
else volger = volg(code, r => {
  if (r.offline) return storing('Geen verbinding. Controleer de wifi, ik blijf het proberen.');
  if (r.bestaatNiet) return storing(`Spel ${code} bestaat niet (meer).`);
  storing('');
  const anders = JSON.stringify(bezet) !== JSON.stringify(r.bezet);
  bezet = r.bezet; state = r.state;
  if (teamId && !bezet.includes(teamId)) return losgelaten(); // quizmaster gaf het team vrij
  if (r.nieuw || (!teamId && anders)) teken();
});
