// Een les of oefening van begin tot eind.
import { TONEN, LETTER } from './cursus/thais-schrift.js';
import { ITEM } from './cursus/index.js';
import * as opslag from './opslag.js';
import { inst, noteer } from './opslag.js';
import { zeg, stil, neurie, ting } from './geluid.js';
import * as opname from './opnemen.js';
import { maakVlak, FONT } from './schrijven.js';
import * as oef from './oefenen.js';
import { thai, spraak, klank, isKind } from './oefenen.js';
import { contour, klankHtml, klankBlok, geluidKnoppen, thSpan, plaat, kaart, woordLijst } from './beeld.js';
import { $, esc, icoon, hussel, meld, mv } from './hulp.js';
import { STICKERS } from './stickers.js';

const scherm = $('#scherm');
let sessie = null, stap, vlak, pogingen, naAfloop = () => {};
export const loopt = () => !!sessie;
export const bijEinde = (f) => { naAfloop = f; };

// opts: { les, intro, warm } | { herhaling } | { samen: [profielen] } | { titel }
export function start(stappen, opts = {}) {
  if (!stappen.length) return;
  if (!sessie) history.pushState({ sessie: 1 }, '');
  sessie = { stappen, i: 0, goed: 0, fout: 0, quizGoed: 0, quizTotaal: stappen.filter((s) => s.quiz).length, missers: new Set(), gehad: new Set(), terug: {}, ...opts };
  document.body.classList.add('oefent');
  toon();
}
export const magWeg = () => !sessie || !(sessie.les || sessie.samen) || sessie.klaar || sessie.intro || sessie.i === 0
  || confirm('Stoppen met deze les? Je begint hem de volgende keer opnieuw.');
export function stop(viaTerug) {
  if (!sessie) return;
  sessie = null; stil(); opname.vergeet(); oef.zetSpreker(null);
  document.body.classList.remove('oefent');
  if (!viaTerug && history.state?.sessie) history.back();
  naAfloop();
}

const sluitKnop = `<button class="sluit" data-doe="stop" aria-label="Stoppen">${icoon('sluit')}</button>`;
const vraagTekst = (x) => (x.t === 'w' ? esc(x.nl) : x.t === 'l' ? `${esc(x.klank || 'stil')} van ${esc(x.nl)}` : esc(x.klank));
const hoofdknop = (doe, tekst) => `<button class="hoofd" data-doe="${doe}">${tekst}</button>`;
function kader(midden, onder, balk = '') {
  scherm.innerHTML = `<div class="oef"><div class="balk">${sluitKnop}${balk}</div><div class="midden">${midden}</div><div class="onder">${onder}</div></div>`;
  window.scrollTo(0, 0);
}

