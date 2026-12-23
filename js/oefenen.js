// Bouwt oefeningen op uit lesitems, afgestemd op het profiel (volwassene of kind).
import { TONEN } from './cursus/thais-schrift.js';
import { ITEM, LESSEN } from './cursus/index.js';
import { stand, profiel, teHerhalen } from './opslag.js';
import { heeftStem } from './geluid.js';
import { kanOpnemen } from './opnemen.js';
import { hussel } from './hulp.js';

const VUL = {
  m: { P: ['ครับ', 'khrap3'], Q: ['ครับ', 'khrap3'], I: ['ผม', 'phom4'] },
  v: { P: ['ค่ะ', 'kha2'], Q: ['คะ', 'kha3'], I: ['ฉัน', 'tsjan4'] },
};
// Tijdens een samen-les spreekt steeds iemand anders; dan bepaalt die speler de vorm.
let spreker = null;
export const zetSpreker = (p) => { spreker = p; };
const wie = () => spreker || profiel();
export const isKind = () => wie()?.soort === 'kind';
const vul = (t, i) => t.replace(/\{([PQI])\}/g, (_, k) => VUL[wie()?.vorm || 'm'][k][i]);

export const stukken = (x) => { const r = vul(x.rom, 1).split(' '); return vul(x.th, 0).split(' ').map((th, i) => ({ th, rom: r[i] })); };
export const thai = (x) => (x.t === 'w' ? vul(x.th, 0).replace(/ /g, '') : x.t === 'q' ? x.vraag : x.ch);
// Wat de stem moet zeggen: bij een medeklinker de volledige naam, zoals กอ ไก่.
export const spraak = (x) => (x.t === 'l' ? `${x.ch}อ ${x.th}` : x.t === 'q' ? '' : thai(x));
export const klank = (x) => {
  if (x.t === 'w') return vul(x.rom, 1);
  if (x.t === 'l') return `${x.klank}òò${x.klas === 'h' ? 4 : 0} ${x.rom}`;
  return x.klank || '';
};
const kort = (x) => (x.t === 'w' ? klank(x) : x.klank || 'stil');

const alle = Object.values(ITEM);
const hoofd = alle.filter((x) => x.week);
const lesVan = {};
for (const l of LESSEN) for (const x of l.items || []) lesVan[x.id] ||= l;

