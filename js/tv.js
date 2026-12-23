import { backend, volg, veilig, $, $$ } from './backend.js';
import { leesbaar, jaarVan, decenniumVan, sorteer, jokersVan, youtubeAdres, youtubeDomein } from './regels.js';
import { kerstman, landschap, lichtsnoer, TEAMSTIJL, kerstboom, rendierSlee, kerstdorp } from './plaatjes.js';
import qrcode from '../vendor/qrcode.mjs';
import { speelLiedje, AANTAL_LIEDJES } from './muziek.js';

const code = (new URLSearchParams(location.search).get('spel') || '').toUpperCase();
const podium = $('#podium');
let state = null, binnen = [], bezet = [], gestart = false, getoond = '', speelTeller = 0, vorige = {};
let finaleKlaar = false, finaleBezig = false, finaleNr = null;

// ---------- passend maken op elk scherm ----------
function pas() {
  $('#doek').style.transform = `scale(${Math.min(innerWidth / 1920, innerHeight / 1080)})`;
}
addEventListener('resize', pas); pas();

// ---------- de race ----------
$('#race').innerHTML = landschap() + `<div id="dorp" hidden>${kerstdorp()}</div>` + '<div id="renners"></div><div class="mistbank" hidden>De sneeuwstorm verbergt de stand tot het einde</div>';
function tekenRace() {
  if (state.fase === 'einde' && !finaleKlaar) return; // de finale regelt de sleeën zelf
  const teams = state.teams, top = Math.max(...teams.map(t => t.punten));
  // Iedere punt is een stap. Het doel schuift alleen op als een team er te vroeg zou zijn.
  let doel = Math.max(state.doel || 20, top / 0.94);
  if (state.fase === 'einde') doel = Math.max(top, 1);
  teams.forEach((t, i) => {
    let el = $(`#renner-${t.id}`);
    if (!el) {
      el = document.createElement('div');
      el.className = 'renner'; el.id = `renner-${t.id}`;
      el.innerHTML = kerstman(t.id) + `<b style="background:${TEAMSTIJL[t.id].kleur}"></b>`;
      el.style.zIndex = i; el.style.bottom = `${82 - i * 23}px`;
      $('#renners').append(el);
    }
    el.style.left = `${30 + (i * 26) + Math.min(1, t.punten / doel) * (1480 + (state.fase === 'einde' ? 110 : 0))}px`;
    $('b', el).textContent = t.punten;
    if (vorige[t.id] !== undefined && t.punten > vorige[t.id]) {
      el.classList.remove('rijdt'); void el.offsetWidth; el.classList.add('rijdt');
    }
    vorige[t.id] = t.punten;
  });
  $('.mistbank').hidden = !state.standVerborgen;
  $('#renners').style.visibility = state.standVerborgen ? 'hidden' : '';
}

// ---------- kerstsfeer: lobby en pauze ----------
const rendier = document.createElement('div');
rendier.id = 'rendier'; rendier.hidden = true; rendier.innerHTML = rendierSlee();
$('#doek').append(rendier);
function sfeer() {
  const aan = !!state && (state.fase === 'lobby' || !!state.kerstpauze);
  $('#dorp').hidden = !aan; rendier.hidden = !aan;
  const m = state && state.sfeer, nu = $('#sfeermuziek');
  if (aan && gestart && m && m.id) {
    if (nu) return;
    // Het geluid van een kerstnummer, eindeloos herhaald. Pas na de klik op de startknop,
    // want zonder klik spelen browsers geen geluid af.
    // Herhalen doen we zelf (terug naar het begintijdstip zodra het eindtijdstip bereikt is),
    // want YouTube's eigen 'loop' begint steeds weer bij 0:00.
    const f = document.createElement('iframe');
    f.id = 'sfeermuziek'; f.allow = 'autoplay; encrypted-media'; f.title = 'Kerstmuziek'; f.tabIndex = -1;
    f.dataset.start = m.start || 0; f.dataset.eind = m.eind || 0;
    f.src = youtubeAdres(m, { inloggen: state.youtubeInloggen });
    $('#doek').append(f);
    volgSpeler(f);
  } else if (nu) nu.remove();
}

