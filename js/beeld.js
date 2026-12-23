// Gedeelde bouwstenen voor schermen: klankschrift met toonlijntjes, woordkaarten en het uitlegvenster.
import { TONEN, KLASSEN } from './cursus/thais-schrift.js';
import { inst } from './opslag.js';
import { zeg, heeftStem } from './geluid.js';
import { thai, klank, spraak } from './oefenen.js';
import { esc, icoon } from './hulp.js';

export const contour = (t) => `<svg class="contour t${t}" viewBox="0 0 40 20" preserveAspectRatio="none" aria-hidden="true"><path d="${TONEN[t].d}"/></svg>`;
// Klankschrift met boven elke lettergreep het verloop van de toon.
export const klankHtml = (rom) => (rom || 'stil').split(' ').filter(Boolean).map((w) => `<span class="woord">${w.split('-').map((l) => {
  const m = l.match(/^(.*?)([0-4])$/);
  return m ? `<span class="lg">${contour(m[2])}<span>${esc(m[1])}</span><span class="sr"> (${TONEN[m[2]].naam})</span></span>` : `<span class="lg"><span>${esc(l)}</span></span>`;
}).join('')}</span>`).join(' ');
export const klankBlok = (x) => (x.t === 'q' ? '' : inst().klank === 'tik'
  ? `<button class="tekstknop" data-doe="klank" data-id="${esc(x.id)}">Toon klankschrift</button>`
  : `<p class="klank">${klankHtml(klank(x))}</p>`);
export const geluidKnoppen = (x) => (heeftStem() && x.t !== 'q'
  ? `<div class="geluid"><button class="rond" data-doe="zeg" data-id="${esc(x.id)}" aria-label="Luister">${icoon('geluid')}</button><button class="rond klein" data-doe="traag" data-id="${esc(x.id)}">Traag</button></div>` : '');
export const thSpan = (x) => `<span class="th" lang="th">${esc(thai(x))}</span>`;
export const plaat = (x, klas = 'plaat') => (x.plaatje ? `<span class="${klas}" aria-hidden="true">${x.plaatje}</span>` : '');

export function kaart(x) {
  if (x.t === 'q') return `<p class="opgave">${esc(x.vraag)}</p><p>${esc(x.nl)}</p>${x.tip ? `<p class="uitleg">${esc(x.tip)}</p>` : ''}`;
  const extra = x.t === 'l'
    ? `<dl class="feiten"><div><dt>Begin</dt><dd>${esc(x.klank || 'stil')}</dd></div><div><dt>Eind</dt><dd>${esc(x.eind || '–')}</dd></div><div><dt>Klasse</dt><dd class="k${x.klas}">${KLASSEN[x.klas]}</dd></div></dl>`
    : x.uitleg || x.tip ? `<p class="uitleg">${esc(x.uitleg || x.tip)}</p>` : '';
  const midden = x.t === 'k' ? `<p class="opgave">${esc(x.klank)}</p>`
    : `<p class="klank">${klankHtml(klank(x))}</p><p class="opgave">${x.t === 'l' ? `<span class="th" lang="th">${esc(x.th)}</span> ` : ''}${esc(x.nl)}</p>`;
  return `${plaat(x)}<p class="th reus${thai(x).length > 5 ? ' lang' : ''}" lang="th">${esc(thai(x))}</p>${midden}${geluidKnoppen(x)}${extra}`;
}
export const woordLijst = (r) => `<ul class="woorden">${r.map((x) => `<li><button data-doe="info" data-id="${esc(x.id)}">${plaat(x, 'mini')}<span class="links"><strong>${esc(x.nl || x.klank)}</strong><span class="klank">${klankHtml(klank(x))}</span></span>${thSpan(x)}</button></li>`).join('')}</ul>`;

export function venster(html, klas = '') {
  const d = document.createElement('dialog');
  d.className = klas;
  d.innerHTML = `<button class="sluit" data-doe="dicht" aria-label="Sluiten">${icoon('sluit')}</button>${html}`;
  document.body.append(d);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  d.showModal();
  return d;
}
export function info(x) { venster(kaart(x)); zeg(spraak(x)); }
export const geenStem = () => (heeftStem() ? '' : `<aside class="melding"><strong>Nog geen Thaise stem gevonden</strong>
  <p>Open op je telefoon Instellingen, zoek “tekst-naar-spraak”, kies de engine van Google en download Thais. Open daarna deze app opnieuw. Zonder stem werkt de rest gewoon.</p></aside>`);
