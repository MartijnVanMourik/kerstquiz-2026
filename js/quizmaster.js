import { backend, isDemo, nieuweCode, volg, veilig, $, $$ } from './backend.js';
import { beoordeel, bonusVolgorde, jokersVan, MAX_JOKERS, leesYoutube, youtubeAdres, controleer, leesbaar, maakDecennia, maakVolgorde, sorteer } from './regels.js';
import { kerstman, TEAMSTIJL } from './plaatjes.js';

const main = $('main');
const bewaard = { lees: k => localStorage.getItem('kqm:' + k), zet: (k, v) => v === null ? localStorage.removeItem('kqm:' + k) : localStorage.setItem('kqm:' + k, v) };
let code, state, prive, items = {}, binnen = [], bezet = [], bezig = false, volger;

function fout(e) { $('#fout').textContent = e ? (e.message || e) : ''; $('#fout').hidden = !e; }
// Iedere knop loopt hierdoor: nooit twee acties tegelijk, en fouten zijn zichtbaar.
async function doe(actie) {
  if (bezig) return;
  bezig = true; $$('button').forEach(b => { b.disabled = true; });
  const terug = code && structuredClone({ state, prive });
  try { fout(null); await actie(); } catch (e) {
    console.error(e); fout(e);
    if (terug) ({ state, prive } = terug); // niets half doen: dezelfde knop werkt gewoon nog een keer
  }
  bezig = false;
  if (code) tekenSpel(); else $$('button').forEach(b => { b.disabled = false; });
}
const knop = (sel, actie) => { const b = $(sel); if (b) b.onclick = () => doe(actie); };

// ---------- inloggen ----------
function inloggen() {
  main.innerHTML = `<h1>Quizmaster</h1><section><form class="velden">
    <label for="mail">E-mailadres</label><input class="veld" id="mail" type="email" autocomplete="username" required>
    <label for="ww">Wachtwoord</label><input class="veld" id="ww" type="password" autocomplete="current-password" required>
    <button class="knop">Inloggen</button></form></section>`;
  $('form').onsubmit = e => { e.preventDefault(); doe(async () => { await backend.login($('#mail').value, $('#ww').value); await voorbereiden(); }); };
}