// ---------- beeld en geluid ----------
const PLAAT = `<svg class="plaat" viewBox="0 0 200 200" aria-hidden="true"><g class="draait"><circle cx="100" cy="100" r="98" fill="#0d1730"/>
  <g fill="none" stroke="#2b3f70" stroke-width="1.5"><circle cx="100" cy="100" r="84"/><circle cx="100" cy="100" r="72"/><circle cx="100" cy="100" r="60"/><circle cx="100" cy="100" r="48"/></g>
  <path d="M100 100L60 12A98 98 0 0 1 96 2zM100 100l40 88a98 98 0 0 1-36 10z" fill="#fff" opacity=".09"/>
  <circle cx="100" cy="100" r="34" fill="#d8323c"/><path d="M100 70l7 20 21 0-17 13 6 20-17-12-17 12 6-20-17-13 21 0z" fill="#fff"/><circle cx="100" cy="100" r="4" fill="#16264a"/></g></svg>`;

// ---------- einde van een YouTube-fragment herkennen ----------
// Alleen tijdens de vraag: dan gaat er aan het eind een zwart vlak over de speler, want het
// eindscherm van YouTube kan de titel en dus het antwoord tonen. Bij de onthulling niet.
// De speler praat pas terug na een 'listening'-bericht. Dat sturen we elke halve seconde
// tot hij antwoordt; een speler die traag laadt (reclame, Brave) mist het anders.
// Het einde herkennen we op drie manieren: de stand 'afgelopen', de tijd voorbij het eind,
// en een eigen wekker die afgaat op het moment dat het fragment klaar moet zijn. Die laatste
// werkt ook als de speler onderweg stopt met berichten sturen.
function klaarMet(f) {
  if (f._uit || !f.isConnected) return;
  clearTimeout(f._wekker);
  f.parentElement.classList.add('klaar');
  const vak = f.closest('.plaatvak'); if (vak) vak.classList.add('stil');
}
function nietMeerVolgen(f) {
  f._uit = true; clearTimeout(f._wekker); clearInterval(f._hallo);
  f.parentElement.classList.remove('klaar');
  const vak = f.closest('.plaatvak'); if (vak) vak.classList.remove('stil');
}
function volgSpeler(f) {
  f._info = {};
  const hallo = () => {
    if (f._gehoord || !f.isConnected || Date.now() - f._sinds > 60000) { clearInterval(f._hallo); return; }
    try {
      f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'kq', channel: 'widget' }), '*');
      f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'], id: 'kq', channel: 'widget' }), '*');
    } catch { /* speler nog niet klaar */ }
  };
  f._sinds = Date.now();
  f._hallo = setInterval(hallo, 500);
  f.addEventListener('load', hallo);
}
window.addEventListener('message', e => {
  if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return;
  let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
  const f = [...$$('.yt.volg iframe'), $('#sfeermuziek')].find(x => x && x.contentWindow === e.source);
  if (!f || !d || f._uit) return;
  if (!f._gehoord) { f._gehoord = true; clearInterval(f._hallo); }
  const info = f._info;
  if (d.event === 'onStateChange' && typeof d.info === 'number') info.playerState = d.info;
  else if (d.info && typeof d.info === 'object') Object.assign(info, d.info);
  const einde = +f.dataset.eind || info.duration || 0;
  if (f.id === 'sfeermuziek') { // eindeloos herhalen tussen begin- en eindtijdstip
    const opnieuw = () => {
      clearTimeout(f._wekker); info.currentTime = +f.dataset.start; info.playerState = 1;
      const zeg = (func, args = []) => f.contentWindow && f.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
      zeg('seekTo', [+f.dataset.start, true]); zeg('playVideo');
    };
    if (info.playerState === 0 || (einde && typeof info.currentTime === 'number' && info.currentTime >= einde - 0.3)) return opnieuw();
    clearTimeout(f._wekker);
    if (info.playerState === 1 && einde && typeof info.currentTime === 'number') f._wekker = setTimeout(opnieuw, Math.max(0, (einde - info.currentTime) * 1000 - 200));
    return;
  }
  if (info.playerState === 0) return klaarMet(f);
  if (einde && typeof info.currentTime === 'number' && info.currentTime >= einde - 0.3) return klaarMet(f);
  clearTimeout(f._wekker);
  if (info.playerState === 1 && einde && typeof info.currentTime === 'number') {
    f._wekker = setTimeout(() => klaarMet(f), Math.max(0, (einde - info.currentTime) * 1000 - 200));
  }
});
function volgSpelers() { $$('.yt.volg iframe', podium).forEach(f => { if (!f._info) volgSpeler(f); }); }

