// De spelregels. Geen scherm, geen netwerk: alles hier is los te testen
// (zie test/regels.test.mjs).

const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli',
  'augustus', 'september', 'oktober', 'november', 'december'];
export const SOORTEN = ['foto', 'muziek', 'film', 'nieuws'];

// Een datum is '1987', '1987-06' of '1987-06-14'.
export const jaarVan = d => parseInt(d, 10);
export const decenniumVan = d => Math.floor(jaarVan(d) / 10) * 10;

export function leesbaar(d) {
  const [j, m, dag] = d.split('-');
  if (!m) return j;
  return (dag ? parseInt(dag, 10) + ' ' : '') + MAANDEN[parseInt(m, 10) - 1] + ' ' + j;
}

export function decenniumNaam(dec) {
  return dec < 2000 ? `jaren ${String(dec % 100).padStart(2, '0')}` : `${dec}-${dec + 9}`;
}

// Vergelijkt zo precies als beide datums toelaten. Van een nummer weten we vaak
// alleen het jaar: '1987' en '1987-06' gelden dan als gelijk (0).
export function vergelijk(a, b) {
  const n = Math.min(a.length, b.length);
  const x = a.slice(0, n), y = b.slice(0, n);
  return x < y ? -1 : x > y ? 1 : 0;
}

// Voor de weergave: van een item met alleen een jaar weten we de maand niet, dus het
// staat midden in dat jaar (tussen juni en juli). Voor de punten maakt dit niet uit:
// daar telt vergelijk(), waarin een jaar gelijk is aan elke datum in dat jaar.
const sleutel = d => (d.length === 4 ? d + '-06-99' : d.length === 7 ? d + '-99' : d);
export const sorteer = kaarten =>
  [...kaarten].sort((a, b) => { const x = sleutel(a.datum), y = sleutel(b.datum); return x < y ? -1 : x > y ? 1 : 0; });

// Plek op een doorlopende tijdlijn: 1987 → 1987,5; juni 1987 → 1987,46; 14 juni 1987 → 1987,45.
export function tijdstip(d) {
  const [j, m, dag] = d.split('-').map(Number);
  if (!m) return j + 0.5;
  return j + (m - 1 + (dag ? (dag - 0.5) / 31 : 0.5)) / 12;
}

export const inDecennium = (kaarten, dec) =>
  sorteer(kaarten.filter(k => decenniumVan(k.datum) === dec));

// Een YouTube-fragment mag een link zijn ("https://youtu.be/abc?t=65") of een object
// { id, start, eind, duur, beeld }. Tijden mogen seconden zijn of "1:05".
// Zonder eind duurt een fragment standaard 20 seconden.
export const STANDAARD_DUUR = 20;
const seconden = v => {
  if (v === undefined || v === null || v === '') return undefined;
  if (typeof v === 'number') return v;
  const t = String(v).trim().replace(/s$/, '');
  if (/^\d+(\.\d+)?$/.test(t)) return parseFloat(t);
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(t);
  if (m && (m[1] || m[2])) return (+(m[1] || 0)) * 3600 + (+(m[2] || 0)) * 60 + (+(m[3] || 0));
  const d = t.split(':').map(Number);
  return d.every(n => Number.isFinite(n)) ? d.reduce((a, n) => a * 60 + n, 0) : NaN;
};
export function leesYoutube(v) {
  if (!v) return null;
  const o = typeof v === 'string' ? { link: v } : { ...v };
  let { id, start } = o;
  const link = o.link || (id && /[/.]/.test(id) ? id : null);
  if (link) {
    let u;
    try { u = new URL(/^https?:/.test(link) ? link : 'https://' + link); } catch { return null; }
    id = u.hostname.endsWith('youtu.be') ? u.pathname.slice(1).split('/')[0]
      : u.searchParams.get('v') || (/\/(?:embed|shorts|live)\/([\w-]+)/.exec(u.pathname) || [])[1];
    if (start === undefined) start = u.searchParams.get('t') || u.searchParams.get('start') || undefined;
  }
  if (!id || !/^[\w-]{6,20}$/.test(id)) return null;
  const s = seconden(start) ?? 0, eind = seconden(o.eind), duur = seconden(o.duur);
  if (!Number.isFinite(s) || (eind !== undefined && !Number.isFinite(eind)) || (duur !== undefined && !Number.isFinite(duur))) return null;
  return { type: 'youtube', id, start: Math.floor(s), eind: Math.ceil(eind !== undefined ? eind : s + (duur || STANDAARD_DUUR)), beeld: o.beeld };
}

