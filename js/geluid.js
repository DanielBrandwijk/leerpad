// Uitspraak via de Thaise stem van de telefoon; toonmelodie via een eigen geluidje.
import { TONEN } from './cursus/thais-schrift.js';
import { inst } from './opslag.js';

const synth = window.speechSynthesis;
let stemmen = [];
const zoek = () => {
  stemmen = (synth?.getVoices() || []).filter((x) => /^th([-_]|$)/i.test(x.lang)).sort((a, b) => b.localService - a.localService);
};
zoek();
synth?.addEventListener?.('voiceschanged', () => { const n = stemmen.length; zoek(); if (n !== stemmen.length) document.dispatchEvent(new Event('stem')); });

export const heeftStem = () => stemmen.length > 0;
// ander: de tegenspeler in een rollenspel klinkt net iets anders
export function zeg(tekst, { traag = false, ander = false } = {}) {
  if (!heeftStem()) return Promise.resolve(false);
  synth.cancel();
  const u = new SpeechSynthesisUtterance(tekst);
  u.voice = (ander && stemmen.filter((s) => s.localService === stemmen[0].localService)[1]) || stemmen[0];
  u.lang = 'th-TH';
  u.rate = traag ? 0.5 : inst().tempo;
  if (ander) u.pitch = 0.8;
  return new Promise((ok) => { u.onend = u.onerror = () => ok(true); setTimeout(() => ok(true), 12000); synth.speak(u); });
}
export const stil = () => synth?.cancel();

let ctx;
function klink(f, duur, type = 'triangle', begin = 0, sterkte = 0.5) {
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume();
  const t = ctx.currentTime + 0.03 + begin, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f[0], t);
  f.slice(1).forEach((h, i) => o.frequency.linearRampToValueAtTime(h, t + (duur * (i + 1)) / (f.length - 1)));
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(sterkte, t + Math.min(0.05, duur / 4));
  g.gain.setValueAtTime(sterkte, t + duur * 0.8);
  g.gain.linearRampToValueAtTime(0, t + duur);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + duur + 0.05);
}
export const neurie = (toon) => klink(TONEN[toon].f, 0.65);
export const ting = () => { klink([660, 660], 0.09, 'sine', 0, 0.15); klink([880, 880], 0.16, 'sine', 0.09, 0.15); };
