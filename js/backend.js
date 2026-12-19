// Eén interface, twee uitvoeringen:
//  - Supabase: voor het echte spel, met losse apparaten.
//  - Demo: alles in localStorage, met tv, teams en quizmaster als tabbladen in één browser.
import { SUPABASE_URL, SUPABASE_SLEUTEL } from '../config.js';

export const isDemo = !SUPABASE_URL || !SUPABASE_SLEUTEL;

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // zonder 0/O en 1/I
export function nieuweCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(6)), b => LETTERS[b % LETTERS.length]).join('');
}

const demoItems = async () => (await fetch('demo/items.json', { cache: 'no-store' })).json();
const demoUrl = naam => new URL('demo/' + naam, location.href).href;

function maakDemo() {
  const lees = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const zet = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const sleutel = (...d) => ['kq', ...d].join(':');
  const teams = (code, soort) => (lees(sleutel(code, 'spel')).state.teams)
    .map(t => t.id).filter(id => lees(sleutel(code, soort, id)) !== null);
  return {
    ingelogd: async () => true,
    async haal(code, versie) {
      const s = lees(sleutel(code, 'spel'));
      if (!s) return null;
      const item = s.state.item && s.state.item.id;
      return {
        versie: s.versie, state: s.versie !== versie ? s.state : null,
        bezet: teams(code, 'toegang'),
        binnen: item ? teams(code, 'a:' + item).filter(t => !(lees(sleutel(code, 'a:' + item, t)) || {}).concept) : [],
      };
    },
    async kies(code, team, token) {
      const k = sleutel(code, 'toegang', team);
      if (lees(k) === null) zet(k, token);
      return lees(k) === token;
    },
    async stuur(code, team, token, item, antwoord) {
      if (lees(sleutel(code, 'toegang', team)) !== token) return 'geen toegang';
      const s = lees(sleutel(code, 'spel'));
      if (s.state.fase !== 'open' || s.state.item.id !== item) return 'dicht';
      zet(sleutel(code, 'a:' + item, team), antwoord);
      return 'ok';
    },
    async bewaar(code, state, prive) {
      const s = lees(sleutel(code, 'spel'));
      zet(sleutel(code, 'spel'), { state, prive, versie: s ? s.versie + 1 : 1 });
    },
    haalAlles: async code => lees(sleutel(code, 'spel')),
    async antwoorden(code, item) {
      const uit = {};
      for (const t of teams(code, 'a:' + item)) uit[t] = lees(sleutel(code, 'a:' + item, t));
      return uit;
    },
    vrijgeven: async (code, team) => localStorage.removeItem(sleutel(code, 'toegang', team)),
    async verwijder(code) {
      Object.keys(localStorage).filter(k => k.startsWith(sleutel(code, ''))).forEach(k => localStorage.removeItem(k));
    },
    laadItems: demoItems,
    bestanden: async () => null,
    mediaUrl: async (bron, naam) => demoUrl(naam),
  };
}

function maakSupabase() {
  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_SLEUTEL);
  const rpc = async (naam, args) => {
    const { data, error } = await sb.rpc(naam, args);
    if (error) throw new Error(error.message);
    return data;
  };
  const opslag = () => sb.storage.from('quiz');
  return {
    async ingelogd() {
      const { data } = await sb.auth.getSession();
      return !!data.session && rpc('is_quizmaster', {});
    },
    async login(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw new Error('Inloggen lukt niet. Controleer je e-mailadres en wachtwoord.');
      if (!await rpc('is_quizmaster', {})) {
        throw new Error('Dit account is nog geen quizmaster. Voer supabase/quizmaster.sql uit met dit e-mailadres.');
      }
    },
    uitloggen: () => sb.auth.signOut(),
    haal: (code, versie) => rpc('spel_ophalen', { p_code: code, p_versie: versie }),
    kies: (code, team, token) => rpc('team_kiezen', { p_code: code, p_team: team, p_token: token }),
    stuur: (code, team, token, item, antwoord) =>
      rpc('antwoord_sturen', { p_code: code, p_team: team, p_token: token, p_item: item, p_antwoord: antwoord }),
    bewaar: (code, state, prive) => rpc('spel_opslaan', { p_code: code, p_state: state, p_prive: prive }),
    haalAlles: code => rpc('spel_quizmaster', { p_code: code }),
    antwoorden: (code, item) => rpc('antwoorden_ophalen', { p_code: code, p_item: item }),
    vrijgeven: (code, team) => rpc('team_vrijgeven', { p_code: code, p_team: team }),
    verwijder: code => rpc('spel_verwijderen', { p_code: code }),
    async laadItems(bron) {
      if (bron === 'demo') return demoItems();
      const { data, error } = await opslag().download('items.json', { cacheNonce: String(Date.now()) });
      if (error) throw new Error('items.json staat nog niet in de opslag. Upload het bestand hieronder.');
      try { return JSON.parse(await data.text()); } catch (e) {
        throw new Error('items.json is geen geldige JSON: ' + e.message);
      }
    },
    async bestanden(bron) {
      if (bron === 'demo') return null;
      const { data, error } = await opslag().list('', { limit: 1000 });
      if (error) throw new Error(error.message);
      return data.map(b => b.name);
    },
    async upload(bestand, naam) {
      const { error } = await opslag().upload(naam, bestand, { upsert: true, contentType: bestand.type || undefined, cacheControl: '60' });
      if (error) throw new Error(`${naam}: ${error.message}`);
    },
    async mediaUrl(bron, naam) {
      if (bron === 'demo') return demoUrl(naam);
      const { data, error } = await opslag().createSignedUrl(naam, 4 * 3600);
      if (error) throw new Error(`Bestand "${naam}" is niet te openen: ${error.message}`);
      return data.signedUrl;
    },
  };
}

export const backend = isDemo ? maakDemo() : maakSupabase();

// Vraagt steeds de stand op. Dat is bij slechte wifi en telefoons die in slaap
// vallen betrouwbaarder dan een vaste verbinding: de volgende ronde herstelt alles.
export function volg(code, bijNieuws, tussentijd = 900) {
  let versie = 0, state = null, gestopt = false, timer = null, bezig = false;
  async function ronde() {
    if (bezig || gestopt) return;
    bezig = true; clearTimeout(timer);
    try {
      const r = await backend.haal(code, versie);
      if (!r) bijNieuws({ bestaatNiet: true });
      else {
        const nieuw = !!r.state;
        if (nieuw) { state = r.state; versie = r.versie; }
        bijNieuws({ state, nieuw, bezet: r.bezet, binnen: r.binnen });
      }
    } catch (e) {
      console.warn(e); bijNieuws({ offline: true });
    }
    bezig = false;
    if (!gestopt) timer = setTimeout(ronde, tussentijd);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) ronde(); });
  ronde();
  return { nu: ronde, stop() { gestopt = true; clearTimeout(timer); } };
}

export const veilig = s => String(s == null ? '' : s)
  .replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