function mediaHtml(m, item, onthulling = false) {
  if (item.soort === 'nieuws' && (!m || m.type === 'beeld')) {
    return `<div class="krant">${m ? `<img src="${veilig(m.url)}" alt="">` : ''}${veilig(item.tekst || '')}</div>`;
  }
  if (!m) return item.soort === 'muziek' ? PLAAT : `<div class="krant">${veilig(item.tekst || item.vraag)}</div>`;
  if (m.type === 'youtube') {
    // De speler is hoger dan zijn kader, zodat de titelbalk en het logo buiten beeld vallen.
    // Bij muziek is alleen het geluid te horen: de clip zou de artiest verraden.
    const verborgen = item.soort === 'muziek' && m.beeld !== true;
    // Is het fragment klaar, dan gaat er een zwart vlak overheen: het eindscherm van YouTube
    // zou anders de titel en dus het antwoord kunnen tonen.
    const speler = `<div class="yt${verborgen ? ' verborgen' : ''}${onthulling ? '' : ' volg'}"><iframe src="${veilig(youtubeAdres(m, { inloggen: state && state.youtubeInloggen }))}" data-start="${m.start || 0}" data-eind="${m.eind || 0}" allow="autoplay; encrypted-media" title="Fragment" tabindex="-1"></iframe>${onthulling ? '' : '<div class="ytklaar">Wacht op de onthulling</div>'}</div>`;
    return verborgen ? `<div class="plaatvak">${PLAAT}${speler}</div>` : speler;
  }
  if (m.type === 'geluid') return `${PLAAT}<audio src="${veilig(m.url)}"></audio>`;
  if (m.type === 'video') return `<video src="${veilig(m.url)}" playsinline></video>`;
  return `<img src="${veilig(m.url)}" alt="">`;
}
function speel(opnieuw) {
  const yt = $('.yt iframe', podium);
  if (yt) { // YouTube bedienen via berichten aan de speler
    if (!opnieuw && yt._pauze === state.pauze) return;
    const wasGepauzeerd = yt._pauze; yt._pauze = state.pauze;
    const zeg = (func, args = []) => yt.contentWindow && yt.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
    if (state.pauze) zeg('pauseVideo');
    else if (opnieuw && wasGepauzeerd !== undefined) { clearTimeout(yt._wekker); yt.parentElement.classList.remove('klaar'); const vak = yt.closest('.plaatvak'); if (vak) vak.classList.remove('stil'); zeg('seekTo', [+yt.dataset.start, true]); zeg('playVideo'); }
    else if (wasGepauzeerd) zeg('playVideo');
    return;
  }
  const el = $('audio, video', podium);
  if (!el) return;
  const stil = v => { const b = $('.beeld', podium); if (b) b.classList.toggle('stil', v); };
  el.onplay = () => stil(false); el.onpause = el.onended = () => stil(true);
  if (opnieuw) el.currentTime = 0;
  if (state.pauze) el.pause();
  else if (gestart && (opnieuw || !el.ended)) el.play().catch(() => meld('Dit fragment wil niet afspelen. Controleer het bestand.'));
}
function meld(tekst) { $('#melding').textContent = tekst; $('#melding').hidden = !tekst; }

// ---------- schermen ----------
function lobby() {
  const url = new URL(`team.html?spel=${code}`, location.href).href;
  const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
  podium.innerHTML = `<div class="lobby"><div class="qr">${qr.createSvgTag({ scalable: true, margin: 0 })}</div>
    <div><h1>${veilig(state.titel)}</h1><p class="uitleg">Scan de code met één telefoon per team en kies je kerstman. Spelcode: <b>${code}</b></p>
    <div class="ploegen">${state.teams.map(t => `<div data-team="${t.id}">${kerstman(t.id)}<span><h2>${veilig(t.naam)}</h2>${veilig(t.leden)}</span></div>`).join('')}</div></div></div>`;
}
const STANDAARDVRAAG = { foto: 'Wanneer is deze foto gemaakt?', muziek: 'Uit welk jaar komt dit nummer?', film: 'Uit welk jaar komt dit fragment?', nieuws: 'Wanneer was dit in het nieuws?' };