// Standaard via youtube-nocookie.com (geen cookies). Met inloggen: true via youtube.com, zodat
// een ingelogde YouTube Premium-gebruiker geen reclame krijgt (werkt in Chrome).
export const youtubeDomein = inloggen => (inloggen ? 'www.youtube.com' : 'www.youtube-nocookie.com');
export function youtubeAdres(m, { autoplay = true, inloggen = false } = {}) {
  const q = new URLSearchParams({ autoplay: autoplay ? 1 : 0, controls: 0, rel: 0, playsinline: 1, iv_load_policy: 3,
    disablekb: 1, fs: 0, modestbranding: 1, enablejsapi: 1, start: m.start || 0 });
  if (m.eind) q.set('end', m.eind);
  // Met origin stuurt de speler berichten terug, zo merkt de tv wanneer een fragment klaar is.
  if (typeof location !== 'undefined' && /^https?:/.test(location.origin)) q.set('origin', location.origin);
  return `https://${youtubeDomein(inloggen)}/embed/${encodeURIComponent(m.id)}?${q}`;
}

// Een plek is { decennium, plek }: het decennium is alleen een hulpmiddel om op de
// telefoon snel te bladeren. Plek 0 ligt voor de eerste kaart van dat decennium,
// plek n na de laatste. Wat telt, zijn de kaarten ervoor en erna op de hele tijdlijn.
export function buren(kaarten, dec, plek) {
  const rij = sorteer(kaarten);
  const eerder = rij.filter(k => decenniumVan(k.datum) < dec);
  const binnen = inDecennium(kaarten, dec);
  const later = rij.filter(k => decenniumVan(k.datum) > dec);
  return { voor: [...eerder, ...binnen.slice(0, plek)], na: [...binnen.slice(plek), ...later] };
}

// Uit welke jaren kan een team kiezen? Uit het gekozen decennium, maar niet voorbij
// de kaart ervoor of erna. Zo blijft de lijst kort, ook bij een lege tijdlijn.
export function jarenOpPlek(kaarten, dec, plek, nu = new Date().getFullYear()) {
  const { voor, na } = buren(kaarten, dec, plek);
  return {
    van: voor.length ? Math.max(dec, jaarVan(voor[voor.length - 1].datum)) : dec,
    tot: Math.min(na.length ? Math.min(dec + 9, jaarVan(na[0].datum)) : dec + 9, Math.max(nu, dec)), // geen jaren in de toekomst
  };
}

export function plekTekst(kaarten, dec, plek) {
  if (!kaarten.length) return decenniumNaam(dec);
  const { voor, na } = buren(kaarten, dec, plek);
  const a = voor[voor.length - 1], b = na[0];
  if (!a) return `voor ${leesbaar(b.datum)}`;
  if (!b) return `na ${leesbaar(a.datum)}`;
  return `tussen ${leesbaar(a.datum)} en ${leesbaar(b.datum)}`;
}