// ---------- voorbereiden ----------
async function voorbereiden(bron = isDemo ? 'demo' : 'mijn') {
  let data = null, laadfout = '', rapport = { fouten: [], tips: [] };
  try { data = await backend.laadItems(bron); rapport = controleer(data, await backend.bestanden(bron)); } catch (e) { laadfout = e.message; }
  const oud = bewaard.lees('code'), ploegen = JSON.parse(bewaard.lees('teams') || '{}');
  const mee = data && data.items ? data.items.filter(i => !i.reserve) : [];
  const tel = s => mee.filter(i => i.soort === s).length;
  const lijst = (r, k) => r.length ? `<ul class="${k}">${r.slice(0, 40).map(x => `<li>${veilig(x)}</li>`).join('')}</ul>` : '';
  main.innerHTML = `<h1>${veilig((data && data.titel) || 'Kerstquiz')}</h1>
    ${isDemo ? '<p class="demo"><b>Demomodus.</b> Er is nog geen Supabase ingesteld in config.js. Tv, teams en quizmaster werken nu alleen als vensters in deze ene browser.</p>' : ''}
    ${oud ? `<section><h2>Er loopt nog een spel: ${veilig(oud)}</h2><div class="regel"><button class="knop" id="verder">Verder spelen</button><button class="knop licht" id="weg">Spel verwijderen</button></div></section>` : ''}
    <section><h2>Vragen</h2>
      ${isDemo ? '' : `<div class="regel" style="margin-bottom:12px"><button class="knop ${bron === 'mijn' ? '' : 'licht'}" id="mijn">Mijn quiz</button><button class="knop ${bron === 'demo' ? '' : 'licht'}" id="demo">Voorbeeldvragen</button></div>`}
      ${laadfout ? `<p>${veilig(laadfout)}</p>` : `<p>${mee.length} items: ${tel('foto')} foto's, ${tel('muziek')} nummers, ${tel('film')} fragmenten en ${tel('nieuws')} nieuwsberichten.${data.items.length > mee.length ? ` ${data.items.length - mee.length} in reserve.` : ''}</p>
        ${rapport.fouten.length ? `<p><b>Los dit eerst op</b></p>${lijst(rapport.fouten, 'fouten')}` : '<p>Alle items zijn compleet.</p>'}
        ${rapport.tips.length ? `<p style="margin-top:10px"><b>Let op</b></p>${lijst(rapport.tips, '')}` : ''}`}
      ${bron === 'mijn' ? `<div class="regel" style="margin-top:14px"><label class="knop licht">items.json, foto's en fragmenten uploaden<input type="file" id="bestanden" multiple hidden></label></div><p class="stil" id="voortgang" style="margin-top:8px">Foto's worden verkleind en raken hun locatiegegevens kwijt. Een bestand met dezelfde naam wordt vervangen.</p>` : ''}
    </section>
    <section><h2>Teams</h2><div class="velden">${Object.entries(TEAMSTIJL).map(([id, s]) => `<div class="ploeg">${kerstman(id)}
      <input class="veld" data-naam="${id}" aria-label="Teamnaam" value="${veilig((ploegen[id] || {}).naam || s.naam)}"><input class="veld" data-leden="${id}" aria-label="Leden van ${veilig(s.naam)}" placeholder="Wie zitten erin?" value="${veilig((ploegen[id] || {}).leden)}"></div>`).join('')}</div>
      <p class="stil" style="margin-top:10px">Maak een teamnaam leeg als je met minder teams speelt.</p></section>
    ${data && data.items && data.items.some(i => i.youtube || i.youtubeNa || i.media || i.mediaNa) ? `<section><h2>Fragmenten testen</h2>
      <p class="stil">Speel elk fragment vooraf af. Zo zie je of het goed begint en of YouTube het niet blokkeert of met reclame begint. Bij muziek hoor je op de tv alleen het geluid.</p>
      <div id="speler" class="testspeler" hidden></div>
      <ul class="testlijst">${testItems(data).flatMap(i => [['youtube', 'media', ''], ['youtubeNa', 'mediaNa', ' (onthulling)']]
        .filter(([y, m]) => i[y] || i[m]).map(([y, m, extra]) => `<li><button class="klein" data-test="${veilig(i.id)}" data-y="${y}" data-m="${m}">Afspelen</button>
        <span>${i.datum ? `${leesbaar(i.datum)}: ` : ''}${veilig(i.titel)}${extra}</span></li>`)).join('')}</ul></section>` : ''}
    <button class="knop hoofdknop" id="start" ${laadfout || rapport.fouten.length ? 'hidden' : ''}>Spel klaarzetten</button>`;
  knop('#mijn', () => voorbereiden('mijn')); knop('#demo', () => voorbereiden('demo'));
  knop('#verder', () => hervat(oud));
  knop('#weg', async () => { if (confirm(`Spel ${oud} verwijderen? De stand is dan weg.`)) { await backend.verwijder(oud); bewaard.zet('code', null); await voorbereiden(bron); } });
  knop('#start', () => klaarzetten(data, bron));
  $$('[data-test]').forEach(b => { b.onclick = async () => {
    const it = testItems(data).find(i => i.id === b.dataset.test), speler = $('#speler');
    speler.hidden = false;
    try {
      const y = leesYoutube(it[b.dataset.y]), naam = it[b.dataset.m];
      if (y) speler.innerHTML = `<div class="yt"><iframe src="${veilig(youtubeAdres(y, { inloggen: !!(data && data.instellingen && data.instellingen.youtubeInloggen) }))}" allow="autoplay; encrypted-media" title="Testfragment"></iframe></div><p class="stil">Van ${y.start} ${y.eind ? `tot ${y.eind} seconden` : 'seconden tot het eind'}</p>`;
      else if (naam) {
        const url = veilig(await backend.mediaUrl(bron, naam)), soort = soortBestand(naam);
        speler.innerHTML = soort === 'geluid' ? `<audio src="${url}" controls autoplay></audio>` : soort === 'video' ? `<video src="${url}" controls autoplay></video>` : `<img src="${url}" alt="">`;
      } else speler.textContent = 'Deze link kan ik niet lezen.';
    } catch (e) { speler.textContent = e.message; }
    speler.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }; });
  if ($('#bestanden')) $('#bestanden').onchange = e => { const f = [...e.target.files]; doe(async () => { await uploaden(f); await voorbereiden('mijn'); }); };
}

