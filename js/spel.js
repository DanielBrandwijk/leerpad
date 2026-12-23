// Spelletjes voor kinderen: memory, vang het woord en toonballonnen.
import { ITEM } from './cursus/index.js';
import { TONEN } from './cursus/thais-schrift.js';
import { stand, noteer } from './opslag.js';
import { spraak, klank } from './oefenen.js';
import { zeg, neurie, ting, stil } from './geluid.js';
import { contour, klankHtml, thSpan } from './beeld.js';
import { $, esc, icoon, hussel } from './hulp.js';

const SPELLEN = {
  memory: ['Memory', '🧠', 'Zoek het plaatje bij het Thaise woord.'],
  vang: ['Vang het woord', '🎣', 'Luister en tik het goede plaatje.'],
  ballon: ['Toonballonnen', '🎈', 'Hoor je de melodie? Prik de juiste ballon.'],
};
let spel = null, klaarMee = () => {};
export const loopt = () => !!spel;
export const bijEinde = (f) => { klaarMee = f; };

function voorraad(n) {
  const k = stand().kaarten, alle = Object.values(ITEM).filter((x) => x.week && x.plaatje && !x.th.includes(' '));
  const uit = [], gezien = new Set();
  for (const x of [...hussel(alle.filter((x) => k[x.id])), ...hussel(alle.filter((x) => x.week <= 2)), ...hussel(alle)]) {
    if (uit.length === n) break;
    if (gezien.has(x.plaatje)) continue;
    gezien.add(x.plaatje); uit.push(x);
  }
  return uit;
}
export const keuzelijst = () => `<header class="kop"><h1>Spelletjes</h1></header><div class="spellen">${Object.entries(SPELLEN).map(([id, [n, p, u]]) => `<button data-doe="speel" data-spel="${id}"><span aria-hidden="true">${p}</span><strong>${n}</strong><small>${u}</small></button>`).join('')}</div>`;

function kader(html) {
  $('#scherm').innerHTML = `<div class="oef"><div class="balk"><button class="sluit" data-doe="spelstop" aria-label="Stoppen">${icoon('sluit')}</button><p class="wat">${SPELLEN[spel.id][0]}</p></div>${html}</div>`;
}
function begin(id) {
  if (!spel) history.pushState({ sessie: 1 }, '');
  spel = { id, goed: 0, beurt: 0, zetten: 0, open: [], vast: false };
  document.body.classList.add('oefent');
  if (id === 'memory') {
    spel.kaarten = hussel(voorraad(6).flatMap((x) => [{ x, soort: 'p' }, { x, soort: 'w' }]));
    kader(`<div class="memory">${spel.kaarten.map((_, i) => `<button data-doe="draaikaart" data-i="${i}" aria-label="Kaart ${i + 1}"></button>`).join('')}</div><p class="hint" id="stand" role="status">Draai twee kaarten om.</p>`);
  } else { spel.pool = voorraad(24); ronde(); }
}
const BEURTEN = 8;
function ronde() {
  spel.vast = false;
  if (spel.beurt >= BEURTEN) { einde(`${spel.goed} van de ${BEURTEN} goed!`); return; }
  if (spel.id === 'vang') {
    const vier = hussel(spel.pool).slice(0, 4);
    spel.doel = vier[Math.floor(Math.random() * 4)]; spel.vier = vier;
    kader(`<div class="midden"><button class="rond heel" data-doe="spelgeluid" aria-label="Luister nog eens">${icoon('geluid')}</button><p class="klank">${klankHtml(klank(spel.doel))}</p></div>
      <div class="onder"><div class="opties o-plaatje">${vier.map((x, i) => `<button data-doe="vangkeuze" data-i="${i}"><span class="groteplaat" role="img" aria-label="${esc(x.nl)}">${x.plaatje}</span></button>`).join('')}</div><p class="hint" id="stand" role="status">${spel.beurt + 1} van ${BEURTEN}</p></div>`);
  } else {
    const drie = hussel([0, 1, 2, 3, 4]).slice(0, 3);
    spel.doel = drie[Math.floor(Math.random() * 3)]; spel.vier = drie;
    kader(`<div class="midden"><button class="rond heel" data-doe="spelgeluid" aria-label="Luister nog eens">${icoon('geluid')}</button><p class="uitleg">Welke ballon zingt zo?</p>
      <div class="ballonnen">${drie.map((t, i) => `<button class="b${i}" data-doe="vangkeuze" data-i="${i}">${contour(t)}<small>${TONEN[t].naam}</small></button>`).join('')}</div><p class="hint" id="stand" role="status">${spel.beurt + 1} van ${BEURTEN}</p></div>`);
  }
  const deze = spel; setTimeout(() => { if (spel === deze) DOE.spelgeluid(); }, 350);
}
async function einde(tekst) {
  const id = spel.id;
  await noteer('spel', id, spel.goed);
  if (!spel) return;
  kader(`<div class="midden"><span class="plaat" aria-hidden="true">🏆</span><h1>${tekst}</h1><p class="uitleg"><span class="th" lang="th">เก่งมาก</span> (keng maak) betekent “heel knap”.</p></div>
    <div class="onder"><button class="tweede" data-doe="speel" data-spel="${id}">Nog een keer</button><button class="hoofd" data-doe="spelstop">Klaar</button></div>`);
}
export function stop(viaTerug) {
  if (!spel) return;
  spel = null; stil();
  document.body.classList.remove('oefent');
  if (!viaTerug && history.state?.sessie) history.back();
  klaarMee();
}