const VORM = {
  kennis: (x) => [`<p class="wat">${{ w: x.th?.replace(/ ?\{.\}/g, '').includes(' ') ? 'Nieuwe zin' : 'Nieuw woord', l: 'Nieuwe letter', k: 'Nieuwe klinker', q: 'Nieuw' }[x.t]}</p>${kaart(x)}`, hoofdknop('verder', 'Verder')],
  tussen: () => [`<span class="plaat" aria-hidden="true">🎯</span><h1>${esc(stap.titel)}</h1><p class="uitleg">${esc(stap.tekst)}</p>`, hoofdknop('verder', 'Kom maar op')],
  allemaal: (x) => [`<p class="beurt"><span aria-hidden="true">👨‍👩‍👧‍👦</span> ${esc(stap.titel)}</p><p class="uitleg">${esc(stap.tekst)}</p>${kaart(x)}`, hoofdknop('verder', 'Gedaan')],
  toon: (x) => [`<p class="wat">Welke toon hoor je?</p>${x ? `<p class="th groot" lang="th">${esc(thai(x))}</p>` : ''}
    <button class="rond heel" data-doe="${x ? 'zeg' : 'neurie'}" data-toon="${stap.toon}" data-id="${esc(x?.id || '')}" aria-label="Luister opnieuw">${icoon('geluid')}</button>`,
  `<div class="opties toonkeuze">${TONEN.map((t, i) => `<button data-doe="kiesOptie" data-i="${i}">${contour(i)}<span>${t.naam}</span></button>`).join('')}</div>`],
  schrijf: (x) => [`<p class="wat">${stap.vraag}</p><p class="opgave">${vraagTekst(x)}</p>
    <canvas id="vlak" aria-label="Schrijfvlak"></canvas><p class="hint" id="hint" role="status">${stap.voorbeeld ? 'Begin bij het rondje.' : 'Teken het zo groot als je wilt.'}</p>`,
  `<div class="naast"><button class="tweede" data-doe="veeg">Wissen</button><button class="tweede" data-doe="${stap.voorbeeld ? 'verder' : 'spiek'}">${stap.voorbeeld ? 'Overslaan' : 'Voorbeeld'}</button></div>${hoofdknop('kijkna', 'Kijk na')}`],
  bouw: (x) => [`<p class="wat">${stap.vraag}</p>${plaat(x)}<p class="opgave">${esc(x.nl)}</p><div class="bouwlijn" id="gelegd" role="group" aria-label="Jouw zin"></div>`,
    `<div class="tegelbak" id="tegelbak"></div>${hoofdknop('kijkzin', 'Kijk na')}`],
  kaart: (x) => [`<p class="wat">${stap.vraag}</p>${plaat(x)}<p class="opgave">${esc(x.nl)}</p>`, hoofdknop('draai', 'Laat zien')],
  spreek: (x) => [`<p class="wat">${stap.vraag}</p>${plaat(x)}<p class="th groot" lang="th">${esc(thai(x))}</p><p class="klank">${klankHtml(klank(x))}</p><p>${esc(x.nl)}</p>${geluidKnoppen(x)}
    ${opname.kanOpnemen() ? `<button class="opneem" data-doe="neemop">${icoon('mic')}<span>Opnemen</span></button><button class="tekstknop" data-doe="vergelijk" id="vergelijk" hidden>Voorbeeld en mijn opname na elkaar</button>` : ''}`,
  hoofdknop('verder', 'Verder')],
  rol: () => {
    const b = stap.rol.beurten[stap.i];
    stap.opties = hussel(b.opties);
    return [`<p class="wat">${esc(stap.rol.titel)}, ${stap.i + 1} van ${stap.rol.beurten.length}</p>
      <div class="praat"><span class="plaat klein" aria-hidden="true">${stap.rol.plaatje}</span><div class="ballon"><p class="th" lang="th">${esc(b.th)}</p><p class="klank">${klankHtml(b.rom)}</p>
      <p id="vertaling">${isKind() ? esc(b.nl) : '<button class="tekstknop" data-doe="vertaal">Wat betekent dit?</button>'}</p></div></div>
      <button class="rond klein" data-doe="hoorrol">Nog een keer horen</button>`,
    `<p class="wat">Wat zeg jij?</p><div class="opties o-rol">${stap.opties.map((o, i) => `<button data-doe="rolkeuze" data-i="${i}">${thSpan(ITEM[o.id])}<span class="klank">${klankHtml(klank(ITEM[o.id]))}</span></button>`).join('')}</div>`];
  },
};
function keuzeVorm(x) {
  const groot = `<p class="th groot" lang="th">${esc(thai(x))}</p>`;
  const midden = `<p class="wat">${stap.vraag}</p>` + {
    plaatje: () => groot + klankBlok(x) + geluidKnoppen(x),
    betekenis: () => (x.t === 'q' ? `<p class="opgave">${esc(x.vraag)}</p>` : groot + (sessie.les?.soort === 'schrift' ? '' : klankBlok(x)) + geluidKnoppen(x)),
    lees: () => groot,
    hoor: () => geluidKnoppen(x),
    omgekeerd: () => `${plaat(x)}<p class="opgave">${vraagTekst(x)}</p>`,
  }[stap.soort]();
  const inhoud = {
    nl: (y) => esc(y.nl),
    plaatje: (y) => `<span class="groteplaat" role="img" aria-label="${esc(y.nl)}">${y.plaatje}</span>`,
    thai: thSpan,
    thaiklank: (y) => thSpan(y) + (inst().klank === 'aan' ? `<span class="klank">${klankHtml(klank(y))}</span>` : ''),
    klank: (y) => `<span class="klank">${klankHtml(y.t === 'w' ? klank(y) : y.klank)}</span>`,
  }[stap.toon];
  return [midden, `<div class="opties o-${stap.toon}">${stap.opties.map((y, i) => `<button data-doe="kiesOptie" data-i="${i}">${inhoud(y)}</button>`).join('')}</div>`];
}

