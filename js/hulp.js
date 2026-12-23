// Kleine hulpjes voor alle schermen.
export const $ = (q, el = document) => el.querySelector(q);
export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const mv = (n, een, meer) => `${n} ${n === 1 ? een : meer}`;
export const hussel = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const datum = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dagen = (d, n) => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + n); return datum(x); };
export const verschil = (van, tot) => Math.round((new Date(tot + 'T12:00') - new Date(van + 'T12:00')) / 864e5);
export const maandag = (d) => dagen(d, -((new Date(d + 'T12:00').getDay() + 6) % 7));
export const isDatum = (x) => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x);

export function lees(sleutel, anders = null) {
  try { return JSON.parse(localStorage.getItem('leerpad.' + sleutel)) ?? anders; } catch { return anders; }
}
export function bewaar(sleutel, waarde) {
  try {
    if (waarde === null) localStorage.removeItem('leerpad.' + sleutel);
    else localStorage.setItem('leerpad.' + sleutel, JSON.stringify(waarde));
    return true;
  } catch { return false; }
}

let klok;
export function meld(tekst, fout = false) {
  const el = $('#melding');
  el.textContent = tekst;
  el.className = `toast zichtbaar${fout ? ' fout' : ''}`;
  clearTimeout(klok);
  klok = setTimeout(() => { el.className = 'toast'; }, fout ? 6000 : 3000);
}

const ICOON = {
  vandaag: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
  leerpad: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h7"/>',
  samen: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.500"/><path d="M2.500 19a5.500 5.500 0 0 1 11 0M15 14.500a4.500 4.500 0 0 1 6.500 4.500"/>',
  reis: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.500-4.500"/>',
  spel: '<path d="M7 8h10a5 5 0 0 1 4.500 7.200c-.9 2.300-3.500 2.300-4.500.300L16 14H8l-1 1.500c-1 2-3.600 2-4.500-.300A5 5 0 0 1 7 8zM8 10v2.500M6.800 11.200h2.500M16 11.200h.1"/>',
  stickers: '<path d="m12 3.500 2.600 5.300 5.900.900-4.300 4.100 1 5.800L12 16.900l-5.200 2.700 1-5.800L3.500 9.700l5.900-.900z"/>',
  geluid: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
  sluit: '<path d="M6 6l12 12M18 6 6 18"/>',
  terug: '<path d="M14.500 5.500 8 12l6.500 6.500"/>',
  instellingen: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
};
export const icoon = (n) => `<svg class="icoon" viewBox="0 0 24 24" aria-hidden="true">${ICOON[n]}</svg>`;
