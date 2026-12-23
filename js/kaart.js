// Kaart van Thailand waarop de gezamenlijke sterren de reisroute openen.
import { esc } from './hulp.js';

// Landsgrens in lengte- en breedtegraden, vereenvoudigd (Natural Earth, publiek domein).
const GRENS = '102.58,12.19 101.69,12.65 100.83,12.63 100.98,13.41 100.10,13.41 100.02,12.31 99.48,10.85 99.15,9.96 99.22,9.24 99.87,9.21 100.28,8.30 100.46,7.43 101.02,6.86 101.62,6.74 102.14,6.22 101.81,5.81 101.15,5.69 101.08,6.20 100.26,6.64 100.09,6.46 99.69,6.85 99.52,7.34 98.99,7.91 98.50,8.38 98.34,7.79 98.15,8.35 98.26,8.97 98.55,9.93 99.04,10.96 99.59,11.89 99.20,12.80 99.21,13.27 99.10,13.83 98.43,14.62 98.19,15.12 98.54,15.31 98.90,16.18 98.49,16.84 97.86,17.57 97.38,18.45 97.80,18.63 98.25,19.71 98.96,19.75 99.54,20.19 100.12,20.42 100.55,20.11 100.61,19.51 101.28,19.46 101.04,18.41 101.06,17.51 102.11,18.11 102.41,17.93 103.00,17.96 103.20,18.31 103.96,18.24 104.72,17.43 104.78,16.44 105.59,15.57 105.54,14.72 105.22,14.27 104.28,14.42 102.99,14.23 102.35,13.39';
const S = 20;
const x = (lon) => ((lon - 97) * 0.97 * S).toFixed(1), y = (lat) => ((20.8 - lat) * S).toFixed(1);

// Hoeveel sterren er nodig zijn voor elke halte; de eerste is altijd open.
export const drempel = (i, aantal, doel) => Math.round((doel * i) / Math.max(1, aantal - 1));
export const open = (route, sterren, doel) => route.filter((_, i) => sterren >= drempel(i, route.length, doel)).length;

export function kaartHtml(route, sterren, doel) {
  if (!route.length) return '<p class="melding">Log in bij Instellingen, dan verschijnt hier jullie reisroute.</p>';
  const n = open(route, sterren, doel), punten = route.map((h) => [x(h.lon), y(h.lat)]);
  const volgende = route[n], nodig = volgende ? drempel(n, route.length, doel) - sterren : 0;
  const vorig = drempel(n - 1, route.length, doel), deel = volgende ? (sterren - vorig) / (drempel(n, route.length, doel) - vorig) : 1;
  const lijn = (p) => p.map((q) => q.join(',')).join(' ');
  return `<div class="kaartvak">
    <svg class="landkaart" viewBox="0 0 176 306" role="img" aria-label="Kaart van Thailand, ${n} van ${route.length} plekken open">
      <polygon class="land" points="${GRENS.split(' ').map((p) => { const [a, b] = p.split(',').map(Number); return `${x(a)},${y(b)}`; }).join(' ')}"/>
      <polyline class="route" points="${lijn(punten)}"/><polyline class="route aan" points="${lijn(punten.slice(0, n))}"/>
      ${route.map((h, i) => [h, i]).filter(([h], i, a) => a.findIndex(([q]) => q.lat === h.lat && q.lon === h.lon) === i).map(([, i]) => `<circle cx="${punten[i][0]}" cy="${punten[i][1]}" r="${i === n - 1 ? 6 : 4.5}" class="halte${i < n ? ' open' : ''}${i === n - 1 ? ' hier' : ''}"/>`).join('')}
    </svg>
    <div><p class="sterrental"><strong>${sterren}</strong> sterren samen</p>
    ${volgende ? `<p>Nog ${nodig} tot jullie volgende stop.</p><progress max="1" value="${deel}" aria-label="Voortgang tot de volgende stop"></progress>` : '<p>De hele route is open. Jullie zijn er klaar voor!</p>'}</div></div>
  <ol class="haltes">${route.map((h, i) => (i < n
    ? `<li class="open"><span class="mini" aria-hidden="true">${esc(h.plaatje)}</span><div><strong>${esc(h.naam)}</strong> <span class="th" lang="th">${esc(h.th || '')}</span><p>${esc(h.weetje || '')}</p></div></li>`
    : `<li><span class="mini" aria-hidden="true">🔒</span><div><strong>${i === n ? 'Volgende stop' : 'Nog verborgen'}</strong><p>Opent bij ${drempel(i, route.length, doel)} sterren</p></div></li>`)).join('')}</ol>`;
}