function toon() {
  if (sessie.klaar) { eindscherm(); return; }
  if (sessie.intro) {
    const l = sessie.les;
    kader(`<span class="plaat" aria-hidden="true">${l.plaatje || (l.soort === 'schrift' ? '✍️' : l.items[0].plaatje || '📘')}</span>
      <p class="wat">${l.soort === 'schrift' ? `Schrift ${l.nr}` : `Week ${l.week}${l.soort === 'rol' ? ', rollenspel' : ''}`}</p><h1>${esc(l.titel)}</h1><p class="uitleg">${esc(l.uitleg)}</p>
      ${sessie.warm ? `<p class="hint">Eerst ${mv(sessie.warm, 'woord', 'woorden')} van eerder om op te warmen.</p>` : ''}`, hoofdknop('begin', 'Begin'));
    return;
  }
  opname.vergeet();
  const ruw = sessie.stappen[sessie.i];
  oef.zetSpreker(ruw.speler || null);
  stap = ruw.maak ? { ...oef.maakOefening(ruw.x, ruw.maak), quiz: ruw.quiz, telt: ruw.telt, speler: ruw.speler } : { ...ruw };
  pogingen = 0; vlak = null;
  const x = stap.x;
  let [midden, onder] = (VORM[stap.soort] || keuzeVorm)(x);
  if (stap.speler) midden = `<p class="beurt"><span aria-hidden="true">${esc(stap.speler.plaatje)}</span> ${esc(stap.speler.naam)} is aan de beurt</p>${midden}`;
  kader(midden, onder, `<progress max="${sessie.stappen.length}" value="${sessie.i}" aria-label="Voortgang"></progress>`);
  if (stap.soort === 'bouw') legTegels();
  if (stap.soort === 'schrijf') {
    const deze = stap;
    // Eerst het lettertype laden, anders vergelijken we met de verkeerde lettervorm.
    Promise.race([document.fonts.load(`100px ${FONT}`, thai(x)), new Promise((r) => setTimeout(r, 1500))]).catch(() => {}).then(() => {
      if (stap === deze && $('#vlak')) vlak = maakVlak($('#vlak'), thai(x), stap.voorbeeld, x.t === 'l' ? Object.keys(LETTER) : []);
    });
  }
  if (stap.soort === 'toon') { const deze = stap; setTimeout(() => { if (stap === deze && sessie) x ? zeg(spraak(x)) : neurie(stap.toon); }, 250); }
  else if (stap.soort === 'rol') DOE.hoorrol();
  else if (['kennis', 'hoor', 'plaatje', 'spreek', 'allemaal'].includes(stap.soort)) zeg(spraak(x));
}

function legTegels() {
  const t = (s, i, doe) => `<button data-doe="${doe}" data-i="${i}"><span class="th" lang="th">${esc(s.th)}</span><span class="klank">${klankHtml(s.rom)}</span></button>`;
  $('#gelegd').innerHTML = stap.gelegd.map((i) => t(stap.tegels[i], i, 'pak')).join('');
  $('#tegelbak').innerHTML = stap.tegels.map((s, i) => (stap.gelegd.includes(i) ? '' : t(s, i, 'leg'))).join('');
}

function antwoordBlok(x) {
  if (x.t === 'q') return `<p>${esc(x.nl)}</p>${x.tip ? `<p>${esc(x.tip)}</p>` : ''}`;
  return `<div class="antwoord">${thSpan(x)}<div><p class="klank">${klankHtml(klank(x))}</p><p>${esc(stap.soort === 'toon' ? `${TONEN[stap.toon].naam}, betekent “${x.nl}”` : x.nl || '')}</p></div></div>`;
}
function blad(goed, kop, html) {
  const el = document.createElement('div');
  el.className = `blad ${goed ? 'goed' : 'fout'}`; el.setAttribute('role', 'status');
  el.innerHTML = `<strong>${kop}</strong>${html}${hoofdknop('verder', 'Verder')}`;
  $('.oef').append(el);
  el.querySelector('.hoofd').focus({ preventScroll: true });
}
const JUICH = ['Goed', 'Mooi', 'Precies', 'Ja!'];
// Een foute vraag komt hooguit twee keer terug, anders duurt een les te lang.
const nogEens = () => {
  const id = stap.x?.id ?? `toon${stap.toon}`;
  sessie.terug[id] = (sessie.terug[id] || 0) + 1;
  if (sessie.terug[id] <= 2) sessie.stappen.splice(Math.min(sessie.i + 4, sessie.stappen.length), 0, sessie.stappen[sessie.i]);
};
// Alleen de eerste poging telt voor de planning; bij samen spelen alleen voor woorden die de speler al leerde.
function telMee(x, cijfer) {
  const wie = stap.speler?.id || opslag.profiel().id, sleutel = wie + x.id;
  if (sessie.gehad.has(sleutel) || !(stap.telt || (stap.speler && opslag.stand(wie).kaarten[x.id]))) return;
  sessie.gehad.add(sleutel);
  noteer('antwoord', x.id, cijfer, wie);
}
function uitslag(goed) {
  if (stap.klaar) return;
  stap.klaar = true;
  const x = stap.x, deze = stap;
  sessie[goed ? 'goed' : 'fout']++;
  if (stap.quiz && goed) sessie.quizGoed++;
  if (x) telMee(x, goed ? 3 : 1);
  if (goed) ting();
  else {
    if (x) sessie.missers.add(x.id);
    if (!stap.quiz && !stap.speler) nogEens();
  }
  blad(goed, goed ? JUICH[sessie.i % JUICH.length] : stap.speler ? 'Net niet, help elkaar' : 'Nog niet', stap.soort === 'toon' && !x ? `<p><strong>${TONEN[stap.toon].naam}</strong>: ${TONEN[stap.toon].uitleg}</p>` : antwoordBlok(x));
  if (x && !['toon', 'hoor'].includes(stap.soort)) setTimeout(() => { if (stap === deze && sessie) zeg(spraak(x)); }, goed ? 300 : 0);
}