// antwoord = { decennium, plek, jaar, bonus, joker }
// Lege tijdlijn: het decennium moet kloppen. Daarna telt alleen de volgorde, net als
// bij Hitster. Punten: 1 voor de goede plek (2 met joker), 1 voor de bonusvraag (ook als
// de plek fout is; de joker telt daar niet mee). Het exacte jaar levert geen punt op maar
// een extra joker.
export function beoordeel(kaarten, item, antwoord) {
  const uit = { goed: false, jaarGoed: false, bonusGoed: false, joker: false, punten: 0, marker: null, tekst: 'geen antwoord' };
  if (!antwoord) return uit;
  uit.joker = !!antwoord.joker;
  if (item.bonus && antwoord.bonus === item.bonus.goed) uit.bonusGoed = true;
  const { decennium: dec, plek } = antwoord;
  if (Number.isInteger(dec) && Number.isInteger(plek) && plek >= 0 && plek <= inDecennium(kaarten, dec).length) {
    if (!kaarten.length) uit.goed = decenniumVan(item.datum) === dec;
    else {
      const { voor, na } = buren(kaarten, dec, plek);
      uit.goed = voor.every(k => vergelijk(k.datum, item.datum) <= 0) && na.every(k => vergelijk(k.datum, item.datum) >= 0);
    }
    uit.jaarGoed = uit.goed && antwoord.jaar === jaarVan(item.datum);
    const r = jarenOpPlek(kaarten, dec, plek);
    uit.marker = antwoord.jaar || (r.van + r.tot) / 2;
    uit.tekst = antwoord.jaar ? String(antwoord.jaar) : plekTekst(kaarten, dec, plek);
  }
  uit.punten = uit.goed * (uit.joker ? 2 : 1) + uit.bonusGoed;
  return uit;
}

export const MAX_JOKERS = 3;

