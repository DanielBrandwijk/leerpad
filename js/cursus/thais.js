// Bouwt de cursus Thais op uit de lesstof.
import { WEKEN, ROLLEN } from './thais-weken.js';
import { SCHRIFT, LETTER, KLINKER, regels } from './thais-schrift.js';

export const items = {};
const woord = (th, rom, nl, plaatje, tip, week) => {
  const id = 'w:' + th.replace(/ /g, '');
  return (items[id] ||= { id, t: 'w', th, rom, nl, plaatje, tip, week });
};
const blokken = (t, teken) => t.trim().split(new RegExp(`^${teken} ?`, 'm')).slice(1);
const kop = (r) => r.split('|').map((x) => x.trim());

export const rollen = Object.fromEntries(blokken(ROLLEN, '@').map((b) => {
  const [h, ...r] = b.trim().split('\n'), [week, titel, plaatje, situatie] = kop(h), beurten = [];
  for (const x of r) {
    const [s, ...v] = x.split('|');
    if (s === 'N') beurten.push({ th: v[0], rom: v[1], nl: v[2], opties: [] });
    else beurten.at(-1).opties.push({ id: 'w:' + v[0], past: s === '+', uitleg: v[1] || '' });
  }
  return [week, { titel, plaatje, situatie, beurten }];
}));

const weken = blokken(WEKEN, '##').map((b, i) => {
  const [h, ...rest] = b.split('\n'), nr = i + 1, [titel, plaatje] = kop(h);
  const lessen = blokken(rest.join('\n'), '#').map((l, j) => {
    const [k, ...r] = l.trim().split('\n'), [lt, uitleg] = kop(k);
    return { id: `thais:${nr}.${j + 1}`, week: nr, soort: 'nieuw', titel: lt, uitleg, items: r.map((x) => { const [a, b2, c, d, e] = x.split('|'); return woord(a, b2, c, d, e, nr); }) };
  });
  const rol = rollen[nr];
  lessen.push(rol
    ? { id: `thais:${nr}.4`, week: nr, soort: 'rol', titel: rol.titel, uitleg: rol.situatie, plaatje: rol.plaatje, rol }
    : { id: `thais:${nr}.4`, week: nr, soort: 'herhaal', titel: 'Alles door elkaar', uitleg: 'Woorden van deze en de vorige weken, gehusseld.', plaatje: '🎲', bron: [nr, nr - 1, nr - 2] });
  return { nr, titel, plaatje, lessen };
});

// De laatste weken: rollenspellen door elkaar en herhalen in de volgorde van een reis.
const slot = [
  ['Toneel spelen', '🎭', [['r', 6], ['r', 9], ['r', 14], ['r', 22]]],
  ['Aankomen in de stad', '🛬', [['h', 'Groeten en getallen', '👋', 1, 2, 3, 4], ['h', 'Eten en bestellen', '🍜', 5, 6, 7], ['h', 'Taxi en markt', '🛺', 8, 9, 10], ['r', 10]]],
  ['Reizen en slapen', '🚆', [['h', 'Trein en vliegtuig', '🎫', 11, 15], ['h', 'In het hotel', '🏨', 12, 13], ['h', 'De weg vinden', '🧭', 14, 10], ['r', 11]]],
  ['De natuur in', '🌳', [['h', 'Dieren', '🐘', 18], ['h', 'Natuur en weer', '⛰️', 19], ['h', 'Hulp en gezondheid', '🩺', 3, 16, 17], ['r', 17]]],
  ['Eiland en strand', '🏝️', [['h', 'Boot en strand', '⛵', 20, 21], ['h', 'Praatje maken', '💬', 22, 23], ['h', 'De grote mix', '🎲', ...Array.from({ length: 23 }, (_, i) => i + 1)], ['r', 21]]],
];
for (const [titel, plaatje, lessen] of slot) {
  const nr = weken.length + 1;
  weken.push({ nr, titel, plaatje, lessen: lessen.map((l, j) => {
    const basis = { id: `thais:${nr}.${j + 1}`, week: nr };
    if (l[0] === 'r') { const rol = rollen[l[1]]; return { ...basis, soort: 'rol', titel: rol.titel, uitleg: rol.situatie, plaatje: rol.plaatje, rol }; }
    return { ...basis, soort: 'herhaal', titel: l[1], uitleg: 'Je woorden van eerder. Wat je lastig vond, komt het eerst.', plaatje: l[2], bron: l.slice(3) };
  }) });
}

const schrift = SCHRIFT.map(([titel, uitleg, tekens, w], i) => ({
  id: `schrift:${i + 1}`, nr: i + 1, soort: 'schrift', titel, uitleg,
  items: [...tekens.split(' ').filter(Boolean).map((c) => LETTER[c] || KLINKER[c]), ...regels(w).map(([th, rom, nl]) => woord(th, rom, nl))],
}));
for (const x of [...Object.values(LETTER), ...Object.values(KLINKER)]) items[x.id] = x;

export default { id: 'thais', naam: 'Thais', plaatje: '🇹🇭', weken, schrift, items };
