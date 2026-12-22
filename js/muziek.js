// Zachte speeldoosmuziek bij de foto's, helemaal in de browser gemaakt (geen bestanden).
// Alle liedjes zijn oude kerstliedjes uit het publieke domein. Noten als "naam+octaaf:tellen",
// "-" is een rust. De speeldoos klinkt een octaaf hoger dan genoteerd.

const LIEDJES = [
  { naam: 'Jingle Bells', akkoorden: 'C:16 F:4 C:4 D7:4 G7:4 C:16 F:4 C:4 G7:4 C:4', bpm: 140, noten: `
    E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4
    F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2
    E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4
    F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 G4:1 G4:1 F4:1 D4:1 C4:4` },
  { naam: 'We Wish You a Merry Christmas', akkoorden: '-:1 G:3 C:3 A7:3 D:3 B7:3 Em:3 C:1 D7:2 G:3 G:3 C:3 A7:3 D:3 B7:3 Em:3 C:1 D7:2 G:3', bpm: 112, noten: `
    D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1
    B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2
    D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1
    B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:3` },
  { naam: 'Stille Nacht', akkoorden: 'C:24 G7:12 C:12 F:12 C:12 G7:12 C:12 C:6 G7:6 C:12', bpm: 250, noten: `
    G4:3 A4:1 G4:2 E4:6 G4:3 A4:1 G4:2 E4:6 D5:4 D5:2 B4:6 C5:4 C5:2 G4:6
    A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6
    D5:4 D5:2 F5:3 D5:1 B4:2 C5:6 E5:6 C5:3 G4:1 E4:2 G4:3 F4:1 D4:2 C4:12` },
  { naam: 'Deck the Halls', akkoorden: 'C:8 G7:2 C:3 G7:1 C:2 C:8 G7:2 C:3 G7:1 C:2 G7:4 C:3 G7:1 D:1 G:2 D7:1 G:1 D7:1 G:2 C:8 F:2 C:3 G7:1 C:2', bpm: 132, noten: `
    G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4:1 B3:1 C4:2
    G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4:1 B3:1 C4:2
    D4:1.5 E4:.5 F4:1 D4:1 E4:1.5 F4:.5 G4:1 D4:1 E4:.5 F#4:.5 G4:1 A4:.5 B4:.5 C5:1 B4:1 A4:1 G4:2
    G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 A4:.5 A4:.5 A4:.5 A4:.5 G4:1.5 F4:.5 E4:1 D4:1 C4:2` },
  { naam: 'Joy to the World', akkoorden: 'C:10 G7:2 C:4 F:4 G:4 C:5 C:16 C:8 G7:8 C:2 F:3 C:3 G7:1 C:2 G7:2 C:4', bpm: 120, noten: `
    C5:2 B4:1.5 A4:.5 G4:3 F4:1 E4:2 D4:2 C4:3 G4:1 A4:3 A4:1 B4:3 B4:1 C5:4 -:1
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

export const duurVanLiedje = nr => { const l = LIEDJES[nr % LIEDJES.length]; return lees(l.noten).reduce((s, n) => s + n.tel, 0) * 60 / l.bpm; };

// Een korte galm uit ruis, zodat de speeldoos niet droog klinkt.
function galm(ctx) {
  const lengte = Math.round(ctx.sampleRate * 2.2), buf = ctx.createBuffer(2, lengte, ctx.sampleRate);
  for (let k = 0; k < 2; k++) { const d = buf.getChannelData(k); for (let i = 0; i < lengte; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / lengte) ** 3; }
  const c = ctx.createConvolver(); c.buffer = buf; return c;
}

// Speelt liedje nr. Met maxDuur gaat het tempo iets omhoog (hooguit 25%) als het anders
// niet in de tijd past. Geeft { stop(uitfaden) } terug.
export function speelLiedje(ctx, nr, { maxDuur = Infinity, volume = 0.6 } = {}) {
  const l = LIEDJES[nr % LIEDJES.length], noten = lees(l.noten);
  const natuur = duurVanLiedje(nr), factor = Math.min(1.25, Math.max(1, natuur / Math.max(1, maxDuur)));
  const tel = 60 / l.bpm / factor;
  const uit = ctx.createGain(); uit.gain.value = volume; uit.connect(ctx.destination);
  const nat = ctx.createGain(); nat.gain.value = 0.35; const g = galm(ctx); g.connect(nat); nat.connect(uit);
  const start = ctx.currentTime + 0.15;
  // Zachte synth: twee licht ontstemde zaagtanden per toon achter een laagdoorlaatfilter,
  // traag in en uit, plus een ronde bas. Zo klinkt het warmer en minder als alleen een speeldoos.
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900; filter.Q.value = 0.5;
  const synth = ctx.createGain(); synth.gain.value = 1; filter.connect(synth); synth.connect(uit); synth.connect(g);
  let ta = start;
  for (const a of leesAkkoorden(l.akkoorden || '')) {
    const d = a.tel * tel;
    if (a.tonen) {
      const eind = ta + d, aan = Math.min(0.35, d / 3);
      const stem = (freq, type, sterkte, bestemming, cent = 0) => {
        const o = ctx.createOscillator(), e = ctx.createGain();
        o.type = type; o.frequency.value = freq; o.detune.value = cent;
        e.gain.setValueAtTime(0, ta); e.gain.linearRampToValueAtTime(sterkte, ta + aan);
        e.gain.setValueAtTime(sterkte, eind); e.gain.linearRampToValueAtTime(0, eind + 0.5);
        o.connect(e); e.connect(bestemming); o.start(ta); o.stop(eind + 0.55);
      };
      for (const pc of a.tonen) { const f = hz(binnen(pc, 53)); stem(f, 'sawtooth', 0.016, filter, -7); stem(f, 'sawtooth', 0.016, filter, 7); }
      stem(hz(binnen(a.tonen[0], 36)), 'triangle', 0.09, synth);
    }
    ta += d;
  }
  let t = start;
  for (const n of noten) {
    const d = n.tel * tel;
    if (n.freq) {
      const naklank = Math.min(2.4, d * 2 + 0.9), env = ctx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(0.17, t + 0.004);
      env.gain.exponentialRampToValueAtTime(0.0008, t + naklank);
      env.connect(uit); env.connect(g);
      // Grondtoon, octaaf en een hoge, snel wegstervende 'tik' van de kam.
      for (const [mul, sterkte, sterft] of [[1, 1, 1], [2, 0.2, 0.6], [5.4, 0.035, 0.1]]) {
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.type = 'sine'; o.frequency.value = n.freq * mul;
        og.gain.setValueAtTime(sterkte, t); og.gain.exponentialRampToValueAtTime(0.0005, t + naklank * sterft);
        o.connect(og); og.connect(env); o.start(t); o.stop(t + naklank + 0.05);
      }
    }
    t += d;
  }
  let gestopt = false;
  const stop = (uitfaden = 1.5) => {
    if (gestopt) return; gestopt = true;
    const nu = ctx.currentTime;
    uit.gain.cancelScheduledValues(nu); uit.gain.setValueAtTime(uit.gain.value, nu); uit.gain.linearRampToValueAtTime(0, nu + uitfaden);
    setTimeout(() => uit.disconnect(), (uitfaden + 0.2) * 1000);
  };
  setTimeout(() => stop(0.5), (t - ctx.currentTime + 2.6) * 1000); // na de laatste naklank opruimen
  return { stop, naam: l.naam };
}
