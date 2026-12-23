// Leerpad: schermen en navigatie.
import { CURSUSSEN, ITEM, LES } from './cursus/index.js';
import { TONEN, LETTER, KLINKER, MERKEN, TOONREGELS, CIJFERS } from './cursus/thais-schrift.js';
import * as opslag from './opslag.js';
import { profiel, leden, stand, inst, gezin } from './opslag.js';
import * as sync from './sync.js';
import * as sessie from './sessie.js';
import * as spel from './spel.js';
import * as reis from './reis.js';
import * as oef from './oefenen.js';
import { kaartHtml, open } from './kaart.js';
import { zeg, neurie, heeftStem } from './geluid.js';
import { contour, klankHtml, info, geenStem } from './beeld.js';
import { STICKERS } from './stickers.js';
import { $, esc, icoon, mv, datum, dagen, verschil, maandag, isDatum, lees, bewaar, meld } from './hulp.js';

const scherm = $('#scherm'), tabs = $('#tabs');
const cursus = CURSUSSEN.find((c) => c.id === lees('cursus')) || CURSUSSEN[0];
const lessen = cursus.weken.flatMap((w) => w.lessen);
let toonWoorden = false, bewerkt = null, installeer = null, zonder = lees('zonderAccount', false);

const TABS = { vandaag: 'Vandaag', leerpad: 'Leerpad', samen: 'Samen', reis: 'Reis' };
const KINDTABS = { vandaag: 'Vandaag', spel: 'Spelen', stickers: 'Stickers', samen: 'Samen', reis: 'Reis' };
const kind = () => profiel()?.soort === 'kind';
const bezig = () => sessie.loopt() || spel.loopt();
const pad = () => location.hash.replace(/^#\/?/, '').split('/')[0] || 'vandaag';
const ga = (p) => { if (pad() === p) render(); else location.hash = '#/' + p; };

/* ---------- opbouw ---------- */
const SCHERMEN = { vandaag, leerpad, samen, reis: reis.reis, spel: spel.keuzelijst, stickers, week, schrift, naslag, instellingen, wie, profiel: profielScherm };
function render(naarBoven = true) {
  if (bezig()) return;
  let p = pad();
  if (!SCHERMEN[p]) p = 'vandaag';
  const eerst = !leden().length && !zonder ? inlogScherm : !profiel() && p !== 'profiel' ? wie : profiel() && !profiel().vorm && p !== 'wie' && p !== 'profiel' ? vormScherm : null;
  tabs.hidden = !!eerst || p === 'wie' || p === 'profiel';
  document.body.classList.toggle('kind', kind());
  const menu = kind() ? KINDTABS : TABS, icn = { reis: 'reis', spel: 'spel' };
  tabs.innerHTML = Object.entries(menu).map(([k, n]) => `<a href="#/${k}"${k === p ? ' aria-current="page"' : ''}>${icoon(icn[k] || k)}<span>${n}</span></a>`).join('');
  scherm.innerHTML = (eerst || SCHERMEN[p])();
  if (naarBoven) window.scrollTo(0, 0);
  if (p === 'instellingen' && !eerst) vulMelding();
}
const avatar = () => `<a class="avatar" href="#/wie" aria-label="Wissel van profiel, nu ${esc(profiel().naam)}">${esc(profiel().plaatje)}</a>`;
const kop = (titel, rechts = '') => `<header class="kop"><h1>${titel}</h1>${rechts}</header>`;
const terugKop = (titel, naar) => `<header class="kop metterug"><a class="terug" href="#/${naar}" aria-label="Terug">${icoon('terug')}</a><h1>${titel}</h1></header>`;
const aftellen = () => (isDatum(gezin.vertrek) ? verschil(datum(), gezin.vertrek) : -1);

/* ---------- eerste keer en profielen ---------- */
const inlogVelden = () => `<form data-form="inloggen"><label class="zoek">E-mailadres<input name="mail" type="email" required autocomplete="username" value="${esc(lees('mail', ''))}"></label>
  <label class="zoek">Wachtwoord<input name="wachtwoord" type="password" required autocomplete="current-password"></label>
  <p class="foutregel" role="alert"></p><button class="hoofd">Inloggen</button></form>`;
function inlogScherm() {
  return `<section class="welkom"><p class="th groot" lang="th">สวัสดี</p><h1>Samen leren, elke dag een kwartiertje</h1>
    <p>Een ouder logt één keer in op deze telefoon, met hetzelfde account als van de Gezinsplanner of Leeshoek. Kinderen hebben geen account nodig.</p>${inlogVelden()}
    <button class="tekstknop" data-doe="zonder">Zonder account proberen</button></section>`;
}
function wie() {
  return `<section class="welkom"><h1>Wie gaat er leren?</h1><div class="wie">${leden().map((p) => `<button data-doe="kiesprofiel" data-id="${p.id}"><span aria-hidden="true">${esc(p.plaatje)}</span><strong>${esc(p.naam)}</strong><small>${opslag.gedaan(p.id) ? 'Vandaag geleerd' : opslag.reeks(p.id) ? `Reeks van ${opslag.reeks(p.id)}` : 'Klaar om te beginnen'}</small></button>`).join('')}
    <button data-doe="nieuwprofiel" class="erbij"><span aria-hidden="true">➕</span><strong>Iemand erbij</strong></button></div>
    ${profiel() ? '<a class="tweede" href="#/instellingen">Instellingen</a>' : ''}</section>`;
}
const vormKnoppen = (doe) => `<button class="keuze" data-doe="${doe}" data-vorm="m"><span class="th" lang="th">ผม … ครับ</span><span>khrap, de mannelijke vorm</span></button>
  <button class="keuze" data-doe="${doe}" data-vorm="v"><span class="th" lang="th">ฉัน … ค่ะ</span><span>kha, de vrouwelijke vorm</span></button>`;
function vormScherm() {
  return `<section class="welkom"><p class="plaat" aria-hidden="true">${esc(profiel().plaatje)}</p><h1>Hoi ${esc(profiel().naam)}, wat zeg jij?</h1>
    <p>In Thailand eindig je een nette zin met een beleefdheidswoord. Mannen en jongens zeggen khrap, vrouwen en meisjes zeggen kha. Welke wil je leren?</p>${vormKnoppen('vorm')}</section>`;
}
const PLAATJES = '🐯 🦚 🦋 🐒 🐘 🐢 🐸 🦜 🐙 🐬 🦁 🐼 🦊 🐱 🐶 🌺'.split(' ');
const keus = (naam, titel, opties, waarde, uitleg = '') => `<fieldset><legend>${titel}</legend>${uitleg ? `<p>${uitleg}</p>` : ''}<div class="knoppen">${opties.map(([w, t]) => `<label><input type="radio" name="${naam}" value="${w}" required${String(waarde) === String(w) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`;
function profielScherm() {
  const p = bewerkt || { naam: '', soort: 'volw', vorm: '', plaatje: PLAATJES.find((x) => !leden().some((l) => l.plaatje === x)) };
  return `${terugKop(p.id ? 'Profiel aanpassen' : 'Nieuw profiel', p.id ? 'instellingen' : 'wie')}<form data-form="profiel">
    <label class="zoek">Naam<input name="naam" required maxlength="40" value="${esc(p.naam)}" autocomplete="off"></label>
    ${keus('soort', 'Soort lessen', [['volw', 'Volwassene'], ['kind', 'Kind']], p.soort, 'Kinderen krijgen kortere lessen met meer plaatjes, spelletjes en stickers.')}
    ${keus('vorm', 'Beleefdheidswoord', [['m', '<span class="th" lang="th">ครับ</span> khrap'], ['v', '<span class="th" lang="th">ค่ะ</span> kha']], p.vorm)}
    <fieldset class="dieren"><legend>Plaatje</legend><div>${PLAATJES.map((x) => `<label><input type="radio" name="plaatje" value="${x}"${x === p.plaatje ? ' checked' : ''}><span>${x}</span></label>`).join('')}</div></fieldset>
    <button class="hoofd">Opslaan</button>${p.id ? '<button type="button" class="tekstknop gevaar" data-doe="wegprofiel">Profiel verwijderen</button>' : ''}</form>`;
}

/* ---------- vandaag ---------- */
const volgendeLes = () => { const k = stand().klaar; return lessen.find((l) => !k[l.id]); };
const lesPlaat = (l) => l.plaatje || l.items?.find((x) => x.plaatje)?.plaatje || '📘';
const SOORT = { nieuw: 'Nieuwe woorden', rol: 'Rollenspel', herhaal: 'Herhalen' };
const weekStrook = () => {
  const s = stand(), m = maandag(datum());
  return `<ol class="weekstrook">${[...'mdwdvzz'].map((l, i) => { const d = dagen(m, i), x = s.dag[d], aan = x && (x.les || x.herhaal || x.samen); return `<li class="${aan ? 'aan' : ''}${d === datum() ? ' nu' : ''}">${l}${aan ? '<span class="sr"> geleerd</span>' : ''}</li>`; }).join('')}</ol>`;
};
function vandaag() {
  const v = volgendeLes(), n = opslag.teHerhalen(undefined, (id) => ITEM[id]).length, r = opslag.reeks(), dag = stand().dag[datum()], klaar = dag?.les, a = aftellen();
  const reeks = r ? `${mv(r, 'dag', 'dagen')} op rij` : 'Begin vandaag je reeks';
  return `${kop(`Hoi ${esc(profiel().naam)}`, avatar())}
  ${a >= 0 ? `<p class="aftel">${a ? `Nog <strong>${a}</strong> ${a === 1 ? 'nachtje' : kind() ? 'nachtjes' : 'dagen'} tot Thailand` : 'Vandaag gaan jullie naar Thailand!'}</p>` : ''}
  ${v ? `<button class="volgende${klaar ? ' extra' : ''}" data-doe="les" data-les="${v.id}"><span class="lesplaat" aria-hidden="true">${lesPlaat(v)}</span>
      <span class="wat">${klaar ? 'Les van vandaag klaar. Nog zin?' : `Week ${v.week}, ${SOORT[v.soort].toLowerCase()}`}</span><strong>${esc(v.titel)}</strong><span class="start">${klaar ? 'Doe er nog een' : `Start, ${kind() ? '5 tot 8' : '10 tot 15'} minuten`}</span></button>`
    : '<p class="melding"><strong>Alle lessen zijn klaar.</strong> Blijf herhalen, dan zakt er niets weg.</p>'}
  <button class="rij" data-doe="herhaal" ${n ? '' : 'disabled'}><span><strong>Herhalen</strong><small>${n ? 'Net voordat je ze vergeet' : Object.keys(stand().kaarten).length ? 'Voor vandaag ben je bij' : 'Komt vanzelf na je eerste les'}</small></span><b>${n || ''}</b></button>
  ${kind() ? '' : `<button class="rij" data-doe="tonen"><span><strong>Toontrainer</strong><small>Hoor het verschil tussen de vijf tonen</small></span><span class="vijf">${TONEN.map((_, i) => contour(i)).join('')}</span></button>
  <a class="rij" href="#/week"><span><strong>Weekoverzicht</strong><small>Hoe gaat het met iedereen?</small></span>${icoon('vandaag').replace(/<path.*\/>/, '<path d="M5 20v-7M12 20V5M19 20v-10"/>')}</a>`}
  ${geenStem()}<section class="week"><h2>${reeks}</h2>${weekStrook()}<p>${kind() ? `Je hebt ${mv(opslag.stickers(), 'sticker', 'stickers')} en ${mv(stand().sterren, 'ster', 'sterren')}.` : 'Vijf dagen per week is genoeg. Twee rustdagen achter elkaar breken je reeks niet.'}</p></section>
  ${installeer ? '<button class="tweede" data-doe="installeer">Zet Leerpad op je beginscherm</button>' : ''}`;
}

/* ---------- leerpad ---------- */
function leerpad() {
  const k = stand().klaar, v = volgendeLes();
  return `${kop('Leerpad', avatar())}<p class="inleiding">${lessen.filter((l) => k[l.id]).length} van de ${lessen.length} lessen klaar. Je mag ook je eigen volgorde kiezen.</p>
  <div class="naast"><a class="tweede" href="#/schrift">Schrift</a><a class="tweede" href="#/naslag">Naslag</a></div>
  ${cursus.weken.map((w) => { const af = w.lessen.filter((l) => k[l.id]).length, nu = w.lessen.includes(v); return `<details class="weekvak${af === w.lessen.length ? ' af' : ''}"${nu ? ' open' : ''}><summary><span class="mini" aria-hidden="true">${w.plaatje}</span><span><small>Week ${w.nr}</small><strong>${esc(w.titel)}</strong></span><b>${af}/${w.lessen.length}</b></summary>
    <ol class="pad">${w.lessen.map((l) => lesRij(l, k, v)).join('')}</ol></details>`; }).join('')}`;
}
const lesRij = (l, k, v) => `<li><button class="${k[l.id] ? 'klaar' : ''}${l === v ? ' nu' : ''}" data-doe="les" data-les="${l.id}"><span class="nr" aria-hidden="true">${k[l.id] ? '✓' : l.soort === 'schrift' ? `<span class="th" lang="th">${esc(oef.thai(l.items[0]))}</span>` : lesPlaat(l)}</span><span><small>${l.soort === 'schrift' ? `Schrift ${l.nr}` : SOORT[l.soort]}${k[l.id] ? ', klaar' : ''}</small><strong>${esc(l.titel)}</strong></span></button></li>`;
function schrift() {
  const k = stand().klaar, v = cursus.schrift.find((l) => !k[l.id]);
  return `${terugKop('Schrift', 'leerpad')}<p class="inleiding">Een zijpad voor wie ook wil lezen en schrijven. Voor de spreeklessen heb je het niet nodig.</p>
  <button class="rij" data-doe="schrijven"><span><strong>Letters schrijven</strong><small>Acht letters tekenen met je vinger</small></span><span class="th" lang="th" aria-hidden="true">ก</span></button>
  <ol class="pad">${cursus.schrift.map((l) => lesRij(l, k, v)).join('')}</ol>`;
}
const tegel = (x, onder) => `<button class="tegel ${x.klas || ''}" data-doe="info" data-id="${esc(x.id)}"><span class="th" lang="th">${esc(x.ch)}</span><small>${esc(onder)}</small></button>`;
function naslag() {
  const cel = (t) => (t === null ? '<td>–</td>' : `<td>${contour(t)}<small>${TONEN[t].naam}</small></td>`);
  return `${terugKop('Naslag', 'leerpad')}
  <h2>De vijf tonen</h2><p class="inleiding">Tik op een toon om de melodie te horen.</p>
  <ul class="tonen">${TONEN.map((t, i) => `<li><button data-doe="neurie" data-toon="${i}">${contour(i)}<span><strong>${t.naam}</strong><small>${t.uitleg}</small></span></button></li>`).join('')}</ul>
  <h2>Zo lees je het klankschrift</h2>
  <dl class="uitspraak"><dt>k, p, t</dt><dd>zoals in het Nederlands, zonder luchtstootje</dd><dt>kh, ph, th</dt><dd>k, p en t mét een luchtstootje (ph is dus nooit een f)</dd><dt>tj / tsj</dt><dd>“katje” / “Tsjechië”</dd><dt>ng</dt><dd>zoals in “zing”</dd><dt>oe / oeh</dt><dd>kort / lang</dd><dt>è / èè</dt><dd>“bed” / “crème”</dd><dt>ò / òò</dt><dd>“pot” / “roze”</dd><dt>ʉ / ʉʉ</dt><dd>“oe” met brede lippen, kort / lang</dd><dt>ə / əə</dt><dd>de e van “de”, kort / lang</dd></dl>
  <h2>Medeklinkers</h2><p class="legenda"><span class="m">middenklasse</span><span class="h">hoge klasse</span><span class="l">lage klasse</span></p>
  <div class="tegels">${Object.values(LETTER).map((x) => tegel(x, x.klank || 'stil')).join('')}</div>
  <h2>Klinkers</h2><p class="inleiding">Getekend rond อ, dat zelf stil is.</p><div class="tegels">${Object.values(KLINKER).map((x) => tegel(x, x.klank)).join('')}</div>
  <h2>Welke toon lees je?</h2><p class="inleiding">Zoek de klasse van de eerste medeklinker. “Open” eindigt op een lange klinker, m, n, ng, j of w. “Gesloten” eindigt op k, p, t of een korte klinker.</p>
  <div class="tabel" tabindex="0" role="region" aria-label="Toonregels"><table><thead><tr><th scope="col">Klasse</th><th scope="col">open</th><th scope="col">gesloten, kort</th><th scope="col">gesloten, lang</th>${MERKEN.map(([m, n]) => `<th scope="col"><span class="th" lang="th">อ${m}</span><br>${n}</th>`).join('')}</tr></thead>
  <tbody>${TOONREGELS.map(([k, o, dicht, merk]) => `<tr><th scope="row">${k}</th>${cel(o)}${dicht.map(cel).join('')}${merk.map(cel).join('')}</tr>`).join('')}</tbody></table></div>
  <h2>Thaise cijfers</h2><div class="cijfers">${[...CIJFERS].map((c, i) => `<span><b class="th" lang="th">${c}</b>${i}</span>`).join('')}</div>`;
}

/* ---------- samen, week, stickers ---------- */
function samen() {
  const s = opslag.gezinsSterren(), mee = lees('mee', leden().map((p) => p.id)), a = aftellen();
  return `${kop('Samen', avatar())}${a > 0 ? `<p class="aftel">Nog <strong>${a}</strong> dagen tot Thailand</p>` : ''}
  <section class="samenvak"><h2>Wie doet er mee?</h2><form data-form="samen"><div class="mee">${leden().map((p) => `<label><input type="checkbox" name="mee" value="${p.id}"${mee.includes(p.id) ? ' checked' : ''}><span><i aria-hidden="true">${esc(p.plaatje)}</i>${esc(p.naam)}</span></label>`).join('')}</div>
  <p>Eén telefoon, om de beurt een vraag op je eigen niveau. Tussendoor doen jullie iets met z'n allen.</p><button class="hoofd">Start samen-les</button></form></section>
  <h2>Jullie route</h2>${kaartHtml(gezin.route || [], s, gezin.doel)}`;
}
let weekTerug = 0;
function week() {
  const m = dagen(maandag(datum()), -7 * weekTerug), dg = Array.from({ length: 7 }, (_, i) => dagen(m, i));
  const kort = (d) => new Date(d + 'T12:00').toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
  const rijen = leden().map((p) => {
    const s = stand(p.id), t = { vragen: 0, goed: 0, nieuw: 0, les: 0, sterren: 0, dagen: 0 };
    for (const d of dg) { const x = s.dag[d]; if (!x) continue; for (const k of ['vragen', 'goed', 'nieuw', 'les', 'sterren']) t[k] += x[k]; if (x.les || x.herhaal || x.samen) t.dagen++; }
    return `<section class="weekkaart"><h2><span aria-hidden="true">${esc(p.plaatje)}</span> ${esc(p.naam)}</h2>
      <ol class="weekstrook">${dg.map((d, i) => { const x = s.dag[d], aan = x && (x.les || x.herhaal || x.samen); return `<li class="${aan ? 'aan' : ''}${d === datum() ? ' nu' : ''}">${'mdwdvzz'[i]}${aan ? '<span class="sr"> geleerd</span>' : ''}</li>`; }).join('')}</ol>
      ${t.dagen ? `<p><strong>${t.dagen} van 5</strong> dagen, ${mv(t.les, 'les', 'lessen')}, ${mv(t.nieuw, 'nieuw woord', 'nieuwe woorden')}, ${mv(t.sterren, 'ster', 'sterren')}${t.vragen ? `, ${Math.round((t.goed / t.vragen) * 100)}% goed onthouden` : ''}.</p>` : '<p>Nog niets geleerd deze week.</p>'}</section>`;
  }).join('');
  const over = lessen.filter((l) => !stand().klaar[l.id]).length, a = aftellen();
  return `${terugKop('Weekoverzicht', 'vandaag')}<div class="bladeren"><button data-doe="weekterug" aria-label="Week eerder">${icoon('terug')}</button><strong>${kort(m)} tot ${kort(dg[6])}</strong><button data-doe="weekverder" aria-label="Week later" ${weekTerug ? '' : 'disabled'}>${icoon('terug').replace('class="icoon"', 'class="icoon om"')}</button></div>${rijen}
  ${a > 7 && over ? `<p class="melding">Jij hebt nog ${mv(over, 'les', 'lessen')} te gaan. Met ${Math.max(1, Math.ceil(over / (a / 7)))} per week ben je klaar voor vertrek.</p>` : ''}`;
}
function stickers() {
  const n = opslag.stickers();
  return `${kop('Stickers', avatar())}<p class="inleiding">${n ? `Je hebt er ${Math.min(n, STICKERS.length)} van de ${STICKERS.length}.` : 'Na je eerste les krijg je een sticker.'} Elke nieuwe les en elke samen-les levert er een op.</p>
  <ul class="album">${STICKERS.map(([p, naam], i) => (i < n ? `<li class="heb"><span aria-hidden="true">${p}</span><small>${naam}</small></li>` : `<li><span aria-hidden="true">?</span><small>${i === n ? 'de volgende' : ''}</small></li>`)).join('')}</ul>`;
}

/* ---------- instellingen ---------- */
function instellingen() {
  const i = inst(), l = sync.laatste;
  return `${terugKop('Instellingen', 'wie')}${geenStem()}
  <section class="blok"><h2>${esc(profiel().naam)}</h2><form data-form="inst">
  ${keus('klank', 'Klankschrift', [['aan', 'Altijd tonen'], ['tik', 'Na een tik']], i.klank)}
  ${keus('tempo', 'Tempo van de stem', [['0.6', 'Rustig'], ['0.85', 'Gewoon'], ['1', 'Vlot']], i.tempo)}</form>
  <button class="tweede" data-doe="bewerk">Naam, plaatje of beleefdheidswoord aanpassen</button></section>
  <section class="blok" id="meldvak"><h2>Dagelijkse herinnering</h2><p>${sync.ingelogd() ? 'Even kijken…' : 'Log eerst in. De herinnering wordt via internet verstuurd.'}</p></section>
  <section class="blok"><h2>Het gezin</h2><label class="zoek">Vertrekdatum<input id="vertrek" type="date" value="${esc(gezin.vertrek || '')}"></label></section>
  <section class="blok"><h2>Delen tussen telefoons</h2>${sync.ingelogd()
    ? `<p>Ingelogd als ${esc(sync.mijnMail())}. ${l ? `Bijgewerkt op ${new Date(l).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}.` : ''} ${opslag.ongezonden().length ? 'Er staat nog voortgang klaar om te versturen.' : ''}</p><button class="tweede" data-doe="bijwerken">Nu bijwerken</button><button class="tekstknop" data-doe="uitloggen">Uitloggen op deze telefoon</button>`
    : `<p>De voortgang staat nu alleen op deze telefoon. Log in om hem met het gezin te delen.</p>${inlogVelden()}`}</section>
  <p class="voet">Leerpad, gemaakt door Daniël Brandwijk</p>`;
}
async function vulMelding() {
  const el = $('#meldvak'); if (!el || !sync.ingelogd()) return;
  if (!sync.kanMelden()) { $('p', el).textContent = 'Deze browser kan geen meldingen tonen. Open de app in Chrome op je telefoon.'; return; }
  try {
    const m = await sync.meldStand();
    if (!el.isConnected) return;
    const tijd = (m?.tijd || '19:00').slice(0, 5), voor = m?.profiel || profiel().id;
    el.innerHTML = `<h2>Dagelijkse herinnering</h2><p>${m ? `Staat aan op deze telefoon, om ${tijd} uur. Heb je al geleerd, dan blijft het stil.` : 'Kies wie er op deze telefoon een seintje krijgt en hoe laat.'} Je krijgt hem alleen als je internet hebt.</p>
      <form data-form="melding"><div class="naast"><label class="zoek">Voor wie<select name="wie">${leden().map((p) => `<option value="${p.id}"${p.id === voor ? ' selected' : ''}>${esc(p.naam)}</option>`).join('')}</select></label>
      <label class="zoek">Hoe laat<input name="tijd" type="time" min="06:00" max="22:45" step="900" required value="${tijd}"></label></div><p class="foutregel" role="alert"></p>
      <button class="tweede">${m ? 'Wijziging opslaan' : 'Herinnering aanzetten'}</button></form>${m ? '<button class="tekstknop" data-doe="meldaf">Uitzetten</button>' : ''}`;
  } catch (e) { if (el.isConnected) $('p', el).textContent = e.offline ? 'Je bent offline. De herinnering kun je alleen met internet instellen.' : e.message; }
}

/* ---------- acties ---------- */
function startLes(les) {
  const warm = les.soort === 'nieuw' && !stand().dag[datum()]?.herhaal ? oef.opwarmen() : [];
  sessie.start([...warm, ...oef.lesStappen(les)], { les, intro: true, warm: warm.length });
}
const zetInst = (v) => opslag.bewaarProfiel({ id: profiel().id, inst: { ...profiel().inst, ...v } });
const DOE = {
  ...sessie.DOE, ...spel.DOE, ...reis.DOE,
  zonder: () => { zonder = true; bewaar('zonderAccount', true); bewerkt = null; ga('profiel'); },
  kiesprofiel: (b) => { opslag.kies(b.dataset.id); ga('vandaag'); },
  nieuwprofiel: () => { bewerkt = null; ga('profiel'); },
  bewerk: () => { bewerkt = profiel(); ga('profiel'); },
  wegprofiel: () => {
    if (!confirm(`${bewerkt.naam} verwijderen? De voortgang is dan op alle telefoons weg.`)) return;
    opslag.bewaarProfiel({ id: bewerkt.id, weg: true }); bewerkt = null; ga('wie');
  },
  vorm: (b) => { opslag.bewaarProfiel({ id: profiel().id, vorm: b.dataset.vorm }); render(); },
  les: (b) => startLes(LES[b.dataset.les]),
  herhaal: () => sessie.start(oef.herhaalStappen(opslag.teHerhalen(undefined, (id) => ITEM[id]).slice(0, kind() ? 8 : 20)), { herhaling: true }),
  // Om en om: alleen de melodie, en echte woorden (als er een Thaise stem is).
  tonen: () => { sessie.start(oef.toonStappen(toonWoorden && heeftStem()), { titel: 'tonen' }); toonWoorden = !toonWoorden; },
  schrijven: () => sessie.start(oef.schrijfStappen(), { titel: 'schrijven' }),
  zeg: (b) => zeg(oef.spraak(ITEM[b.dataset.id])),
  traag: (b) => zeg(oef.spraak(ITEM[b.dataset.id]), { traag: true }),
  neurie: (b) => neurie(+b.dataset.toon),
  klank: (b) => { b.outerHTML = `<p class="klank">${klankHtml(oef.klank(ITEM[b.dataset.id]))}</p>`; },
  info: (b) => info(ITEM[b.dataset.id]),
  dicht: (b) => b.closest('dialog').close(),
  weekterug: () => { weekTerug++; render(false); },
  weekverder: () => { weekTerug = Math.max(0, weekTerug - 1); render(false); },
  meldaf: async () => { try { await sync.meldAf(); meld('De herinnering staat uit.'); } catch (e) { meld(e.message, true); } vulMelding(); },
  bijwerken: async () => { try { await sync.sync(); meld('Alles is bijgewerkt.'); render(false); } catch (e) { meld(e.message, true); render(false); } },
  uitloggen: async () => {
    if (!confirm('Uitloggen op deze telefoon? De voortgang blijft hier staan, maar wordt niet meer gedeeld.')) return;
    await sync.meldAf().catch(() => {}); await sync.uitloggen(); zonder = true; bewaar('zonderAccount', true); render();
  },
  installeer: async () => { installeer?.prompt(); await installeer?.userChoice; installeer = null; render(); },
};
const FORM = {
  inloggen: async (f) => {
    await sync.inloggen(f.get('mail').trim(), f.get('wachtwoord'));
    bewaar('mail', f.get('mail').trim());
    await sync.sync(); navigator.storage?.persist?.(); render();
  },
  profiel: (f) => {
    const naam = f.get('naam').trim();
    if (!naam) { meld('Vul een naam in.', true); return; }
    const p = opslag.bewaarProfiel({ id: bewerkt?.id, naam, soort: f.get('soort'), vorm: f.get('vorm'), plaatje: f.get('plaatje') });
    bewerkt = null; opslag.kies(p.id); ga('vandaag');
  },
  samen: (f) => {
    const mee = f.getAll('mee');
    if (mee.length < 2) { meld('Kies minstens twee spelers.', true); return; }
    bewaar('mee', mee);
    const spelers = leden().filter((p) => mee.includes(p.id));
    sessie.start(oef.samenStappen(spelers), { samen: spelers });
  },
  melding: async (f) => { await sync.meldAan(f.get('wie'), f.get('tijd')); meld('De herinnering staat aan. Je krijgt nu een proefmelding.'); vulMelding(); },
};

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-doe]');
  if (b && !b.disabled) DOE[b.dataset.doe]?.(b);
});
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target, knop = $('button:not([type=button])', f), regel = $('.foutregel', f);
  if (!FORM[f.dataset.form]) return;
  if (regel) regel.textContent = '';
  knop.disabled = true;
  try { await FORM[f.dataset.form](new FormData(f)); } catch (fout) { if (regel?.isConnected) regel.textContent = fout.message; else meld(fout.message, true); } finally { knop.disabled = false; }
});
document.addEventListener('input', (e) => { if (e.target.id === 'zoek') reis.zoek(e.target.value); });
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.name === 'klank') zetInst({ klank: t.value });
  if (t.name === 'tempo') { zetInst({ tempo: +t.value }); zeg('สวัสดี'); }
  if (t.id === 'vertrek') { opslag.zetGezin({ vertrek: t.value, vuil: true }); document.dispatchEvent(new Event('gewijzigd')); }
});
document.addEventListener('gewijzigd', sync.straks);
document.addEventListener('binnen', () => { if (!['profiel', 'instellingen'].includes(pad()) && !$('dialog[open]') && document.activeElement?.tagName !== 'INPUT') render(false); });
document.addEventListener('stem', () => { if (!['profiel', 'instellingen'].includes(pad()) && document.activeElement?.tagName !== 'INPUT') render(false); });
document.addEventListener('opslagvol', () => meld('Opslaan lukt niet. Is de opslag van je telefoon vol?', true));
window.addEventListener('online', sync.straks);
document.addEventListener('visibilitychange', () => { if (!document.hidden) sync.straks(); });
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installeer = e; if (pad() === 'vandaag' && profiel()) render(false); });
window.addEventListener('hashchange', () => { if (bezig()) { sessie.stop(true); spel.stop(true); } render(); });
// De terugknop van de telefoon stopt de oefening in plaats van de app.
window.addEventListener('popstate', () => {
  $('dialog[open]')?.close();
  if (spel.loopt()) spel.stop(true);
  if (sessie.loopt()) { if (sessie.magWeg()) sessie.stop(true); else history.pushState({ sessie: 1 }, ''); }
});

// Na een les die een nieuwe stop opent: even vieren.
let stops = 0;
const aantalOpen = () => open(gezin.route || [], opslag.gezinsSterren(), gezin.doel);
function terug() {
  render();
  const n = aantalOpen();
  if (stops && n > stops) meld(`Nieuwe stop open: ${gezin.route[n - 1].naam}! Kijk bij Samen.`);
  stops = n;
}
sessie.bijEinde(terug); spel.bijEinde(terug);

await opslag.open();
stops = aantalOpen();
render();
sync.straks();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
