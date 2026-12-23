// Profielen en voortgang. Voortgang is een lijst gebeurtenissen waar alleen iets bij komt;
// daardoor kunnen telefoons los van elkaar offline doorwerken en later samenvoegen.
import { lees, bewaar, datum, dagen, verschil } from './hulp.js';
import { volgende, wacht } from './fsrs.js';

/* ---------- profielen en gezin ---------- */
export let profielen = lees('profielen', []);
export let gezin = lees('gezin', { vertrek: '', route: [], doel: 1200 });
let actief = lees('actief');
const INST = { klank: 'aan', tempo: 0.85 };

export const leden = () => profielen.filter((p) => !p.weg).sort((a, b) => a.volgorde - b.volgorde || a.naam.localeCompare(b.naam));
export const profiel = () => leden().find((p) => p.id === actief) || null;
export const inst = () => ({ ...INST, ...profiel()?.inst });
export function kies(id) { actief = id; bewaar('actief', id); }
export function zetProfielen(lijst) { profielen = lijst; bewaar('profielen', lijst); }
export function zetGezin(g) { gezin = { ...gezin, ...g }; bewaar('gezin', gezin); }
export function bewaarProfiel(p) {
  const oud = profielen.find((x) => x.id === p.id);
  const nieuw = { volgorde: leden().length, inst: {}, vorm: '', soort: 'volw', plaatje: '🐘', weg: false, ...oud, ...p, id: p.id || crypto.randomUUID(), vuil: true };
  zetProfielen([...profielen.filter((x) => x.id !== nieuw.id), nieuw]);
  document.dispatchEvent(new Event('gewijzigd'));
  return nieuw;
}

/* ---------- gebeurtenissen ---------- */
let db;
let alles = [];
const ids = new Set();
let versie = 0;
export const aantal = () => alles.length;

const wacht2 = (r) => new Promise((ok, fout) => { r.onsuccess = () => ok(r.result); r.onerror = () => fout(r.error); });
export async function open() {
  try {
    const r = indexedDB.open('leerpad', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('gebeurtenis', { keyPath: 'id' });
    db = await wacht2(r);
    alles = await wacht2(db.transaction('gebeurtenis').objectStore('gebeurtenis').getAll());
    alles.sort((a, b) => a.op - b.op);
    alles.forEach((g) => ids.add(g.id));
  } catch (e) { console.error('Opslag openen mislukt', e); }
}
// alleenNieuw: bekende gebeurtenissen overslaan (bij het ophalen)
export function schrijf(lijst, alleenNieuw = false) {
  const vers = lijst.filter((g) => !ids.has(g.id));
  if (alleenNieuw) lijst = vers;
  for (const g of vers) { ids.add(g.id); alles.push(g); }
  if (vers.length) { alles.sort((a, b) => a.op - b.op); versie++; }
  if (!db || !lijst.length) return Promise.resolve(!!db);
  return new Promise((ok) => {
    const t = db.transaction('gebeurtenis', 'readwrite');
    lijst.forEach((g) => t.objectStore('gebeurtenis').put(g));
    t.oncomplete = () => ok(true);
    t.onerror = t.onabort = () => ok(false);
  });
}
// soort: antwoord (k = woord, w = cijfer), les (k = les, w = score), herhaal, samen, spel
export async function noteer(soort, k = '', w = 0, p = actief) {
  const g = { id: crypto.randomUUID(), p, op: Date.now(), s: soort, k, w, n: 1 };
  if (!(await schrijf([g]))) document.dispatchEvent(new Event('opslagvol'));
  document.dispatchEvent(new Event('gewijzigd'));
}
export const ongezonden = () => alles.filter((g) => g.n);
export function wisAlles() {
  alles = []; ids.clear(); versie++;
  if (db) db.transaction('gebeurtenis', 'readwrite').objectStore('gebeurtenis').clear();
}

/* ---------- afgeleide stand ---------- */
const geheugen = {};
export function stand(p = actief) {
  if (geheugen[p]?.versie === versie) return geheugen[p];
  const s = { versie, kaarten: {}, klaar: {}, dag: {}, sterren: 0 };
  for (const g of alles) {
    if (g.p !== p) continue;
    const d = datum(new Date(g.op));
    const dag = (s.dag[d] ||= { vragen: 0, goed: 0, nieuw: 0, les: 0, herhaal: 0, samen: 0, spel: 0, sterren: 0 });
    if (g.s === 'antwoord') {
      const k = s.kaarten[g.k];
      dag.vragen++; if (g.w > 1) dag.goed++; if (!k) dag.nieuw++;
      const v = volgende(k, g.w, k ? verschil(k.op, d) : 0);
      s.kaarten[g.k] = { ...v, op: d, tot: dagen(d, g.w === 1 ? 1 : wacht(v.s)) };
      continue;
    }
    if (!(g.s in dag)) continue;
    dag[g.s]++;
    let ster = 0;
    if (g.s === 'les') { ster = s.klaar[g.k] ? 1 : 3; s.klaar[g.k] = (s.klaar[g.k] || 0) + 1; }
    else if (g.s === 'samen') ster = dag.samen === 1 ? 3 : 0;
    else ster = dag[g.s] === 1 ? 1 : 0;
    s.sterren += ster; dag.sterren += ster;
  }
  return (geheugen[p] = s);
}
const telt = (d) => d && (d.les || d.herhaal || d.samen);
export const gedaan = (p, d = datum()) => !!telt(stand(p).dag[d]);
// Twee rustdagen achter elkaar mogen: vijf dagen per week is het doel.
export function reeks(p = actief) {
  const s = stand(p); let n = 0, gat = 0, d = datum();
  if (!telt(s.dag[d])) d = dagen(d, -1);
  while (gat <= 2) { if (telt(s.dag[d])) { n++; gat = 0; } else gat++; d = dagen(d, -1); }
  return n;
}
export const teHerhalen = (p = actief, bekend = () => true) => {
  const k = stand(p).kaarten, nu = datum();
  return Object.keys(k).filter((id) => k[id].tot <= nu && bekend(id)).sort((a, b) => k[a].tot.localeCompare(k[b].tot) || k[a].s - k[b].s);
};
export const gezinsSterren = () => leden().reduce((n, p) => n + stand(p.id).sterren, 0);
export const stickers = (p = actief) => { const s = stand(p); return Object.keys(s.klaar).length + Object.values(s.dag).filter((d) => d.samen).length; };