async function uploaden(bestanden) {
  const mis = [];
  for (const [n, b] of bestanden.entries()) {
    $('#voortgang').textContent = `${n + 1} van ${bestanden.length}: ${b.name}`;
    try {
      if (!/^[\w .()-]+$/.test(b.name)) throw new Error(`${b.name}: gebruik alleen gewone letters, cijfers, spaties, punten en streepjes in de bestandsnaam`);
      if (/\.hei[cf]$/i.test(b.name)) throw new Error(`${b.name}: HEIC kan de tv niet tonen. Zet de foto eerst om naar JPG (op de iPhone: Instellingen > Camera > Formaten > Meest compatibel, of exporteer als JPG)`);
      await backend.upload(await verklein(b), b.name);
    } catch (e) { mis.push(e.message); }
  }
  if (mis.length) alert('Niet gelukt:\n\n' + mis.join('\n'));
}
async function verklein(b) {
  if (!/\.(jpe?g|png|webp)$/i.test(b.name)) return b;
  const beeld = await createImageBitmap(b, { imageOrientation: 'from-image' }).catch(() => { throw new Error(`${b.name}: deze foto is niet te lezen`); });
  const f = Math.min(1, 1600 / Math.max(beeld.width, beeld.height)), c = document.createElement('canvas');
  c.width = Math.round(beeld.width * f); c.height = Math.round(beeld.height * f);
  c.getContext('2d').drawImage(beeld, 0, 0, c.width, c.height);
  const soort = /\.png$/i.test(b.name) ? 'image/png' : /\.webp$/i.test(b.name) ? 'image/webp' : 'image/jpeg';
  return new Promise((ok, nee) => c.toBlob(x => x ? ok(x) : nee(new Error(`${b.name}: verkleinen lukte niet`)), soort, 0.86));
}

async function klaarzetten(data, bron) {
  const s = { tijd: 35, klokVoorEinde: 30, laadtijd: 5, verbergStandLaatste: 5, jokerVanaf: 5, volgorde: 'afwisselen', ...(data.instellingen || {}) };
  const teams = Object.keys(TEAMSTIJL).map(id => ({ id, naam: $(`[data-naam=${id}]`).value.trim(), leden: $(`[data-leden=${id}]`).value.trim(), punten: 0, kaarten: [], jokers: 1 })).filter(t => t.naam);
  if (!teams.length) throw new Error('Vul minstens één teamnaam in.');
  bewaard.zet('teams', JSON.stringify(Object.fromEntries(teams.map(t => [t.id, t]))));
  items = Object.fromEntries(data.items.map(i => [i.id, i]));
  const volgorde = maakVolgorde(data.items, s.volgorde === 'afwisselen');
  code = nieuweCode();
  state = { titel: data.titel || 'Kerstquiz', fase: 'lobby', teams, decennia: maakDecennia(volgorde.map(id => items[id])), hoofd: [], nummer: 0, totaal: volgorde.length, doel: Math.round(volgorde.length * 0.8), item: null, uitslag: null, standVerborgen: false, speel: 0, pauze: false, jokerVanaf: s.jokerVanaf,
    sfeer: s.sfeermuziek ? leesYoutube(s.sfeermuziek) : null, kerstpauze: false, youtubeInloggen: !!s.youtubeInloggen, fotomuziek: s.fotomuziek !== false, fotomuziekBeat: !!s.fotomuziekBeat };
  prive = { bron, volgorde, index: -1, begin: null, instellingen: s };
  await bewaar(); bewaard.zet('code', code); begin();
}
async function hervat(c) {
  const r = await backend.haalAlles(c);
  if (!r) { bewaard.zet('code', null); throw new Error(`Spel ${c} bestaat niet meer.`); }
  const data = await backend.laadItems(r.prive.bron);
  items = Object.fromEntries(data.items.map(i => [i.id, i]));
  code = c; state = r.state; prive = r.prive; begin();
}
const bewaar = () => backend.bewaar(code, state, prive);
function begin() {
  if (volger) volger.stop();
  volger = volg(code, r => {
    if (r.offline) return fout('Geen verbinding. Ik blijf het proberen.');
    if (!r.bezet) return;
    if ($('#fout').textContent.startsWith('Geen verbinding')) fout(null);
    const anders = JSON.stringify([binnen, bezet]) !== JSON.stringify([r.binnen, r.bezet]);
    binnen = r.binnen; bezet = r.bezet;
    if (anders && !bezig) tekenSpel();
  });
  if ('wakeLock' in navigator) { const w = () => { if (!document.hidden) navigator.wakeLock.request('screen').catch(() => {}); }; w(); document.addEventListener('visibilitychange', w); }
}