// Vier keuzes waarvan er precies één klopt; `sleutels` bepalen wanneer twee keuzes hetzelfde zouden zijn.
function keuzes(x, aantal, sleutels, mag = () => true) {
  const kaarten = stand(wie()?.id).kaarten;
  const uit = [x];
  const pool = [...hussel(lesVan[x.id]?.items || []), ...hussel(alle.filter((i) => kaarten[i.id])), ...hussel(hoofd), ...hussel(alle)];
  for (const y of pool) {
    if (uit.length === aantal) break;
    if (y.t !== x.t || !mag(y) || uit.some((u) => sleutels.some((f) => f(u) === f(y)))) continue;
    uit.push(y);
  }
  return hussel(uit);
}
const schrijfbaar = (x) => x.t !== 'w' || (!/[{ ]/.test(x.th) && x.th.length <= 4);

export function maakOefening(x, soort) {
  if (x.t === 'q') soort = 'betekenis';
  if (soort === 'bouw' && (x.t !== 'w' || stukken(x).length < 3)) soort = 'omgekeerd';
  if (soort === 'plaatje' && !x.plaatje) soort = 'betekenis';
  if (soort === 'hoor' && !heeftStem()) soort = 'betekenis';
  if (soort.startsWith('schrijf') && !schrijfbaar(x)) soort = 'omgekeerd';
  if (['l', 'k'].includes(x.t) && ['betekenis', 'plaatje', 'kaart', 'spreek'].includes(soort)) soort = 'lees';
  const woord = x.t === 'w', nl = (y) => y.nl, n = isKind() ? 3 : 4;
  switch (soort) {
    case 'plaatje': return { soort, x, vraag: 'Welk plaatje hoort erbij?', opties: keuzes(x, 4, [(y) => y.plaatje, nl, thai], (y) => y.plaatje), toon: 'plaatje' };
    case 'betekenis': return { soort, x, vraag: woord ? 'Wat betekent dit?' : 'Weet je het nog?', opties: x.opties ? hussel([x, ...x.opties.map((o) => ({ nl: o }))]) : keuzes(x, n, [nl, thai]), toon: 'nl' };
    case 'hoor': return { soort, x, vraag: 'Wat hoor je?', opties: keuzes(x, n, [kort, thai]), toon: 'thaiklank' };
    case 'omgekeerd': return { soort, x, vraag: woord ? 'Hoe zeg je dit?' : 'Welk teken heeft deze klank?', opties: keuzes(x, n, woord ? [nl, thai] : [kort]), toon: woord ? 'thaiklank' : 'thai' };
    case 'lees': return { soort, x, vraag: woord ? 'Hoe lees je dit?' : 'Welke klank is dit?', opties: keuzes(x, 4, [kort]), toon: 'klank' };
    case 'bouw': {
      const goed = stukken(x);
      const extra = hussel((lesVan[x.id]?.items || hoofd).flatMap(stukken)).filter((s, i, a) => !goed.some((g) => g.th === s.th) && a.findIndex((q) => q.th === s.th) === i).slice(0, isKind() ? 0 : 2);
      return { soort, x, vraag: 'Bouw de zin', goed, tegels: hussel([...goed, ...extra]), gelegd: [] };
    }
    case 'kaart': return { soort, x, vraag: 'Zeg het hardop in het Thais' };
    case 'spreek': return { soort, x, vraag: kanOpnemen() ? 'Zeg het na en luister terug' : 'Zeg het hardop na' };
    case 'schrijf': return { soort, x, vraag: 'Schrijf het over', voorbeeld: true };
    default: return { soort: 'schrijf', x, vraag: 'Schrijf uit je hoofd', voorbeeld: false };
  }
}

const lengte = (x) => (x.th || '').split(' ').length;
const zin = (x) => x.t === 'w' && lengte(x) >= 3;
// Een kind leert per les de vijf kortste stukken, in de volgorde van de les.
export function lesItems(les) {
  if (!isKind()) return les.items;
  const kort5 = new Set([...les.items].sort((a, b) => lengte(a) - lengte(b)).slice(0, 5));
  return les.items.filter((x) => kort5.has(x));
}

export const opwarmen = () => herhaalStappen(teHerhalen(undefined, (id) => ITEM[id]).slice(0, isKind() ? 4 : 8));

export function lesStappen(les) {
  if (les.soort === 'rol') return les.rol.beurten.map((_, i) => ({ soort: 'rol', rol: les.rol, i }));
  if (les.soort === 'herhaal') return herhaalStappen(uitBronnen(les.bron));
  if (les.soort === 'schrift') return schriftStappen(les);
  const items = lesItems(les), uit = [], kind = isKind();
  for (let i = 0; i < items.length; i += 3) {
    const groep = items.slice(i, i + 3);
    groep.forEach((x) => uit.push({ soort: 'kennis', x }));
    hussel(groep).forEach((x) => uit.push({ maak: kind && !zin(x) ? 'plaatje' : 'betekenis', x }));
  }
  hussel(items).forEach((x, i) => uit.push({ maak: zin(x) ? 'bouw' : ['hoor', kind ? 'plaatje' : 'omgekeerd'][i % 2], x }));
  hussel(items.filter((x) => x.t === 'w')).sort((a, b) => zin(b) - zin(a)).slice(0, 2).forEach((x) => uit.push({ maak: 'spreek', x }));
  const quiz = hussel(items).slice(0, kind ? 3 : 5);
  uit.push({ soort: 'tussen', titel: 'Mini-quiz', tekst: `${quiz.length} vragen. Laat zien wat je hebt onthouden.` });
  quiz.forEach((x, i) => uit.push({ maak: ['omgekeerd', 'hoor', 'betekenis'][i % 3], x, quiz: true }));
  return uit;
}

// Woorden uit eerdere weken, met wat je het minst goed kent voorop.
function uitBronnen(weken) {
  const kaarten = stand().kaarten, n = isKind() ? 8 : 14;
  const pool = hoofd.filter((x) => weken.includes(x.week));
  const bekend = hussel(pool.filter((x) => kaarten[x.id])).sort((a, b) => kaarten[a.id].s - kaarten[b.id].s);
  return [...bekend, ...hussel(pool.filter((x) => !kaarten[x.id]))].slice(0, n).map((x) => x.id);
}

function schriftStappen(les) {
  const uit = [];
  for (let i = 0; i < les.items.length; i += 3) {
    const groep = les.items.slice(i, i + 3);
    groep.forEach((x) => uit.push({ soort: 'kennis', x }));
    hussel(groep).forEach((x) => uit.push({ maak: 'lees', x }));
    hussel(groep).filter((x) => x.t !== 'w').forEach((x) => uit.push({ maak: 'schrijf', x }));
  }
  hussel(les.items).forEach((x) => uit.push({ maak: x.t === 'w' ? 'betekenis' : 'omgekeerd', x }));
  return uit;
}

// Hoe beter je iets kent, hoe lastiger de oefening.
const niveau = (s) => (s < 2 ? 0 : s < 7 ? 1 : s < 20 ? 2 : 3);
const PER_NIVEAU = {
  volw: [['betekenis'], ['hoor', 'omgekeerd'], ['bouw', 'kaart', 'hoor'], ['kaart', 'bouw']],
  kind: [['plaatje'], ['plaatje', 'hoor'], ['betekenis', 'hoor'], ['omgekeerd', 'bouw']],
  teken: [['lees'], ['omgekeerd'], ['schrijf'], ['schrijfuit', 'lees']],
};
// `telt`: de eerste poging bepaalt wanneer het woord terugkomt.
export function herhaalStappen(ids) {
  const k = stand(wie()?.id).kaarten;
  return ids.map((id) => {
    const x = ITEM[id], groep = x.t === 'l' || x.t === 'k' ? 'teken' : isKind() ? 'kind' : 'volw';
    return { maak: hussel(PER_NIVEAU[groep][niveau(k[id]?.s || 0)])[0], x, telt: true };
  });
}

// Samen: om de beurt een vraag op eigen niveau, met tussendoor iets voor iedereen.
const ALLEMAAL = [
  ['Allemaal tegelijk', 'Zeg het samen drie keer: eerst fluisterend, dan gewoon, dan zo vrolijk mogelijk.'],
  ['Doorgeven', 'Zeg het om de beurt, van jong naar oud. Wie de toon het mooist zingt, krijgt applaus.'],
  ['Uitbeelden', 'De jongste beeldt het uit zonder geluid. De anderen zeggen het Thaise woord.'],
  ['Toneelstukje', 'Twee van jullie komen elkaar in Thailand tegen. Speel een gesprekje waar dit in voorkomt.'],
];
export function samenStappen(spelers) {
  const kan = spelers.map((p) => new Set(Object.keys(stand(p.id).kaarten)));
  const bekend = hoofd.filter((x) => kan.some((s) => s.has(x.id)));
  const pool = bekend.length >= 8 ? bekend : hoofd.filter((x) => x.week === 1);
  const uit = [], rondes = Math.max(2, Math.round(12 / spelers.length)), gebruikt = new Set();
  for (let r = 0; r < rondes; r++) {
    spelers.forEach((p, i) => {
      const eigen = pool.filter((x) => kan[i].has(x.id));
      const bron = hussel(eigen.length >= 5 ? eigen : pool);
      const x = bron.find((y) => !gebruikt.has(y.id)) || bron[0];
      gebruikt.add(x.id);
      uit.push({ speler: p, x, maak: p.soort === 'kind' ? ['plaatje', 'hoor'][r % 2] : ['omgekeerd', 'hoor', 'bouw'][r % 3] });
    });
    const [titel, tekst] = ALLEMAAL[r % ALLEMAAL.length];
    uit.push({ soort: 'allemaal', titel, tekst, x: hussel(pool)[0] });
  }
  return uit;
}

export function schrijfStappen() {
  const k = stand().kaarten, letters = alle.filter((x) => x.t === 'l');
  const bekend = letters.filter((x) => k[x.id]);
  return hussel(bekend.length >= 4 ? bekend : letters.filter((x) => 'กจดตบปอ'.includes(x.ch))).slice(0, 8)
    .map((x) => ({ maak: (k[x.id]?.s || 0) > 7 ? 'schrijfuit' : 'schrijf', x }));
}

// Toontrainer: alleen de melodie, of echte woorden van één lettergreep.
const EEN = alle.filter((x) => x.t === 'w' && !/[{ ]/.test(x.th) && x.rom.match(/\d/g).length === 1);
export function toonStappen(metWoorden) {
  if (!metWoorden) return hussel([0, 1, 2, 3, 4, 0, 1, 2, 3, 4]).map((toon) => ({ soort: 'toon', toon }));
  return hussel(TONEN.flatMap((_, toon) => hussel(EEN.filter((x) => x.rom.endsWith(String(toon)))).slice(0, 2).map((x) => ({ soort: 'toon', toon, x }))));
}
