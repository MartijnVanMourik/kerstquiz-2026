// Uitvoeren met: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../js/regels.js';

const K = d => ({ id: d, datum: d, titel: d });
const antw = (decennium, plek, extra = {}) => ({ decennium, plek, ...extra });

test('datums vergelijken zo precies als kan', () => {
  assert.equal(R.vergelijk('1987', '1987-06'), 0);
  assert.equal(R.vergelijk('1987-05', '1987-06-14'), -1);
  assert.equal(R.vergelijk('1988', '1987-06'), 1);
});
test('lege tijdlijn: alleen het decennium telt', () => {
  assert.equal(R.beoordeel([], K('1985'), antw(1980, 0)).goed, true);
  assert.equal(R.beoordeel([], K('1990'), antw(1980, 0)).goed, false);
});
test('daarna telt alleen de volgorde, zoals bij Hitster', () => {
  const k = [K('1985'), K('2010')];
  assert.equal(R.beoordeel(k, K('1995'), antw(1990, 0)).goed, true);
  assert.equal(R.beoordeel(k, K('1995'), antw(2000, 0)).goed, true, 'leeg decennium ertussen is ook goed');
  assert.equal(R.beoordeel(k, K('1995'), antw(1980, 1)).goed, true, 'na 1985 binnen de jaren 80');
  assert.equal(R.beoordeel(k, K('1995'), antw(1980, 0)).goed, false, 'voor 1985');
  assert.equal(R.beoordeel(k, K('1995'), antw(2010, 1)).goed, false, 'na 2010');
  assert.equal(R.beoordeel(k, K('2020'), antw(2020, 0)).goed, true);
});
test('plek tussen kaarten binnen een decennium', () => {
  const k = [K('1983'), K('1987-06'), K('1995')];
  assert.equal(R.beoordeel(k, K('1985'), antw(1980, 1)).goed, true);
  assert.equal(R.beoordeel(k, K('1985'), antw(1980, 0)).goed, false);
  assert.equal(R.beoordeel(k, K('1985'), antw(1980, 2)).goed, false);
});
test('zelfde jaar: zonder maand zijn beide kanten goed, met maand niet', () => {
  const k = [K('1987-06')];
  assert.equal(R.beoordeel(k, K('1987'), antw(1980, 0)).goed, true);
  assert.equal(R.beoordeel(k, K('1987'), antw(1980, 1)).goed, true);
  assert.equal(R.beoordeel(k, K('1987-08'), antw(1980, 0)).goed, false);
  assert.equal(R.beoordeel(k, K('1987-08'), antw(1980, 1)).goed, true);
});
test('punten, bonus, joker en exacte jaar', () => {
  const it = { ...K('1985'), bonus: { goed: 2 } };
  assert.equal(R.beoordeel([], it, antw(1980, 0)).punten, 1);
  const jaar = R.beoordeel([], it, antw(1980, 0, { jaar: 1985 }));
  assert.equal(jaar.punten, 1); assert.equal(jaar.jaarGoed, true);
  assert.equal(R.beoordeel([], it, antw(1980, 0, { jaar: 1985, bonus: 2, joker: true })).punten, 3); // joker alleen op de plek
  assert.equal(R.beoordeel([], it, antw(1990, 0, { bonus: 2, joker: true })).punten, 1); // plek fout: joker weg, bonus telt
  assert.equal(R.beoordeel([], it, antw(1990, 0, { bonus: 2 })).punten, 1);
  assert.equal(R.beoordeel([], it, antw(1990, 0, { jaar: 1985 })).jaarGoed, false);
  assert.equal(R.beoordeel([], it, null).punten, 0);
  assert.equal(R.beoordeel([], it, antw(1980, 5)).punten, 0);
});
test('jaarkeuze: binnen het decennium, niet voorbij de buren', () => {
  const k = [K('1985'), K('1993'), K('2010')];
  assert.deepEqual(R.jarenOpPlek(k, 1990, 0), { van: 1990, tot: 1993 });
  assert.deepEqual(R.jarenOpPlek(k, 1990, 1), { van: 1993, tot: 1999 });
  assert.deepEqual(R.jarenOpPlek(k, 1980, 1), { van: 1985, tot: 1989 });
  assert.deepEqual(R.jarenOpPlek(k, 2000, 0), { van: 2000, tot: 2009 });
  assert.deepEqual(R.jarenOpPlek([], 1990, 0), { van: 1990, tot: 1999 });
});
test('volgorde: 26 foto\'s en 24 andere wisselen af, reserve blijft weg', () => {
  const items = [];
  for (let i = 0; i < 26; i++) items.push({ id: 'f' + i, soort: 'foto', van: 'p' + (i % 13), datum: String(1970 + i * 2) });
  for (let i = 0; i < 24; i++) items.push({ id: 'x' + i, soort: ['muziek', 'film', 'nieuws'][i % 3], datum: String(1960 + i * 2) });
  items.push({ id: 'r', soort: 'foto', datum: '2000', reserve: true });
  const v = R.maakVolgorde(items);
  assert.equal(new Set(v).size, 50);
  assert.ok(!v.includes('r'));
  for (let i = 2; i < 50; i++) assert.ok(!(v[i][0] === v[i - 1][0] && v[i][0] === v[i - 2][0]), 'drie op rij');
});
test('controle vindt fouten', () => {
  const r = R.controleer({ items: [{ id: 'a', soort: 'foto', datum: 1987, titel: 'x', media: 'a.jpg' }, { id: 'a', soort: 'x', datum: '1987-13', titel: '' }] }, []);
  assert.equal(r.fouten.length, 6);
});
test('maximaal 3 jokers', () => assert.equal(R.MAX_JOKERS, 3));
test('decennia lopen door tot het huidige decennium', () => {
  assert.deepEqual(R.maakDecennia([K('1955'), K('1987')], 2026), [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020]);
  assert.deepEqual(R.maakDecennia([K('1963')], 2031), [1960, 1970, 1980, 1990, 2000, 2010, 2020, 2030]);
});
test('geen jaartallen in de toekomst', () => {
  assert.deepEqual(R.jarenOpPlek([], 2020, 0, 2026), { van: 2020, tot: 2026 });
});
test('YouTube-links met tijdstip', () => {
  const y = R.leesYoutube;
  assert.deepEqual(y('https://youtu.be/dQw4w9WgXcQ?t=65'), { type: 'youtube', id: 'dQw4w9WgXcQ', start: 65, eind: 85, beeld: undefined });
  assert.equal(y('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=1m5s').start, 65);
  assert.equal(y({ link: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', start: '1:05', duur: 25 }).eind, 90);
  assert.equal(y({ id: 'dQw4w9WgXcQ', start: 30, eind: 50 }).eind, 50);
  assert.equal(y('https://www.youtube.com/shorts/dQw4w9WgXcQ').id, 'dQw4w9WgXcQ');
  assert.equal(y('geen link'), null);
  assert.equal(y({ id: 'dQw4w9WgXcQ', start: 'abc' }), null);
  assert.ok(R.youtubeAdres(y('https://youtu.be/dQw4w9WgXcQ?t=65')).includes('start=65&end=85') || R.youtubeAdres(y('https://youtu.be/dQw4w9WgXcQ?t=65')).includes('end=85'));
  assert.equal(R.controleer({ items: [{ id: 'a', soort: 'muziek', datum: '1987', titel: 'x', youtube: 'kapot' }] }).fouten.length, 1);
});
test('weergave: alleen een jaar staat midden in dat jaar', () => {
  const v = R.sorteer([K('2019-09-15'), K('2019'), K('2019-03'), K('2018-12')]).map(k => k.datum);
  assert.deepEqual(v, ['2018-12', '2019-03', '2019', '2019-09-15']);
  assert.ok(R.tijdstip('2019-03') < R.tijdstip('2019') && R.tijdstip('2019') < R.tijdstip('2019-09-15'));
  assert.equal(R.tijdstip('1987'), 1987.5);
});

test('een item met "laatste" komt altijd achteraan', () => {
  const items = [
    { id: 'slot', soort: 'muziek', datum: '2003-06', laatste: true },
    ...Array.from({ length: 8 }, (_, i) => ({ id: 'f' + i, soort: i % 2 ? 'foto' : 'film', datum: `${1960 + i * 8}` })),
  ];
  for (let k = 0; k < 20; k++) {
    const v = R.maakVolgorde(items);
    assert.equal(v.length, 9);
    assert.equal(v.at(-1), 'slot');
  }
  assert.equal(R.maakVolgorde(items, false).at(-1), 'slot');
});

test('eerste item vooraan, daarna extra items en dan om en om', () => {
  const items = [
    { id: 'start', soort: 'film', datum: '1989', eerste: true },
    { id: 'slot', soort: 'film', datum: '2003', laatste: true },
    ...Array.from({ length: 4 }, (_, i) => ({ id: 'f' + i, soort: 'foto', datum: `${1960 + i * 15}`, van: 'p' + i })),
    ...Array.from({ length: 5 }, (_, i) => ({ id: 'm' + i, soort: i % 2 ? 'muziek' : 'film', datum: `${1955 + i * 14}` })),
  ];
  for (let k = 0; k < 10; k++) {
    const v = R.maakVolgorde(items), soort = id => items.find(i => i.id === id).soort === 'foto' ? 'f' : 'i';
    assert.equal(v[0], 'start'); assert.equal(v.at(-1), 'slot');
    assert.equal(v.slice(1, -1).map(soort).join(''), 'ififififi');
  }
});

test('bonusopties worden gehusseld, vast per zaad', () => {
  const a = R.bonusVolgorde(4, 'ABC123lady'), b = R.bonusVolgorde(4, 'ABC123lady');
  assert.deepEqual(a, b); assert.deepEqual([...a].sort(), [0, 1, 2, 3]);
  // over veel items staat het goede antwoord (0) niet steeds bovenaan
  const plekken = new Set(Array.from({ length: 40 }, (_, i) => R.bonusVolgorde(4, 'X' + i).indexOf(0)));
  assert.equal(plekken.size, 4);
});