async function verder() {
  stil();
  if (!sessie || sessie.klaar) return;
  sessie.i++;
  if (sessie.i >= sessie.stappen.length) await rondAf();
  if (sessie) toon();
}
async function rondAf() {
  sessie.klaar = true;
  oef.zetSpreker(null); opname.vergeet();
  const { les, samen } = sessie, ik = opslag.profiel()?.id;
  if (samen) { for (const p of samen) await noteer('samen', '', sessie.goed, p.id); return; }
  if (!les) { await noteer(sessie.herhaling ? 'herhaal' : 'spel', sessie.titel || '', sessie.goed); return; }
  if (les.items) {
    const items = les.soort === 'nieuw' ? oef.lesItems(les) : les.items;
    for (const x of items) if (!sessie.gehad.has(ik + x.id)) await noteer('antwoord', x.id, sessie.missers.has(x.id) ? 1 : 3);
  }
  const score = sessie.quizTotaal ? sessie.quizGoed / sessie.quizTotaal : sessie.goed / (sessie.goed + sessie.fout || 1);
  sessie.nieuw = !opslag.stand().klaar[les.id];
  await noteer('les', les.id, Math.round(score * 100));
  navigator.storage?.persist?.();
}

function eindscherm() {
  const m = [...sessie.missers].map((id) => ITEM[id]).filter(Boolean), n = opslag.teHerhalen(undefined, (id) => ITEM[id]).length;
  let kop = 'Klaar', tekst = `${sessie.goed} goed, ${sessie.fout} fout.`, beeld = '';
  if (sessie.samen) { kop = 'Samen gelukt!'; tekst = `Jullie hadden ${sessie.goed} van de ${sessie.goed + sessie.fout} vragen goed.`; beeld = '<span class="plaat" aria-hidden="true">🎉</span>'; } else if (sessie.les) {
    kop = 'Les klaar';
    if (sessie.quizTotaal) tekst = `Mini-quiz: ${sessie.quizGoed} van de ${sessie.quizTotaal} goed.`;
    const s = STICKERS[opslag.stickers() - 1];
    if (isKind() && sessie.nieuw && s) {
      beeld = `<div class="nieuwsticker" aria-hidden="true">${s[0]}</div>`; tekst += ` Je hebt een nieuwe sticker: ${s[1]}!`;
    } else beeld = `<p class="sterren"><span aria-hidden="true">${'★'.repeat(sessie.nieuw ? 3 : 1)}</span><span class="sr">${sessie.nieuw ? '3 sterren' : '1 ster'} erbij</span></p>`;
  }
  kader(`${beeld}<h1>${kop}</h1><p class="uitleg">${tekst} <span class="th" lang="th">เก่งมาก</span> (keng maak) betekent “heel knap”.</p>
    ${m.length ? `<h2>Nog eens bekijken</h2>${woordLijst(m)}` : ''}`,
  `${sessie.herhaling && n ? `<button class="tweede" data-doe="herhaal">Nog ${n} herhalen</button>` : ''}${hoofdknop('stop', 'Naar overzicht')}`);
}

