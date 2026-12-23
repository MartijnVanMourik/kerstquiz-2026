// Zachte speeldoosmuziek bij de foto's, helemaal in de browser gemaakt (geen bestanden).
// Alle liedjes zijn oude kerstliedjes uit het publieke domein. Noten als "naam+octaaf:tellen",
// "-" is een rust. De speeldoos klinkt een octaaf hoger dan genoteerd.
// maat: [eenheden per tel, tellen per maat, eenheden opmaat] voor de beat.
// Met beat (instelling fotomuziekBeat) speelt alles iets sneller (SNELLER) met een zachte beat eronder.
const SNELLER = 1.2;

const LIEDJES = [
  { naam: 'Jingle Bells', maat: [1, 4, 0], akkoorden: 'C:16 F:4 C:4 D7:4 G7:4 C:16 F:4 C:4 G7:4 C:4', bpm: 140, noten: `
    E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4
    F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2
    E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4
    F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 G4:1 G4:1 F4:1 D4:1 C4:4` },
  { naam: 'We Wish You a Merry Christmas', maat: [1, 3, 1], akkoorden: '-:1 G:3 C:3 A7:3 D:3 B7:3 Em:3 C:1 D7:2 G:3 G:3 C:3 A7:3 D:3 B7:3 Em:3 C:1 D7:2 G:3', bpm: 112, noten: `
    D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1
    B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2
    D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1
    B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:3` },
  { naam: 'Stille Nacht', maat: [3, 2, 0], akkoorden: 'C:24 G7:12 C:12 F:12 C:12 G7:12 C:12 C:6 G7:6 C:12', bpm: 250, noten: `
    G4:3 A4:1 G4:2 E4:6 G4:3 A4:1 G4:2 E4:6 D5:4 D5:2 B4:6 C5:4 C5:2 G4:6
    A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6
    D5:4 D5:2 F5:3 D5:1 B4:2 C5:6 E5:6 C5:3 G4:1 E4:2 G4:3 F4:1 D4:2 C4:12` },
  { naam: 'Deck the Halls', maat: [1, 4, 0], akkoorden: 'C:8 G7:2 C:3 G7:1 C:2 C:8 G7:2 C:3 G7:1 C:2 G7:4 C:3 G7:1 D:1 G:2 D7:1 G:1 D7:1 G:2 C:8 F:2 C:3 G7:1 C:2', bpm: 132, noten: `
    G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4:1 B3:1 C4:2
    G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4:1 B3:1 C4:2
    D4:1.5 E4:.5 F4:1 D4:1 E4:1.5 F4:.5 G4:1 D4:1 E4:.5 F#4:.5 G4:1 A4:.5 B4:.5 C5:1 B4:1 A4:1 G4:2
    G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 A4:.5 A4:.5 A4:.5 A4:.5 G4:1.5 F4:.5 E4:1 D4:1 C4:2` },
  { naam: 'Joy to the World', maat: [2, 4, 0], akkoorden: 'C:10 G7:2 C:4 F:4 G:4 C:27 G7:8 C:2 F:3 C:3 G7:1 C:2 G7:2 C:4', bpm: 120, noten: `
    C5:2 B4:1.5 A4:.5 G4:3 F4:1 E4:2 D4:2 C4:3 G4:1 A4:3 A4:1 B4:3 B4:1 C5:3
    C5:1 C5:1 B4:1 A4:1 G4:1 G4:1.5 F4:.5 E4:1 C5:1 C5:1 B4:1 A4:1 G4:1 G4:1.5 F4:.5 E4:1
    E4:1 E4:1 E4:1 E4:1 E4:.5 F4:.5 G4:3 F4:.5 E4:.5 D4:1 D4:1 D4:1 D4:.5 E4:.5 F4:3
    E4:.5 D4:.5 C4:1 C5:2 A4:1 G4:1.5 F4:.5 E4:1 F4:1 E4:2 D4:2 C4:4` },
];
export const AANTAL_LIEDJES = LIEDJES.length;