// ---------- spelverloop ----------
// Voor "Fragmenten testen": de items plus de filmpjes uit de instellingen.
function testItems(data) {
  const inst = data.instellingen || {};
  return [...data.items,
    inst.barrage && inst.barrage.youtube && { id: '__barrage', titel: `Barragevraag (alleen bij gelijke stand)${inst.barrage.titel ? `: ${inst.barrage.titel}` : ''}`, youtube: inst.barrage.youtube },
    inst.afsluiter && { id: '__afsluiter', titel: 'Afsluiter na de winnaar', youtube: inst.afsluiter },
    inst.sfeermuziek && { id: '__sfeer', titel: 'Sfeermuziek in de lobby en de pauze', youtube: inst.sfeermuziek }].filter(Boolean);
}
const nu = () => items[prive.volgorde[prive.index]];
// ---------- barrage en afsluiter ----------
// Barrage: als er na het laatste item teams gelijk bovenaan staan, kan de quizmaster een
// schattingsvraag starten (instellingen.barrage). Alleen de gelijke teams tikken een getal in;
// wie er het dichtst bij zit krijgt 1 punt. Afsluiter: een filmpje (instellingen.afsluiter)
// dat na de bekendmaking van de winnaar op de tv speelt.
const BARRAGE = '__barrage';
const isBarrage = () => !!(state.item && state.item.id === BARRAGE);
const barrageInst = () => prive.instellingen.barrage;
const huidig = () => isBarrage() ? { datum: String(barrageInst().antwoord), titel: 'Barrage: het goede antwoord', uitleg: barrageInst().uitleg || '' } : nu();
function gelijkBovenaan() {
  const top = Math.max(...state.teams.map(t => t.punten));
  const wie = state.teams.filter(t => t.punten === top);
  return wie.length > 1 ? wie : [];
}
async function startBarrage() {
  const b = barrageInst(), wie = gelijkBovenaan();
  if (!b || typeof b.antwoord !== 'number') throw new Error('De barrage heeft geen antwoord (instellingen.barrage.antwoord) in items.json.');
  if (!wie.length) throw new Error('Er staan geen teams meer gelijk bovenaan.');
  const media = b.youtube ? leesYoutube(b.youtube) : null;
  const tijd = b.tijd || prive.instellingen.tijd;
  const wacht = Math.max(0, (await duurVan(media)) - (prive.instellingen.klokVoorEinde ?? 30));
  const laad = media ? (prive.instellingen.laadtijd ?? 5) : 0;
  Object.assign(state, {
    fase: 'open', uitslag: null, pauze: false, kerstpauze: false, speel: state.speel + 1, vooruit: null, barrageGedaan: true,
    item: { id: BARRAGE, soort: 'barrage', vraag: b.vraag || 'Schatvraag', tekst: '', media, tijd, deadline: Date.now() + (wacht + tijd + laad) * 1000, bonus: null, teams: wie.map(t => t.id) },
  });
  await bewaar();
}
async function onthulBarrage() {
  if (state.fase === 'open') await sluit();
  const b = barrageInst(), antwoorden = await backend.antwoorden(code, BARRAGE), teams = {};
  for (const id of state.item.teams) {
    const g = antwoorden[id] && Number.isFinite(+antwoorden[id].getal) && antwoorden[id].getal !== '' ? Math.round(+antwoorden[id].getal) : null;
    teams[id] = { getal: g, afstand: g === null ? null : Math.abs(g - b.antwoord), wint: false };
  }
  const afstanden = Object.values(teams).map(r => r.afstand).filter(a => a !== null);
  const best = afstanden.length ? Math.min(...afstanden) : null;
  const winnaars = Object.keys(teams).filter(id => best !== null && teams[id].afstand === best);
  if (winnaars.length === 1) { // bij gelijke afstand geen punt: dan beslist het aantal kaarten op de tijdlijn, daarna zijn er twee winnaars
    teams[winnaars[0]].wint = true;
    state.teams = state.teams.map(t => t.id === winnaars[0] ? { ...t, punten: t.punten + 1 } : t);
  }
  state.uitslag = { barrage: true, antwoord: b.antwoord, eenheid: b.eenheid || '', titel: b.titel || 'Barrage', uitleg: b.uitleg || '', mediaNa: null, teams, gelijk: winnaars.length > 1 };
  state.fase = 'uitslag';
  await bewaar();
}
async function afsluiter(aan) {
  const a = prive.instellingen.afsluiter;
  state.afsluiter = { aan, nr: ((state.afsluiter && state.afsluiter.nr) || 0) + (aan ? 1 : 0), media: a ? leesYoutube(a) : null };
  await bewaar();
}
const soortBestand = n => /\.(mp3|m4a|aac|ogg|wav)$/i.test(n) ? 'geluid' : /\.(mp4|webm|m4v|mov)$/i.test(n) ? 'video' : 'beeld';
const maakMedia = async naam => naam ? { type: soortBestand(naam), url: await backend.mediaUrl(prive.bron, naam) } : null;