export const DOE = {
  stop: () => { if (magWeg()) stop(); },
  begin: () => { sessie.intro = false; toon(); },
  verder,
  kiesOptie: (b) => {
    if (stap.klaar) return;
    const i = +b.dataset.i, juist = stap.soort === 'toon' ? stap.toon : stap.opties.findIndex((y) => y.id === stap.x.id);
    document.querySelectorAll('.opties button').forEach((k, j) => { k.disabled = true; if (j === juist) k.classList.add('juist'); });
    if (i !== juist) b.classList.add('mis');
    uitslag(i === juist);
  },
  leg: (b) => { if (stap.klaar) return; const i = +b.dataset.i; stap.gelegd.push(i); legTegels(); zeg(stap.tegels[i].th); },
  pak: (b) => { if (stap.klaar) return; stap.gelegd = stap.gelegd.filter((i) => i !== +b.dataset.i); legTegels(); },
  kijkzin: () => {
    if (!stap.gelegd.length) { meld('Tik eerst de woorden in de goede volgorde aan.'); return; }
    uitslag(stap.gelegd.map((i) => stap.tegels[i].th).join('|') === stap.goed.map((g) => g.th).join('|'));
  },
  draai: () => {
    $('.midden').innerHTML = kaart(stap.x); zeg(spraak(stap.x));
    $('.onder').innerHTML = `<p class="wat">Wist je het?</p><div class="drie">${[[1, 'Nee'], [3, 'Ja'], [4, 'Makkelijk']].map(([c, t]) => `<button class="tweede" data-doe="zelf" data-c="${c}">${t}</button>`).join('')}</div>`;
  },
  zelf: (b) => {
    if (stap.klaar) return;
    stap.klaar = true;
    const c = +b.dataset.c;
    sessie[c > 1 ? 'goed' : 'fout']++;
    if (c === 1) { sessie.missers.add(stap.x.id); nogEens(); }
    telMee(stap.x, c);
    verder();
  },
  neemop: async (b) => {
    if (opname.bezig()) { opname.stop(); return; }
    stil();
    const zet = (aan) => { b.classList.toggle('aan', aan); $('span', b).textContent = aan ? 'Stop' : 'Opnieuw opnemen'; };
    try {
      await opname.begin(() => { zet(false); if ($('#vergelijk')) $('#vergelijk').hidden = false; opname.speelAf(); });
      zet(true);
    } catch { meld('De microfoon is niet beschikbaar. Zeg het hardop na en ga verder.', true); b.hidden = true; }
  },
  vergelijk: async () => { const deze = stap; await zeg(spraak(stap.x)); if (stap === deze) await opname.speelAf(); },
  vertaal: () => { $('#vertaling').textContent = stap.rol.beurten[stap.i].nl; },
  hoorrol: () => zeg(stap.rol.beurten[stap.i].th, { ander: true }),
  rolkeuze: (b) => {
    if (stap.klaar) return;
    const o = stap.opties[+b.dataset.i], x = ITEM[o.id], deze = stap;
    if (!o.past) { b.classList.add('mis'); b.disabled = true; stap.mis = true; meld(o.uitleg); return; }
    stap.klaar = true; b.classList.add('juist');
    sessie[stap.mis ? 'fout' : 'goed']++;
    $('#vertaling').textContent = stap.rol.beurten[stap.i].nl;
    ting(); setTimeout(() => { if (stap === deze && sessie) zeg(spraak(x)); }, 300);
    blad(true, 'Dat past', `${antwoordBlok(x)}${o.uitleg ? `<p>${esc(o.uitleg)}</p>` : ''}`);
  },
  veeg: () => vlak?.wis(),
  spiek: (b) => { vlak?.toon(); stap.gespiekt = true; b.disabled = true; },
  kijkna: () => {
    if (!vlak || stap.klaar) return;
    if (vlak.leeg()) { $('#hint').textContent = 'Teken eerst met je vinger in het vlak.'; return; }
    const r = vlak.score();
    if (r.goed) { uitslag(!stap.gespiekt); return; }
    pogingen++;
    $('#hint').textContent = r.lijktOp ? `Dit lijkt meer op ${r.lijktOp}. Wis en probeer het nog eens.` : r.dekking < r.netheid ? 'Er mist nog een stuk. Vul aan of begin opnieuw.' : 'Je lijn wijkt te veel af. Wis en probeer het nog eens.';
    if (pogingen === 2 && !stap.voorbeeld) { vlak.toon(); stap.gespiekt = true; }
    if (pogingen >= 4) uitslag(false);
  },
};