function vraag() {
  const i = state.item;
  podium.innerHTML = `<div class="vraag"><div class="beeld">${mediaHtml(i.media, i)}</div><div class="zij">
    <p class="nummer">${i.soort === 'barrage' ? `Barrage: ${new Intl.ListFormat('nl', { type: 'conjunction' }).format(i.teams.map(id => veilig(state.teams.find(t => t.id === id).naam)))}` : `Item ${state.nummer} van ${state.totaal}`}</p><h1>${veilig(i.vraag || STANDAARDVRAAG[i.soort])}</h1>
    ${i.soort === 'barrage' ? '<p class="kader">Gelijke stand bovenaan! Tik een getal in op de telefoon. Wie er het dichtst bij zit, wint 1 punt.</p>' : ''}
    ${i.tekst && i.soort !== 'nieuws' ? `<p class="kader">${veilig(i.tekst)}</p>` : ''}
    ${i.bonus ? '<p class="bonus"><b>Bonusvraag</b> op de telefoon, na het versturen van jullie antwoord</p>' : ''}
    <div class="klok"><span></span><i><b></b></i></div>
    <div class="binnen">${state.teams.filter(t => !i.teams || i.teams.includes(t.id)).map(t => `<div data-team="${t.id}">${kerstman(t.id)}</div>`).join('')}</div></div></div>`;
  volgSpelers();
}
function barrageZij(u) {
  const rijen = Object.entries(u.teams).map(([id, r]) => {
    const t = state.teams.find(x => x.id === id);
    return `<div class="${r.wint ? 'raak' : ''}">${kerstman(id)}<span>${veilig(t.naam)}: ${r.getal === null ? 'geen antwoord' : r.getal}${r.afstand !== null ? `<small>${r.afstand === 0 ? 'precies goed!' : `${r.afstand} ernaast`}</small>` : ''}</span><span class="punt">${r.wint ? '+1' : '0'}</span></div>`;
  }).join('');
  return `<div class="zij uitslag"><p class="jaar">${u.antwoord}</p><h1>${veilig(u.titel)}${u.eenheid ? ` <small>(${veilig(u.eenheid)})</small>` : ''}</h1>
    ${u.uitleg ? `<p class="kader">${veilig(u.uitleg)}</p>` : ''}${u.gelijk ? '<p class="kader">Even ver ernaast! Dan wint het team met de meeste kaarten op de tijdlijn.</p>' : ''}<div class="scores">${rijen}</div></div>`;
}
function uitslag() {
  const i = state.item, u = state.uitslag, d = u.barrage ? '' : leesbaar(u.datum);
  const houBeeld = !u.mediaNa && $('.beeld', podium);
  const rijen = u.barrage ? '' : state.teams.map(t => {
    const r = u.teams[t.id], extra = [r.jaarGoed && (r.jokerVol ? 'exacte jaar (al 3 jokers)' : 'exacte jaar: joker erbij'), r.bonusGoed && 'bonusvraag', r.joker && (r.goed ? 'joker: dubbel' : 'joker verspeeld')].filter(Boolean);
    return `<div class="${r.goed ? 'raak' : ''}">${kerstman(t.id)}<span>${veilig(r.tekst)}${extra.length ? `<small>${extra.join(', ')}</small>` : ''}</span><span class="punt">${r.punten ? '+' + r.punten : '0'}</span></div>`;
  }).join('');
  const zij = u.barrage ? barrageZij(u) : `<div class="zij uitslag"><p class="jaar${d.length > 5 ? ' lang' : ''}">${d}</p>${u.van ? `<p class="wie">Foto van ${veilig(u.van)}</p>` : ''}<h1>${veilig(u.titel)}</h1>
    ${u.uitleg ? `<p class="kader">${veilig(u.uitleg)}</p>` : ''}${u.bonus ? `<p class="kader">Bonus: ${veilig(u.bonus)}</p>` : ''}
    ${u.start ? '<p class="kader">Startkaart: deze ligt nu bij alle teams op de tijdlijn.</p>' : ''}<div class="scores">${rijen}</div></div>`;
  if (houBeeld) { // het fragment speelt gewoon door, nu zonder zwart vlak aan het eind
    $('.zij', podium).outerHTML = zij;
    const f = $('.yt.volg iframe', podium); if (f) nietMeerVolgen(f);
  } else {
    podium.innerHTML = `<div class="vraag"><div class="beeld">${mediaHtml(u.mediaNa || i.media, u.mediaNa ? { soort: 'na' } : i, true)}</div>${zij}</div>`;
    if (u.mediaNa) speel(true);
  }
}
function stand() {
  podium.innerHTML = `<div class="banen">${state.teams.map(t => `<div class="baan">${kerstman(t.id)}
    <div><h2>${veilig(t.naam)}</h2><p>${state.standVerborgen ? 'Verborgen tot het einde' : `${t.kaarten.length} op de tijdlijn, ${jokersVan(t)} ${jokersVan(t) === 1 ? 'joker' : 'jokers'}`}</p></div>
    ${lichtsnoer(state.decennia, state.standVerborgen ? [] : t.kaarten, { klein: true, kleur: TEAMSTIJL[t.id].kleur, breedte: 1100, hoogte: 92 })}
    <strong>${state.standVerborgen ? '?' : t.punten}</strong></div>`).join('')}</div>`;
}
function tijdlijn() {
  const per = state.decennia.map(d => sorteer(state.hoofd).filter(k => decenniumVan(k.datum) === d));
  const meeste = Math.max(...per.map(p => p.length), 1);
  const maat = meeste > 14 ? 16 : meeste > 7 ? 19 : 23;
  podium.innerHTML = `<div class="kolommen" style="grid-template-columns:repeat(${per.length},1fr);font-size:${maat}px">${per.map((p, i) =>
    `<div><h2>${state.decennia[i]}</h2>${p.map(k => `<p${meeste > 10 ? ' style="-webkit-line-clamp:1"' : ''}><b>${jaarVan(k.datum)}</b> ${veilig(k.titel)}</p>`).join('')}</div>`).join('')}</div>`;
}
function pauze() {
  const verder = Math.min(state.totaal, state.nummer + 1);
  podium.innerHTML = `<div class="pauzescherm">${kerstboom()}<div><h1>Even pauze</h1>
    <p>Tijd voor iets te drinken en wat lekkers.</p><p class="verder">Straks verder met item ${verder} van ${state.totaal}</p></div></div>`;
}
// ---------- finale: de sneeuwstorm trekt op en de sleeën rijden een voor een binnen ----------
let geluid = null;
function audio() { return geluid || (geluid = new (window.AudioContext || window.webkitAudioContext)()); }
function ruis(sec, vorm, filter, hoogte, volume = 0.5) {
  try {
    const a = audio(), n = Math.floor(a.sampleRate * sec), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * vorm(i / a.sampleRate);
    const bron = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    bron.buffer = buf; f.type = filter; f.frequency.value = hoogte; g.gain.value = volume;
    bron.connect(f).connect(g).connect(a.destination); bron.start();
  } catch { /* zonder geluid gaat de finale gewoon door */ }
}
// Tromgeroffel dat aanzwelt, en een bekkenslag.
const roffel = sec => ruis(sec, t => Math.exp(-((t * 26) % 1) * 7) * (0.2 + 0.8 * t / sec), 'lowpass', 1400, 0.7);
const bekken = () => ruis(2.2, t => Math.exp(-t * 2.4), 'highpass', 3500, 0.45);
const wacht = ms => new Promise(r => setTimeout(r, ms));
function plekNaam(n) { return ['', 'eerste', 'tweede', 'derde', 'vierde'][n] || `${n}e`; }
function confetti() {
  const kleuren = ['#ffc24b', '#ff5a5f', '#6fd3ff', '#9cf09c', '#ff9ad5', '#fff'];
  const laag = document.createElement('div'); laag.className = 'confetti';
  laag.innerHTML = Array.from({ length: 140 }, (_, i) => `<i style="left:${(i * 137) % 100}%;background:${kleuren[i % 6]};animation-delay:${((i * 53) % 40) / 10}s;animation-duration:${3 + (i % 5) * 0.6}s;transform:rotate(${i * 29}deg)"></i>`).join('');
  $('#doek').append(laag);
}
async function finale() {
  finaleBezig = true; finaleKlaar = false;
  $$('.confetti').forEach(c => c.remove());
  const rij = [...state.teams].sort((a, b) => b.punten - a.punten || b.kaarten.length - a.kaarten.length);
  const doel = Math.max(rij[0].punten, 1);
  // Alle sleeën terug naar de start, nog in de storm.
  state.teams.forEach((t, i) => {
    const el = $(`#renner-${t.id}`); if (!el) return;
    el.style.transition = 'none'; el.style.left = `${30 + i * 26}px`; $('b', el).textContent = '?';
    void el.offsetWidth; el.style.transition = '';
  });
  const mist = $('.mistbank');
  mist.hidden = false; mist.textContent = ''; mist.classList.add('optrekken');
  $('#renners').style.visibility = '';
  podium.innerHTML = `<div class="finale"><h1>De sneeuwstorm trekt op…</h1><div class="rang"></div></div>`;
  roffel(4.5);
  await wacht(4500);
  mist.hidden = true; mist.classList.remove('optrekken'); mist.textContent = 'De sneeuwstorm verbergt de stand tot het einde';
  for (let k = rij.length - 1; k >= 0; k--) {
    const t = rij[k], i = state.teams.indexOf(t), el = $(`#renner-${t.id}`), plek = k + 1;
    $('.finale h1', podium).textContent = plek === 1 ? 'En de winnaar is…' : `Op de ${plekNaam(plek)} plek…`;
    if (plek === 1) { roffel(3.2); await wacht(3200); } else await wacht(1400);
    if (el) {
      el.style.transition = `left ${plek === 1 ? 3 : 2.2}s cubic-bezier(.45,.05,.3,1)`;
      el.style.left = `${30 + i * 26 + Math.min(1, t.punten / doel) * 1590}px`;
      $('b', el).textContent = t.punten;
      el.classList.remove('rijdt'); void el.offsetWidth; el.classList.add('rijdt');
    }
    await wacht(plek === 1 ? 3000 : 2300);
    if (plek > 1) $('.finale .rang', podium).insertAdjacentHTML('afterbegin',
      `<div class="verschijnt"><span>${plek}. ${veilig(t.naam)}, ${t.kaarten.length} op de tijdlijn</span><b>${t.punten}</b></div>`);
  }
  bekken(); confetti();
  finaleKlaar = true; finaleBezig = false;
  winnaarsscherm();
}
function einde() {
  if (finaleNr !== (state.finale || 0)) { finaleNr = state.finale || 0; if (!finaleBezig) finale(); return; }
  if (finaleKlaar) winnaarsscherm();
}
function winnaarsscherm() {
  const rij = [...state.teams].sort((a, b) => b.punten - a.punten || b.kaarten.length - a.kaarten.length);
  const eersten = rij.filter(t => t.punten === rij[0].punten && t.kaarten.length === rij[0].kaarten.length);
  podium.innerHTML = `<div class="winnaar">${kerstman(rij[0].id)}<div>
    <h1>${eersten.length > 1 ? `${new Intl.ListFormat('nl', { type: 'conjunction' }).format(eersten.map(t => veilig(t.naam)))} winnen samen` : `${veilig(rij[0].naam)} wint`}</h1>
    <p class="leden">${eersten.map(t => veilig(t.leden)).filter(Boolean).join(' en ')}</p>
    <div class="rang">${rij.map(t => `<div><span>${veilig(t.naam)}, ${t.kaarten.length} op de tijdlijn</span><b>${t.punten}</b></div>`).join('')}</div></div></div>`;
}