export const DOE = {
  speel: (b) => begin(b.dataset.spel),
  spelstop: () => stop(),
  spelgeluid: () => (spel.id === 'vang' ? zeg(spraak(spel.doel)) : neurie(spel.doel)),
  vangkeuze: (b) => {
    if (spel.vast) return;
    spel.vast = true;
    const juist = spel.vier.indexOf(spel.doel), goed = +b.dataset.i === juist;
    document.querySelectorAll('[data-doe=vangkeuze]').forEach((k, i) => k.classList.add(i === juist ? 'juist' : 'rest'));
    if (goed) { spel.goed++; ting(); } else b.classList.add('mis');
    $('#stand').textContent = goed ? 'Goed zo!' : `Bijna. ${spel.id === 'vang' ? `Dit was: ${spel.doel.nl}.` : `Dit was de toon “${TONEN[spel.doel].naam}”.`}`;
    spel.beurt++;
    const deze = spel; setTimeout(() => { if (spel === deze) ronde(); }, goed ? 1100 : 2400);
  },
  draaikaart: (b) => {
    const i = +b.dataset.i, k = spel.kaarten[i];
    if (spel.vast || k.weg || spel.open.includes(i)) return;
    spel.open.push(i);
    b.classList.add('open');
    b.innerHTML = k.soort === 'p' ? `<span class="groteplaat">${k.x.plaatje}</span>` : `${thSpan(k.x)}<span class="klank">${klankHtml(klank(k.x))}</span>`;
    b.setAttribute('aria-label', k.x.nl);
    if (k.soort === 'w') zeg(spraak(k.x));
    if (spel.open.length < 2) return;
    spel.zetten++; spel.vast = true;
    const [a, c] = spel.open, deze = spel, paar = spel.kaarten[a].x === spel.kaarten[c].x;
    if (paar) { spel.goed++; $('#stand').textContent = `Ja! ${k.x.nl}.`; ting(); }
    setTimeout(() => {
      if (spel !== deze) return;
      for (const j of [a, c]) {
        const el = document.querySelector(`.memory [data-i="${j}"]`);
        if (paar) { spel.kaarten[j].weg = true; el.classList.add('gevonden'); } else { el.classList.remove('open'); el.innerHTML = ''; el.setAttribute('aria-label', `Kaart ${j + 1}`); }
      }
      spel.open = []; spel.vast = false;
      if (spel.goed === 6) einde(`Alle paren in ${spel.zetten} beurten!`);
    }, paar ? 700 : 1500);
  },
};