const STAP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function lees(tekst) {
  return tekst.trim().split(/\s+/).map(t => {
    const [n, d] = t.split(':');
    if (n === '-') return { freq: 0, tel: +d };
    const m = /^([A-G])(#?)(\d)$/.exec(n);
    const midi = 12 * (+m[3] + 1) + STAP[m[1]] + (m[2] ? 1 : 0) + 12; // + 12: speeldoos klinkt hoger
    return { freq: 440 * 2 ** ((midi - 69) / 12), tel: +d };
  });
}
// Akkoorden als "naam:tellen"; de synth speelt ze zacht onder de speeldoos.
const AKKOORD = { C: [0, 4, 7], F: [5, 9, 0], G: [7, 11, 2], G7: [7, 11, 2, 5], D: [2, 6, 9], D7: [2, 6, 9, 0], A7: [9, 1, 4, 7], B7: [11, 3, 6, 9], Em: [4, 7, 11], Dm: [2, 5, 9] };
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
const binnen = (pc, laag) => laag + ((pc - laag) % 12 + 12) % 12; // toon in het octaaf vanaf 'laag'
function leesAkkoorden(tekst) {
  return tekst.trim().split(/\s+/).map(t => { const [n, d] = t.split(':'); return { tonen: n === '-' ? null : AKKOORD[n], tel: +d }; });
}

export const duurVanLiedje = (nr, beat = true) => { const l = LIEDJES[nr % LIEDJES.length]; return lees(l.noten).reduce((s, n) => s + n.tel, 0) * 60 / (l.bpm * (beat ? SNELLER : 1)); };

// Een korte galm uit ruis, zodat de speeldoos niet droog klinkt.
function galm(ctx) {
  const lengte = Math.round(ctx.sampleRate * 2.2), buf = ctx.createBuffer(2, lengte, ctx.sampleRate);
  for (let k = 0; k < 2; k++) { const d = buf.getChannelData(k); for (let i = 0; i < lengte; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / lengte) ** 3; }
  const c = ctx.createConvolver(); c.buffer = buf; return c;
}

// Ruisbuffer voor hi-hat en snare.
let ruisBuf = null;
function ruis(ctx) {
  if (ruisBuf && ruisBuf.sampleRate === ctx.sampleRate) return ruisBuf;
  ruisBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = ruisBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ruisBuf;
}
const kick = (ctx, uit, t, sterkte) => {
  const o = ctx.createOscillator(), e = ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(sterkte, t + 0.005); e.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
  o.connect(e); e.connect(uit); o.start(t); o.stop(t + 0.35);
};
const tik = (ctx, uit, t, sterkte, freq, type, lang) => {
  const b = ctx.createBufferSource(), f = ctx.createBiquadFilter(), e = ctx.createGain();
  b.buffer = ruis(ctx); f.type = type; f.frequency.value = freq; f.Q.value = type === 'bandpass' ? 0.8 : 0.7;
  e.gain.setValueAtTime(sterkte, t); e.gain.exponentialRampToValueAtTime(0.001, t + lang);
  b.connect(f); f.connect(e); e.connect(uit); b.start(t, Math.random() * 0.5); b.stop(t + lang + 0.02);
};

// Eén keer het liedje inplannen vanaf 'start'. Geeft het eindtijdstip terug.
function plan(ctx, l, start, tel, bus, beat) {
  const { uit, g, filter, synth, drums } = bus;
  let ta = start;
  // Zachte synth: twee licht ontstemde zaagtanden per toon achter een laagdoorlaatfilter,
  // traag in en uit, plus een ronde bas.
  for (const a of leesAkkoorden(l.akkoorden || '')) {
    const d = a.tel * tel;
    if (a.tonen) {
      const eind = ta + d, aan = Math.min(0.3, d / 3);
      const stem = (freq, type, sterkte, bestemming, cent = 0) => {
        const o = ctx.createOscillator(), e = ctx.createGain();
        o.type = type; o.frequency.value = freq; o.detune.value = cent;
        e.gain.setValueAtTime(0, ta); e.gain.linearRampToValueAtTime(sterkte, ta + aan);
        e.gain.setValueAtTime(sterkte, eind); e.gain.linearRampToValueAtTime(0, eind + 0.4);
        o.connect(e); e.connect(bestemming); o.start(ta); o.stop(eind + 0.45);
      };
      for (const pc of a.tonen) { const f = hz(binnen(pc, 53)); stem(f, 'sawtooth', 0.016, filter, -7); stem(f, 'sawtooth', 0.016, filter, 7); }
      stem(hz(binnen(a.tonen[0], 36)), 'triangle', 0.09, synth);
    }
    ta += d;
  }
  // Speeldoos.
  let t = start;
  for (const n of lees(l.noten)) {
    const d = n.tel * tel;
    if (n.freq) {
      const naklank = Math.min(2.2, d * 2 + 0.8), env = ctx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(0.17, t + 0.004);
      env.gain.exponentialRampToValueAtTime(0.0008, t + naklank);
      env.connect(uit); env.connect(g);
      for (const [mul, sterkte, sterft] of [[1, 1, 1], [2, 0.2, 0.6], [5.4, 0.035, 0.1]]) {
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.type = 'sine'; o.frequency.value = n.freq * mul;
        og.gain.setValueAtTime(sterkte, t); og.gain.exponentialRampToValueAtTime(0.0005, t + naklank * sterft);
        o.connect(og); og.connect(env); o.start(t); o.stop(t + naklank + 0.05);
      }
    }
    t += d;
  }
  // Zachte beat: kick op de eerste tel (en de derde in 4/4), snare op de tweede (en vierde),
  // hi-hats op elke halve tel. In 3/4 een lichte snare op tel 2 en 3.
  const [per, slagen, op] = l.maat || [1, 4, 0];
  const slag = per * tel, eind = t;
  for (let ts = start + op * tel, k = 0; beat && ts < eind - 0.05; ts += slag, k++) {
    const n = k % slagen;
    if (n === 0 || (slagen === 4 && n === 2)) kick(ctx, drums, ts, 0.9);
    if (slagen === 4 ? n % 2 === 1 : slagen === 2 ? n === 1 : n > 0) tik(ctx, drums, ts, slagen === 3 ? 0.12 : 0.2, 1800, 'bandpass', 0.14);
    tik(ctx, drums, ts, 0.05, 7500, 'highpass', 0.04);
    if (per === 3) { tik(ctx, drums, ts + tel, 0.03, 7500, 'highpass', 0.03); tik(ctx, drums, ts + 2 * tel, 0.04, 7500, 'highpass', 0.03); }
    else tik(ctx, drums, ts + slag / 2, 0.035, 7500, 'highpass', 0.03);
  }
  return t;
}

// Speelt liedje nr, met maxDuur herhaald tot de tijd vol is (stoppen gebeurt van buitenaf
// met uitfaden). Geeft { stop(uitfaden) } terug.
export function speelLiedje(ctx, nr, { maxDuur = 0, volume = 0.6, beat = true } = {}) {
  const l = LIEDJES[nr % LIEDJES.length], tel = 60 / (l.bpm * (beat ? SNELLER : 1));
  const uit = ctx.createGain(); uit.gain.value = volume; uit.connect(ctx.destination);
  const nat = ctx.createGain(); nat.gain.value = 0.35; const g = galm(ctx); g.connect(nat); nat.connect(uit);
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900; filter.Q.value = 0.5;
  const synth = ctx.createGain(); filter.connect(synth); synth.connect(uit); synth.connect(g);
  const drums = ctx.createGain(); drums.gain.value = 0.32; drums.connect(uit);
  const bus = { uit, g, filter, synth, drums };
  let t = ctx.currentTime + 0.15;
  const tot = t + Math.max(0, maxDuur);
  do t = plan(ctx, l, t, tel, bus, beat); while (t < tot);
  let gestopt = false;
  const stop = (uitfaden = 1.5) => {
    if (gestopt) return; gestopt = true;
    const nu = ctx.currentTime;
    uit.gain.cancelScheduledValues(nu); uit.gain.setValueAtTime(uit.gain.value, nu); uit.gain.linearRampToValueAtTime(0, nu + uitfaden);
    setTimeout(() => uit.disconnect(), (uitfaden + 0.2) * 1000);
  };
  setTimeout(() => stop(0.5), (t - ctx.currentTime + 2.4) * 1000); // na de laatste naklank opruimen
  return { stop, naam: l.naam };
}