// Hoe lang duurt een fragment? YouTube: uit de link. Eigen geluid of video: de browser
// leest het even uit (hooguit 4 seconden wachten). Een foto of tekst: 0.
async function duurVan(media) {
  if (!media) return 0;
  if (media.type === 'youtube') return Math.max(0, media.eind - media.start);
  if (media.type !== 'geluid' && media.type !== 'video') return 0;
  return new Promise(klaar => {
    const el = document.createElement(media.type === 'video' ? 'video' : 'audio');
    const t = setTimeout(() => klaar(0), 4000);
    el.preload = 'metadata';
    el.onloadedmetadata = () => { clearTimeout(t); klaar(Number.isFinite(el.duration) ? el.duration : 0); };
    el.onerror = () => { clearTimeout(t); klaar(0); };
    el.src = media.url;
  });
}

async function volgende() {
  const id = prive.volgorde[prive.index + 1];
  if (!id) { state.fase = 'einde'; state.standVerborgen = false; state.item = null; state.uitslag = null; return bewaar(); }
  const it = items[id];
  if (!it) throw new Error(`Item ${id} staat niet meer in items.json.`);
  const media = it.youtube ? leesYoutube(it.youtube) : await maakMedia(it.media);
  const straks = items[prive.volgorde[prive.index + 2]];
  const vooruit = straks && straks.media && soortBestand(straks.media) === 'beeld' ? (await maakMedia(straks.media)).url : null;
  const tijd = it.tijd || prive.instellingen.tijd;
  // Bij een lang fragment begint de bedenktijd pas te lopen als het fragment nog
  // 'klokVoorEinde' seconden duurt (standaard 30). Teams kunnen al eerder antwoorden.
  const voorEinde = prive.instellingen.klokVoorEinde ?? 30;
  const wacht = Math.max(0, (await duurVan(media)) - voorEinde);
  // Een YouTube-filmpje heeft even nodig om te laden (zeker met een adblocker): die seconden
  // gaan niet van de bedenktijd af.
  const laad = media && media.type === 'youtube' ? (prive.instellingen.laadtijd ?? 5) : 0;
  prive.index++; prive.begin = prive.begin || Date.now();
  Object.assign(state, {
    fase: 'open', nummer: prive.index + 1, totaal: prive.volgorde.length, uitslag: null, pauze: false, kerstpauze: false, speel: state.speel + 1, vooruit,
    standVerborgen: prive.volgorde.length - prive.index <= prive.instellingen.verbergStandLaatste,
    // Datum, titel en uitleg gaan pas bij de onthulling mee.
    item: { id, soort: it.soort, vraag: it.vraag || '', tekst: it.tekst || '', media, tijd, deadline: Date.now() + (wacht + tijd + laad) * 1000,
      bonus: it.bonus ? { vraag: it.bonus.vraag, opties: bonusVolgorde(it.bonus.opties.length, code + it.id).map(n => it.bonus.opties[n]) } : null },
  });
  await bewaar();
}
// Bij pauze staat de klok stil: dan bewaart het item zelf hoeveel tijd er nog over is (rest).
const resterend = it => it.rest !== undefined ? it.rest : it.deadline - Date.now();
function klokStil() { if (state.fase === 'open') state.item.rest = Math.max(0, resterend(state.item)); }
function klokVerder() { if (state.item && state.item.rest !== undefined) { state.item.deadline = Date.now() + state.item.rest; delete state.item.rest; } }
// Na het sluiten loopt een gepauzeerd fragment weer door, zodat het bij de onthulling te zien is.
async function sluit() { klokVerder(); state.fase = 'dicht'; await bewaar(); }
async function onthul() {
  state.pauze = false;
  if (isBarrage()) return onthulBarrage();
  if (state.fase === 'open') await sluit(); // eerst dicht, dan pas de antwoorden ophalen
  const it = nu(), antwoorden = await backend.antwoorden(code, it.id), teams = {};
  const mediaNa = it.youtubeNa ? { ...leesYoutube(it.youtubeNa), beeld: true } : await maakMedia(it.mediaNa);
  const start = prive.index === 0; // het eerste item komt als startkaart bij iedereen op de tijdlijn
  const nieuw = state.teams.map(t => {
    const a = antwoorden[t.id];
    const j = jokersVan(t);
    const mag = prive.index + 1 >= (state.jokerVanaf ?? 1); // jokers pas vanaf een bepaald item
    // De telefoon kreeg de opties gehusseld: zoek op waar het goede antwoord daar stond.
    const getoond = it.bonus ? { ...it, bonus: { ...it.bonus, goed: bonusVolgorde(it.bonus.opties.length, code + it.id).indexOf(it.bonus.goed) } } : it;
    const r = teams[t.id] = beoordeel(t.kaarten, getoond, a && { ...a, joker: !!a.joker && j > 0 && mag });
    const erna = j - (r.joker ? 1 : 0) + (r.jaarGoed ? 1 : 0);
    if (r.jaarGoed && erna > MAX_JOKERS) r.jokerVol = true; // exacte jaar goed, maar het team zit al op het maximum
    return { ...t, punten: t.punten + r.punten, jokers: Math.min(MAX_JOKERS, erna),
      kaarten: r.goed || start ? sorteer([...t.kaarten, { id: it.id, datum: it.datum, titel: it.titel }]) : t.kaarten };
  });
  state.teams = nieuw;
  state.uitslag = { start, datum: it.datum, titel: it.titel, van: it.van || '', uitleg: it.uitleg || '', mediaNa, teams, bonus: it.bonus ? it.bonus.opties[it.bonus.goed] : '' };
  state.hoofd = [...state.hoofd, { id: it.id, soort: it.soort, datum: it.datum, titel: it.titel }];
  state.fase = 'uitslag';
  await bewaar();
}
async function overslaan() {
  if (!confirm('Dit item overslaan? Het telt dan voor niemand.')) return;
  prive.volgorde.splice(prive.index, 1); prive.index--;
  await volgende();
}
// Inkorten haalt eerst andere items weg en pas daarna foto's, gelijk verdeeld over wat nog komt.
async function inkorten() {
  const rest = prive.volgorde.slice(prive.index + 1);
  const n = parseInt(prompt(`Er komen nog ${rest.length} items. Hoeveel wil je er nog spelen? Foto's blijven zo lang mogelijk staan.`, rest.length), 10);
  if (!Number.isInteger(n) || n < 0 || n >= rest.length) return;
  let weg = rest.length - n;
  const over = new Set(rest);
  // Het slotitem (laatste: true) blijft staan; dat gaat er pas uit als er verder niets meer over is.
  const blijf = i => items[i].laatste;
  for (const groep of [rest.filter(i => !blijf(i) && items[i].soort !== 'foto'), rest.filter(i => !blijf(i) && items[i].soort === 'foto'), rest.filter(blijf)]) {
    const k = Math.min(weg, groep.length);
    for (let i = 0; i < k; i++) over.delete(groep[Math.floor((i + .5) * groep.length / k)]);
    weg -= k;
  }
  prive.volgorde = [...prive.volgorde.slice(0, prive.index + 1), ...rest.filter(i => over.has(i))];
  state.totaal = prive.volgorde.length;
  await bewaar();
}

