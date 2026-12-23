// Inloggen (alleen ouders) en voortgang delen tussen de telefoons. Zonder internet blijft alles werken.
import { lees, bewaar, isDatum } from './hulp.js';
import * as opslag from './opslag.js';

const { url, key } = window.LP_CONFIG;
let sessie = lees('sessie');
export const ingelogd = () => !!sessie?.refresh;
export const mijnMail = () => sessie?.mail || '';

function zetSessie(j) {
  sessie = j && { token: j.access_token, refresh: j.refresh_token, tot: Date.now() + (Number(j.expires_in) || 3600) * 1000, id: j.user.id, mail: j.user.email };
  bewaar('sessie', sessie);
}
async function vraag(pad, { method = 'GET', body, headers = {}, token } = {}) {
  const h = { apikey: key, ...headers };
  if (body !== undefined) h['Content-Type'] = 'application/json';
  if (token) h.Authorization = 'Bearer ' + token;
  let res;
  try { res = await fetch(url + pad, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) }); } catch { throw Object.assign(new Error('Geen internetverbinding.'), { offline: true }); }
  const tekst = await res.text();
  let data = null;
  try { data = tekst ? JSON.parse(tekst) : null; } catch { /* geen json */ }
  if (!res.ok) throw Object.assign(new Error(data?.msg || data?.message || data?.fout || `Er ging iets mis (${res.status}).`), { status: res.status, code: data?.error_code || data?.code });
  return data;
}
let vernieuwen = null;
async function token() {
  if (!sessie) throw new Error('Log eerst in.');
  if (sessie.tot - Date.now() > 60000) return sessie.token;
  vernieuwen ??= vraag('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: sessie.refresh } }).then(zetSessie)
    .catch((e) => { if (e.status >= 400 && e.status < 500 && e.status !== 429) { zetSessie(null); e.message = 'Log opnieuw in om te delen.'; } throw e; })
    .finally(() => { vernieuwen = null; });
  await vernieuwen;
  return sessie.token;
}
export async function inloggen(mail, wachtwoord) {
  try { zetSessie(await vraag('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: mail, password: wachtwoord } })); } catch (e) {
    if (e.code === 'invalid_credentials') e.message = 'E-mailadres of wachtwoord klopt niet.';
    else if (e.status === 429) e.message = 'Te vaak geprobeerd. Wacht een paar minuten.';
    throw e;
  }
  const lid = await vraag('/rest/v1/rpc/gp_ben_lid', { method: 'POST', body: {}, token: await token() }).catch(() => null);
  if (lid === false) { zetSessie(null); throw new Error('Dit account hoort niet bij het gezin.'); }
}
export async function uitloggen() {
  try { await vraag('/auth/v1/logout?scope=local', { method: 'POST', token: await token() }); } catch { /* lokaal uitloggen is genoeg */ }
  zetSessie(null); bewaar('gezien', null);
}
const haal = async (tabel, filter) => vraag(`/rest/v1/${tabel}?${filter}`, { token: await token() });
const stuur = async (tabel, body, dubbel, op = 'id') => vraag(`/rest/v1/${tabel}?on_conflict=${op}`, { method: 'POST', body, headers: { Prefer: `return=minimal,resolution=${dubbel}-duplicates` }, token: await token() });

/* ---------- samenvoegen ---------- */
let bezig = null, nogEens = false;
export let laatste = lees('laatsteSync', 0);
export function sync() {
  if (!ingelogd()) return Promise.resolve(false);
  if (bezig) { nogEens = true; return bezig; }
  bezig = (async () => { do { nogEens = false; await eenKeer(); } while (nogEens); return true; })().finally(() => { bezig = null; });
  return bezig;
}
async function eenKeer() {
  let anders = false;
  // Profielen: wat hier gewijzigd is gaat eerst naar boven, daarna geldt de gedeelde lijst.
  const vuil = opslag.profielen.filter((p) => p.vuil);
  if (vuil.length) {
    await stuur('lp_profielen', vuil.map(({ id, naam, soort, vorm, plaatje, volgorde, inst, weg }) => ({ id, naam, soort, vorm, plaatje, volgorde, inst, weg, gewijzigd: new Date().toISOString() })), 'merge');
  }
  const vers = (await haal('lp_profielen', 'select=id,naam,soort,vorm,plaatje,volgorde,inst,weg&order=volgorde'));
  const ondertussen = opslag.profielen.filter((p) => p.vuil && !vuil.includes(p));
  const lijst = [...vers.filter((p) => !ondertussen.some((o) => o.id === p.id)), ...ondertussen];
  if (JSON.stringify(lijst) !== JSON.stringify(opslag.profielen)) { opslag.zetProfielen(lijst); anders = true; }

  const [g] = await haal('lp_gezin', 'select=vertrek,doel,route');
  if (g) {
    if (opslag.gezin.vuil) {
      const vertrek = isDatum(opslag.gezin.vertrek) ? opslag.gezin.vertrek : null;
      await vraag('/rest/v1/lp_gezin?een=eq.1', { method: 'PATCH', body: { vertrek }, token: await token() });
      g.vertrek = vertrek;
    }
    const nieuw = { vertrek: g.vertrek || '', doel: g.doel, route: g.route, vuil: false };
    if (JSON.stringify({ ...opslag.gezin, ...nieuw }) !== JSON.stringify(opslag.gezin)) { opslag.zetGezin(nieuw); anders = true; }
  }

  // Voortgang: alleen toevoegen, dus er kan niets botsen.
  const bekend = new Set(lijst.map((p) => p.id));
  const op = opslag.ongezonden().filter((x) => bekend.has(x.p));
  for (let i = 0; i < op.length; i += 500) {
    const deel = op.slice(i, i + 500);
    await stuur('lp_gebeurtenis', deel.map((x) => ({ id: x.id, profiel: x.p, op: new Date(x.op).toISOString(), soort: x.s, sleutel: x.k, waarde: x.w })), 'ignore');
    deel.forEach((x) => { x.n = 0; });
    await opslag.schrijf(deel);
  }
  // Met wat overlap ophalen: twee telefoons kunnen tegelijk hebben geschreven.
  let vanaf = Math.max(0, lees('gezien', 0) - 500);
  for (;;) {
    const r = await haal('lp_gebeurtenis', `select=id,profiel,op,soort,sleutel,waarde,nr&nr=gt.${vanaf}&order=nr&limit=1000`);
    const voor = opslag.aantal();
    await opslag.schrijf(r.map((x) => ({ id: x.id, p: x.profiel, op: Date.parse(x.op), s: x.soort, k: x.sleutel, w: x.waarde, n: 0 })), true);
    if (opslag.aantal() !== voor) anders = true;
    if (r.length) { vanaf = r.at(-1).nr; bewaar('gezien', vanaf); }
    if (r.length < 1000) break;
  }
  laatste = Date.now(); bewaar('laatsteSync', laatste);
  if (anders) document.dispatchEvent(new Event('binnen'));
}
let klok;
export const straks = () => { clearTimeout(klok); klok = setTimeout(() => sync().catch(() => {}), 2500); };

/* ---------- dagelijkse melding ---------- */
export const kanMelden = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const abonnement = async () => (await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription()) || null;
const server = async (body) => vraag('/functions/v1/leerpad-melden', { method: 'POST', body, token: await token() });
export async function meldStand() {
  const sub = kanMelden() && ingelogd() && await abonnement();
  if (!sub) return null;
  return (await haal('lp_push', `select=profiel,tijd&endpoint=eq.${encodeURIComponent(sub.endpoint)}`))[0] || null;
}
export async function meldAan(profiel, tijd) {
  if (await Notification.requestPermission() !== 'granted') throw new Error('Meldingen staan uit voor deze app. Zet ze aan in de instellingen van je telefoon.');
  const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, f) => setTimeout(() => f(new Error('De app is nog niet klaar. Open hem opnieuw en probeer het nog eens.')), 8000))]);
  const { publiek } = await server({ vraag: 'sleutel' });
  const sleutel = Uint8Array.from(atob(publiek.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: sleutel });
  const j = sub.toJSON();
  await stuur('lp_push', { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, profiel, tijd, laatst: null }, 'merge', 'endpoint');
  await server({ vraag: 'test', endpoint: j.endpoint });
}
export async function meldAf() {
  const sub = await abonnement();
  if (!sub) return;
  await vraag(`/rest/v1/lp_push?endpoint=eq.${encodeURIComponent(sub.endpoint)}`, { method: 'DELETE', token: await token() });
  await sub.unsubscribe();
}