// ---------- afsluiter: filmpje over het hele scherm, na de winnaar ----------
let afsluiterNr = -1;
function afsluiter() {
  const a = state.afsluiter, aan = !!(a && a.aan && a.media && state.fase === 'einde' && !state.kerstpauze);
  const el = $('#afsluiter');
  if (!aan) { if (el) el.remove(); afsluiterNr = -1; return; }
  if (el && afsluiterNr === a.nr) return;
  if (el) el.remove();
  afsluiterNr = a.nr;
  const m = a.media, src = youtubeAdres(m, { autoplay: true, inloggen: state.youtubeInloggen });
  $('#doek').insertAdjacentHTML('beforeend', `<div id="afsluiter"><div class="yt volg" data-start="${m.start || 0}"><iframe src="${veilig(src)}" data-start="${m.start || 0}" data-eind="${m.eind || ''}" allow="autoplay; encrypted-media" title="Afsluiter" tabindex="-1"></iframe><div class="ytklaar">Fijne feestdagen!</div></div></div>`);
  volgSpeler($('#afsluiter iframe'));
}

function teken() {
  const sleutel = state.kerstpauze ? 'kerstpauze|' : state.fase === 'einde' ? `einde|${state.finale || 0}` : `${state.fase}|${state.item ? state.item.id : ''}`;
  const vraagAlGetoond = getoond.endsWith('|' + (state.item && state.item.id)) && /^(open|dicht)/.test(getoond);
  sfeer();
  if (state.kerstpauze) { if (getoond !== sleutel) pauze(); }
  else if (/^(open|dicht)$/.test(state.fase) ? !vraagAlGetoond : getoond !== sleutel || state.fase === 'lobby') {
    ({ lobby, open: vraag, dicht: vraag, uitslag, stand, tijdlijn, einde })[state.fase]();
    if (state.fase === 'open') { speelTeller = state.speel; speel(true); }
  }
  if (state.kerstpauze) { /* geen fragment tijdens de pauze */ }
  else if (state.speel !== speelTeller) { speelTeller = state.speel; speel(true); } else if (/open|dicht|uitslag/.test(state.fase)) speel(false);
  getoond = sleutel;
  const u = state.fase === 'uitslag' && !state.uitslag.barrage ? state.uitslag : null;
  $('#snoer').innerHTML = lichtsnoer(state.decennia, state.hoofd, u ? {
    nieuw: state.item.id,
    markers: state.teams.map(t => ({ team: t.id, jaar: u.teams[t.id].marker, goed: u.teams[t.id].goed })).filter(m => m.jaar),
  } : {});
  tekenRace();
  afsluiter();
  if (state.vooruit) { const p = new Image(); p.src = state.vooruit; }
}
// ---------- zachte speeldoosmuziek bij de foto's ----------
// Eén liedje per foto, op volgorde rond (geen herhaling achter elkaar). Stopt met uitfaden
// als de tijd bijna om is, bij pauze, bij de onthulling of als de quizmaster hem uitzet.
// Per foto speelt het liedje één keer: na heropenen of pauze begint het niet opnieuw.
// Bij pauze staat de klok stil: dan bewaart het item zelf hoeveel tijd er nog over is (rest).
const resterend = it => it.rest !== undefined ? it.rest : it.deadline - Date.now();
let liedje = null, liedjeVoor = '';
function fotoMuziek() {
  const it = state && state.item;
  const over = it ? resterend(it) / 1000 : 0;
  const wil = gestart && it && it.soort === 'foto' && state.fase === 'open' && !state.kerstpauze && !state.pauze && state.fotomuziek !== false && over > 1.5;
  if (!wil) { if (liedje) { liedje.stop(1.5); liedje = null; } return; }
  if (liedjeVoor === it.id) return;
  liedjeVoor = it.id;
  const nr = state.hoofd.filter(h => h.soort === 'foto').length % AANTAL_LIEDJES;
  try { liedje = speelLiedje(audio(), nr, { maxDuur: over - 2, beat: !!state.fotomuziekBeat }); } catch { liedje = null; }
}

