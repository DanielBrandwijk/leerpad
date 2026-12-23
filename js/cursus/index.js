// Alle cursussen. Een nieuwe cursus: maak een bestand met dezelfde vorm als thais.js en zet hem in deze lijst.
import thais from './thais.js';

export const CURSUSSEN = [thais];
export const ITEM = Object.assign({}, ...CURSUSSEN.map((c) => c.items));
export const LESSEN = CURSUSSEN.flatMap((c) => [...c.weken.flatMap((w) => w.lessen), ...(c.schrift || [])]);
export const LES = Object.fromEntries(LESSEN.map((l) => [l.id, l]));
