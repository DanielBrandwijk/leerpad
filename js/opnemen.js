// Je eigen uitspraak opnemen en terugluisteren. De opname blijft in het geheugen en verlaat het toestel niet.
let opnemer, stroom, adres, klok;
export const kanOpnemen = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
export const bezig = () => opnemer?.state === 'recording';
export const heeftOpname = () => !!adres;

export function vergeet() {
  clearTimeout(klok);
  if (bezig()) { opnemer.onstop = null; opnemer.stop(); }
  stroom?.getTracks().forEach((t) => t.stop()); stroom = null;
  if (adres) URL.revokeObjectURL(adres);
  adres = null;
}
// klaar wordt aangeroepen als de opname stopt (door de knop, of vanzelf na 8 seconden)
export async function begin(klaar) {
  vergeet();
  stroom = await navigator.mediaDevices.getUserMedia({ audio: true });
  const deze = stroom, stukken = [];
  opnemer = new MediaRecorder(stroom);
  opnemer.ondataavailable = (e) => { if (e.data.size) stukken.push(e.data); };
  opnemer.onstop = () => {
    clearTimeout(klok);
    deze.getTracks().forEach((t) => t.stop());
    adres = URL.createObjectURL(new Blob(stukken, { type: opnemer.mimeType }));
    klaar();
  };
  opnemer.start();
  klok = setTimeout(stop, 8000);
}
export function stop() { if (bezig()) opnemer.stop(); }
export function speelAf() {
  if (!adres) return Promise.resolve();
  const a = new Audio(adres);
  return new Promise((ok) => { a.onended = a.onerror = ok; a.play().catch(ok); });
}