function tik() {
  fotoMuziek();
  if (!state || !/open|dicht/.test(state.fase)) return;
  const over = state.fase === 'dicht' ? 0 : Math.max(0, Math.min(state.item.tijd, resterend(state.item) / 1000));
  const k = $('.klok', podium);
  if (!k) return;
  $('span', k).textContent = state.fase === 'dicht' ? 'Stop' : Math.ceil(over);
  $('i b', k).style.width = `${over / state.item.tijd * 100}%`;
  $$('.binnen div', podium).forEach(d => d.classList.toggle('ja', binnen.includes(d.dataset.team)));
}
setInterval(tik, 200);

$('#start .knop').onclick = () => {
  gestart = true; $('#start').hidden = true;
  try { audio().resume(); } catch { /* geen geluid */ }
  liedjeVoor = ''; // een foto die al open staat krijgt alsnog zijn muziekje
  if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  if (state && /open|dicht|uitslag/.test(state.fase) && !state.kerstpauze) speel(false);
  sfeer();
};
if ('wakeLock' in navigator) {
  const wakker = () => { if (!document.hidden) navigator.wakeLock.request('screen').catch(() => {}); };
  wakker(); document.addEventListener('visibilitychange', wakker);
}
if (!code) { $('#start').innerHTML = '<h1>Er is geen spel gekozen</h1><a class="knop" href="index.html">Vul de spelcode in</a>'; } else {
  volg(code, r => {
    if (r.offline) return meld('Geen verbinding. Ik blijf het proberen.');
    if (r.bestaatNiet) return meld(`Spel ${code} bestaat niet.`);
    if (r.nieuw || r.state) meld('');
    binnen = r.binnen; bezet = r.bezet; state = r.state;
    if (r.nieuw) teken();
    if (state.fase === 'lobby') $$('.ploegen div', podium).forEach(d => d.classList.toggle('ja', bezet.includes(d.dataset.team)));
    tik();
  }, 700);
}