// De opties van een bonusvraag in een vaste, maar gehusselde volgorde: dezelfde zaad
// (spelcode + item) geeft altijd dezelfde volgorde, ook na herladen. bonusVolgorde(4, 'X')
// geeft bijvoorbeeld [2, 0, 3, 1]: eerst optie 2 uit items.json, dan optie 0, enzovoort.
export function bonusVolgorde(aantal, zaad) {
  let h = 2166136261;
  for (const c of String(zaad)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const r = [...Array(aantal).keys()];
  for (let i = aantal - 1; i > 0; i--) {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    const j = h % (i + 1);
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

// Oude spellen bewaarden "joker: true"; nieuwe tellen jokers.
export const jokersVan = t => (Number.isInteger(t.jokers) ? t.jokers : t.joker ? 1 : 0);

function husselen(rij) {
  const r = [...rij];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

// Volgorde van de quiz. Items met "eerste": true openen de quiz (het eerste is de startkaart),
// items met "laatste": true sluiten hem af, allebei in de volgorde van items.json.
// Daartussen wisselen foto's en andere items elkaar af: zijn er meer andere items, dan komen
// die extra items vooraan, daarna om en om een foto en een item. Uit 400 husselingen wint
// de beste: niet twee keer vlak na elkaar dezelfde persoon, soort of decennium.
export function maakVolgorde(items, afwisselen = true) {
  const alle = items.filter(i => !i.reserve);
  const kop = alle.filter(i => i.eerste && !i.laatste).map(i => i.id);
  const slot = alle.filter(i => i.laatste).map(i => i.id);
  const mee = alle.filter(i => !i.laatste && !i.eerste);
  if (!mee.length) return [...kop, ...slot];
  if (!afwisselen) return [...kop, ...mee.map(i => i.id), ...slot];
  const fotos = mee.filter(i => i.soort === 'foto'), rest = mee.filter(i => i.soort !== 'foto');
  const paren = Math.min(fotos.length, rest.length);
  const patroon = [...Array(Math.max(0, rest.length - fotos.length)).fill('i'),
    ...Array.from({ length: paren }, () => ['f', 'i']).flat(),
    ...Array(Math.max(0, fotos.length - rest.length)).fill('f')];
  const begin = alle.filter(i => i.eerste && !i.laatste);
  let beste = null, laagste = Infinity;
  for (let p = 0; p < 400 && laagste > 0; p++) {
    const a = husselen(fotos), b = husselen(rest);
    const uit = [...begin, ...patroon.map(t => (t === 'f' ? a : b).shift())];
    let straf = 0;
    uit.forEach((x, i) => {
      const vorige = uit[i - 1], eerder = uit[i - 2];
      if (vorige && decenniumVan(vorige.datum) === decenniumVan(x.datum)) straf += 1;
      if (eerder && x.van && eerder.van === x.van) straf += 4;
      if (eerder && x.soort !== 'foto' && eerder.soort === x.soort) straf += 2;
    });
    if (straf < laagste) { laagste = straf; beste = uit; }
  }
  return [...beste.map(i => i.id), ...slot];
}

// Van het oudste item tot en met het huidige decennium. Zo verraadt de tijdlijn niet
// dat er geen recente items in de quiz zitten.
export function maakDecennia(items, nu = new Date().getFullYear()) {
  const alle = items.map(i => decenniumVan(i.datum));
  const uit = [];
  for (let d = Math.min(...alle); d <= Math.max(...alle, Math.floor(nu / 10) * 10); d += 10) uit.push(d);
  return uit;
}

// Loopt items.json na. bestanden = lijst met aanwezige bestandsnamen (of null).
export function controleer(data, bestanden = null) {
  const fouten = [], tips = [], gezien = new Set();
  if (!data || !Array.isArray(data.items) || !data.items.length) {
    return { fouten: ['Er staat geen lijst "items" in items.json.'], tips };
  }
  data.items.forEach((it, i) => {
    const wie = `Item ${i + 1}${it.id ? ` (${it.id})` : ''}`;
    if (!it.id) fouten.push(`${wie}: "id" ontbreekt.`);
    else if (gezien.has(it.id)) fouten.push(`${wie}: dit id komt twee keer voor.`);
    gezien.add(it.id);
    if (!SOORTEN.includes(it.soort)) fouten.push(`${wie}: "soort" moet ${SOORTEN.join(', ')} zijn.`);
    if (!it.titel) fouten.push(`${wie}: "titel" ontbreekt.`);
    const d = /^(\d{4})(?:-(\d\d))?(?:-(\d\d))?$/.exec(typeof it.datum === 'string' ? it.datum : '');
    if (!d || (d[2] && (+d[2] < 1 || +d[2] > 12)) || (d[3] && (+d[3] < 1 || +d[3] > 31))) {
      fouten.push(`${wie}: "datum" moet tussen aanhalingstekens staan, als "1987", "1987-06" of "1987-06-14".`);
    }
    if (it.bonus && !(Array.isArray(it.bonus.opties) && it.bonus.opties[it.bonus.goed] !== undefined)) {
      fouten.push(`${wie}: de bonusvraag mist "opties", of "goed" wijst geen optie aan (tellen begint bij 0).`);
    }
    for (const [veld, w] of [['youtube', it.youtube], ['youtubeNa', it.youtubeNa]]) {
      if (w && !leesYoutube(w)) fouten.push(`${wie}: "${veld}" is geen geldige YouTube-link of tijd.`);
      const y = leesYoutube(w);
      if (y && y.eind <= y.start) fouten.push(`${wie}: bij "${veld}" ligt het eind voor het begin.`);
    }
    if (!it.media && !it.youtube && !(it.soort === 'nieuws' && it.tekst)) {
      tips.push(`${wie}: heeft geen foto, fragment of tekst.`);
    }
    for (const b of [it.media, it.mediaNa].filter(Boolean)) {
      if (bestanden && !bestanden.includes(b)) fouten.push(`${wie}: bestand "${b}" staat niet in de opslag.`);
      if (/\.(heic|heif|mov|avi|wmv|mkv)$/i.test(b)) tips.push(`${wie}: "${b}" speelt niet in elke browser af. Maak er jpg of mp4 van.`);
    }
    if (d && it.media && it.media.includes(d[1])) tips.push(`${wie}: het jaartal staat in de bestandsnaam "${it.media}".`);
    if (d && `${it.vraag || ''} ${it.tekst || ''}`.includes(d[1])) tips.push(`${wie}: het jaartal staat al in de vraag of tekst.`);
  });
  const inst = data.instellingen || {};
  if (inst.barrage) {
    if (typeof inst.barrage.antwoord !== 'number') fouten.push('Barrage: "antwoord" moet een getal zijn.');
    if (!inst.barrage.vraag) fouten.push('Barrage: "vraag" ontbreekt.');
    if (inst.barrage.youtube && !leesYoutube(inst.barrage.youtube)) fouten.push('Barrage: "youtube" is geen geldige YouTube-link.');
  }
  if (inst.afsluiter && !leesYoutube(inst.afsluiter)) fouten.push('Afsluiter: geen geldige YouTube-link.');
  return { fouten, tips };
}
