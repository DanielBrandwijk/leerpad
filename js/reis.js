// Reismodus: snel een zin zoeken, laten horen of groot laten zien. Werkt zonder internet.
import { CURSUSSEN, ITEM } from './cursus/index.js';
import { lees, bewaar, esc, icoon } from './hulp.js';
import { stand } from './opslag.js';
import { thai, klank, spraak } from './oefenen.js';
import { zeg } from './geluid.js';
import { klankHtml, geluidKnoppen, plaat, venster, geenStem } from './beeld.js';

const cursus = CURSUSSEN[0];
const alle = cursus.weken.flatMap((w) => w.lessen.filter((l) => l.soort === 'nieuw').flatMap((l) => l.items));
const NOOD = [
  ['w:ช่วยด้วย', 'Help!'], ['w:เรียกรถพยาบาลให้หน่อย{P}', 'Please call an ambulance.'], ['w:เรียกตำรวจให้หน่อย{P}', 'Please call the police.'],
  ['w:ต้องการหมอ{P}', 'I need a doctor.'], ['w:เจ็บตรงนี้', 'It hurts here.'], ['w:ลูกไม่สบาย', 'My child is ill.'], ['w:แพ้', 'I am allergic (to …).'],
  ['w:หาลูกไม่เจอ', 'I cannot find my child.'], ['w:หาพ่อแม่ไม่เจอ', 'I cannot find my parents.'], ['w:{I}หลงทาง', 'I am lost.'],
  ['w:หนังสือเดินทางหาย', 'My passport is missing.'], ['w:ไฟไหม้', 'Fire!'],
];
const NUMMERS = [['1155', 'Toeristenpolitie'], ['1669', 'Ambulance'], ['191', 'Politie'], ['199', 'Brandweer']];
const THEMAS = [['Beleefd', '🙏', 1, 2], ['Getallen en geld', '💰', 3, 4], ['Eten', '🍜', 5, 6, 7], ['Markt', '🛍️', 8, 9], ['Vervoer', '🛺', 10, 11], ['Hotel', '🏨', 12, 13], ['De weg', '🧭', 14], ['Tijd', '🕰️', 15], ['Gezondheid', '🩺', 16, 17], ['Natuur', '🌳', 18, 19], ['Zee', '🏝️', 20, 21], ['Praten', '💬', 22, 23]];

let term = '', thema = -1;
const sterren = () => lees('favoriet', []);
const plat = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function reis() {
  return `<header class="kop"><h1>Reismodus</h1></header>
  <label class="zoek" for="zoek">Wat wil je zeggen?<input id="zoek" type="search" autocomplete="off" placeholder="toilet, rekening, pittig" value="${esc(term)}"></label>
  <div class="chips" role="group" aria-label="Onderwerpen">${[['Nood', '🆘'], ...THEMAS].map(([n, p], i) => `<button data-doe="thema" data-i="${i - 1 === -1 ? 'nood' : i - 1}" aria-pressed="${thema === (i ? i - 1 : 'nood')}"><span aria-hidden="true">${p}</span> ${n}</button>`).join('')}</div>
  ${geenStem()}<div id="gevonden">${gevonden()}</div>`;
}
const rij = (x, extra = '') => `<li class="zinrij"><button data-doe="groot" data-id="${esc(x.id)}">${plaat(x, 'mini')}<span class="links"><strong>${esc(x.nl)}</strong>${extra}<span class="klank">${klankHtml(klank(x))}</span></span></button>
  <button class="rond mini" data-doe="zeg" data-id="${esc(x.id)}" aria-label="Laat horen: ${esc(x.nl)}">${icoon('geluid')}</button></li>`;
const lijst = (r) => `<ul class="woorden">${r.map((x) => rij(x)).join('')}</ul>`;
const noodLijst = () => `<div class="bellen">${NUMMERS.map(([n, t]) => `<a href="tel:${n}"><strong>${n}</strong><small>${t}</small></a>`).join('')}</div>
  <ul class="woorden">${NOOD.map(([id, en]) => rij(ITEM[id], `<small lang="en">${esc(en)}</small>`)).join('')}</ul>`;

export function gevonden() {
  const z = plat(term.trim());
  if (z) {
    const score = (x) => { const n = plat(x.nl); return n === z ? 0 : n.startsWith(z) ? 1 : new RegExp(`(^|[^a-z])${z.replace(/[^a-z0-9 ]/g, '.')}`).test(n) ? 2 : 3; };
    const r = alle.filter((x) => plat(x.nl).includes(z) || thai(x).includes(term.trim()) || plat(klank(x)).replace(/[\d-]/g, '').includes(z))
      .sort((a, b) => score(a) - score(b));
    return r.length ? lijst(r.slice(0, 40)) : '<p class="inleiding">Niets gevonden. Probeer één kort woord, zoals “water”.</p>';
  }
  if (thema === 'nood') return noodLijst();
  if (thema >= 0) return lijst(alle.filter((x) => THEMAS[thema].slice(2).includes(x.week)));
  const f = sterren().map((id) => ITEM[id]).filter(Boolean), k = stand().kaarten;
  const geleerd = alle.filter((x) => k[x.id] && !f.includes(x)).sort((a, b) => k[b.id].op.localeCompare(k[a.id].op));
  return `${f.length ? `<h2>Bewaard</h2>${lijst(f)}` : ''}${geleerd.length ? `<h2>Pas geleerd</h2>${lijst(geleerd.slice(0, 15))}` : ''}
    ${f.length || geleerd.length ? '' : `<p class="inleiding">Zoek op een Nederlands woord of kies een onderwerp. Alle ${alle.length} zinnen en woorden staan op je telefoon.</p>`}`;
}

export const DOE = {
  thema: (b) => { const i = b.dataset.i === 'nood' ? 'nood' : +b.dataset.i; thema = thema === i ? -1 : i; term = ''; document.querySelector('#scherm').innerHTML = reis(); },
  // Groot in beeld, om aan iemand te laten zien.
  groot: (b) => {
    const x = ITEM[b.dataset.id], en = NOOD.find((n) => n[0] === x.id)?.[1], aan = sterren().includes(x.id);
    venster(`<p class="th toonbord" lang="th">${esc(thai(x))}</p><p class="klank">${klankHtml(klank(x))}</p><p class="opgave">${esc(x.nl)}</p>${en ? `<p lang="en">${esc(en)}</p>` : ''}
      ${geluidKnoppen(x)}<button class="tekstknop" data-doe="ster" data-id="${esc(x.id)}">${aan ? 'Niet meer bewaren' : 'Bewaar bovenaan'}</button>`, 'vol');
    zeg(spraak(x));
  },
  ster: (b) => {
    const s = sterren(), id = b.dataset.id, aan = s.includes(id);
    bewaar('favoriet', aan ? s.filter((i) => i !== id) : [id, ...s]);
    b.textContent = aan ? 'Bewaar bovenaan' : 'Niet meer bewaren';
    document.querySelector('#gevonden').innerHTML = gevonden();
  },
};
export function zoek(t) { term = t; document.querySelector('#gevonden').innerHTML = gevonden(); }