function tempo() {
  if (!prive.begin) return '';
  const gedaan = prive.index + (/uitslag|stand|tijdlijn/.test(state.fase) ? 1 : 0), min = (Date.now() - prive.begin) / 60000;
  const per = gedaan >= 3 ? min / gedaan : 1.8, klaar = new Date(Date.now() + (prive.volgorde.length - gedaan) * per * 60000);
  return `${Math.round(min)} min bezig, klaar rond ${klaar.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })}`;
}

function tekenSpel() {
  const f = state.fase, it = huidig(), straks = items[prive.volgorde[prive.index + 1]], spelend = f === 'open' || f === 'dicht';
  const meedoend = isBarrage() ? state.item.teams.length : state.teams.length;
  const hoofd = { lobby: ['Start met item 1', volgende], open: [binnen.length >= meedoend ? 'Alle teams binnen: onthul' : 'Stop de tijd en onthul', onthul],
    dicht: ['Onthul het antwoord', onthul], einde: null }[f];
  const gelijk = !straks && /uitslag|stand|tijdlijn/.test(f) && barrageInst() && !state.barrageGedaan ? gelijkBovenaan() : [];
  const actie = f === 'einde' ? null : hoofd || (gelijk.length ? [`Gelijke stand: barragevraag voor ${new Intl.ListFormat('nl', { type: 'conjunction' }).format(gelijk.map(t => t.naam))}`, startBarrage]
    : straks ? [`Start item ${prive.index + 2}`, volgende] : ['Toon de winnaar', volgende]);
  const url = p => new URL(p, location.href).href;
  main.innerHTML = `<div class="kop"><h1>${f === 'lobby' ? `Spelcode ${code}` : f === 'einde' ? 'Afgelopen' : `Item ${prive.index + 1} van ${prive.volgorde.length}`}</h1><span class="stil">${tempo()}</span></div>
    ${f === 'lobby' ? `<section><h2>Open deze schermen</h2><div class="regel"><a class="knop" target="_blank" href="tv.html?spel=${code}">Tv-scherm</a>${isDemo ? state.teams.map(t => `<a class="knop" target="_blank" style="background:${TEAMSTIJL[t.id].kleur}" href="team.html?spel=${code}&team=${t.id}">${veilig(t.naam)}</a>`).join('') : ''}</div>
      <p class="stil" style="margin-top:10px">${isDemo ? 'Kies in elk teamvenster hetzelfde team als op de knop.' : `Op een ander apparaat: ga naar ${veilig(url('index.html'))} en vul de spelcode in.`}</p></section>` : ''}
    ${actie ? `<button class="knop hoofdknop ${f === 'open' ? 'stop' : ''}" id="hoofd">${veilig(actie[0])}</button>` : ''}
    ${gelijk.length ? '<p class="stil" style="margin:-6px 0 14px"><button class="knop licht" id="zonder">Zonder barrage naar de winnaar</button></p>' : ''}
    ${f === 'einde' && prive.instellingen.afsluiter ? `<button class="knop hoofdknop" id="afsluiter">${state.afsluiter && state.afsluiter.aan ? 'Afsluiter stoppen (terug naar de winnaar)' : 'Afsluiter afspelen'}</button>` : ''}
    ${it && f !== 'einde' ? `<section class="nu">${f === 'open' ? '<span class="teller"></span>' : ''}<p class="jaar">${leesbaar(it.datum)}</p><p class="titel">${veilig(it.titel)}</p>
      ${it.van ? `<p>Foto van ${veilig(it.van)}</p>` : ''}${it.uitleg ? `<p>${veilig(it.uitleg)}</p>` : ''}${it.bonus ? `<p>Bonus: ${veilig(it.bonus.opties[it.bonus.goed])}</p>` : ''}
      ${spelend || f === 'uitslag' ? `<div class="regel" style="margin-top:12px"><button class="knop licht" id="opnieuw">Fragment opnieuw</button><button class="knop licht" id="pauze">${state.pauze ? 'Fragment verder' : 'Fragment pauzeren'}</button>
      ${f === 'open' ? '<button class="knop licht" id="extra">15 seconden erbij</button>' : f === 'dicht' ? '<button class="knop licht" id="extra">Heropenen: 15 seconden erbij</button>' : ''}${spelend && !isBarrage() ? '<button class="knop licht" id="over">Overslaan</button>' : ''}</div>` : ''}</section>` : ''}
    <section><h2>Teams</h2><div class="stand">${state.teams.map(t => `<div>${kerstman(t.id)}<span><b>${veilig(t.naam)}</b><small>${
      !bezet.includes(t.id) ? 'nog geen telefoon' : spelend && isBarrage() && !state.item.teams.includes(t.id) ? 'kijkt mee' : spelend ? (binnen.includes(t.id) ? 'antwoord binnen' : 'denkt na') : `${t.kaarten.length} op de tijdlijn, ${jokersVan(t)} ${jokersVan(t) === 1 ? 'joker' : 'jokers'}`}</small></span><b class="p">${t.punten}</b>
      <span class="regel"><button class="klein" data-min="${t.id}" aria-label="Punt eraf">−</button><button class="klein" data-plus="${t.id}" aria-label="Punt erbij">+</button><button class="klein" data-vrij="${t.id}" ${bezet.includes(t.id) ? '' : 'hidden'}>Andere telefoon</button></span></div>`).join('')}</div></section>
    <section><h2>Op de tv</h2><div class="regel">
      ${/uitslag|stand|tijdlijn/.test(f) ? `<button class="knop licht" id="stand">Tussenstand</button><button class="knop licht" id="tijdlijn">Hele tijdlijn</button>` : ''}
      ${f !== 'einde' ? `<button class="knop licht" id="fotomuziek">Muziek bij foto's: ${state.fotomuziek === false ? 'uit' : 'aan'}</button>` : ''}
      ${/uitslag|stand|tijdlijn/.test(f) ? `<button class="knop licht" id="kerstpauze">${state.kerstpauze ? 'Pauze voorbij' : 'Pauze met kerstscherm'}</button>` : ''}
      ${!/lobby|einde/.test(f) && straks ? '<button class="knop licht" id="kort">Quiz inkorten</button>' : ''}
      ${f === 'einde' ? '<button class="knop licht" id="finale">Finale opnieuw afspelen</button>' : ''}
      <a class="knop licht" target="_blank" href="tv.html?spel=${code}">Tv-scherm openen</a><button class="knop licht" id="terug">Naar het beginscherm</button></div>
      ${straks && f !== 'lobby' ? `<p class="stil" style="margin-top:12px">Hierna: ${veilig(straks.titel)} (${leesbaar(straks.datum)})</p>` : ''}</section>`;
  if (actie) knop('#hoofd', actie[1]);
  knop('#zonder', volgende);
  knop('#afsluiter', () => afsluiter(!(state.afsluiter && state.afsluiter.aan)));
  knop('#opnieuw', async () => { state.speel++; state.pauze = false; klokVerder(); await bewaar(); });
  knop('#pauze', async () => { state.pauze = !state.pauze; if (state.pauze) klokStil(); else klokVerder(); await bewaar(); });
  knop('#extra', async () => {
    if (state.fase === 'dicht') { // klok was al om: de vraag gaat weer open, nog 15 seconden
      state.fase = 'open'; state.pauze = false; state.item.deadline = Date.now() + 15000; state.item.tijd = Math.max(state.item.tijd, 15);
    } else if (state.item.rest !== undefined) { state.item.rest += 15000; state.item.tijd += 15; // tijdens pauze
    } else { state.item.deadline = Math.max(state.item.deadline, Date.now()) + 15000; state.item.tijd += 15; }
    await bewaar();
  });
  knop('#over', overslaan); knop('#kort', inkorten);
  knop('#fotomuziek', async () => { state.fotomuziek = state.fotomuziek === false; await bewaar(); });
  knop('#kerstpauze', async () => {
    state.kerstpauze = !state.kerstpauze;
    if (state.kerstpauze && state.fase === 'uitslag') state.fase = 'stand'; // na de pauze niet opnieuw het fragment
    await bewaar();
  });
  knop('#finale', async () => { state.finale = (state.finale || 0) + 1; if (state.afsluiter) state.afsluiter.aan = false; await bewaar(); });
  knop('#stand', async () => { state.fase = 'stand'; state.kerstpauze = false; await bewaar(); });
  knop('#tijdlijn', async () => { state.fase = 'tijdlijn'; state.kerstpauze = false; await bewaar(); });
  knop('#terug', async () => { volger.stop(); code = null; await voorbereiden(); });
  for (const [a, d] of [['min', -1], ['plus', 1]]) $$(`[data-${a}]`).forEach(b => { b.onclick = () => doe(async () => {
    const t = state.teams.find(x => x.id === b.dataset[a]); t.punten = Math.max(0, t.punten + d); await bewaar(); }); });
  $$('[data-vrij]').forEach(b => { b.onclick = () => doe(async () => {
    if (confirm('Dit team loskoppelen van de huidige telefoon? Daarna kan een andere telefoon het team kiezen. Punten en tijdlijn blijven staan.')) await backend.vrijgeven(code, b.dataset.vrij); }); });
  tik();
}
function tik() {
  if (!code || !state || state.fase !== 'open') return;
  const over = resterend(state.item) / 1000;
  if ($('.teller')) $('.teller').textContent = Math.max(0, Math.ceil(Math.min(state.item.tijd, over)));
  if (over < -1.2 && !bezig && state.item.rest === undefined) doe(sluit); // kleine marge voor antwoorden die nog onderweg zijn
}
setInterval(tik, 250);

doe(async () => { if (await backend.ingelogd()) await voorbereiden(); else inloggen(); });
