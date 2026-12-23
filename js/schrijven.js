// Schrijfvlak: vergelijkt wat je tekent met de echte letter.
const R = 160; // rekenraster
export const FONT = '"Sarabun","Noto Sans Thai Looped","Leelawadee UI",sans-serif';

function letterRaster(tekst) {
  const c = document.createElement('canvas'); c.width = c.height = R;
  const x = c.getContext('2d', { willReadFrequently: true });
  let pt = 120;
  x.font = `400 ${pt}px ${FONT}`;
  const maat = () => { const m = x.measureText(tekst); return { l: m.actualBoundingBoxLeft, r: m.actualBoundingBoxRight, a: m.actualBoundingBoxAscent, d: m.actualBoundingBoxDescent }; };
  let m = maat();
  pt *= Math.min((R * 0.72) / (m.l + m.r), (R * 0.72) / (m.a + m.d));
  x.font = `400 ${pt}px ${FONT}`; m = maat();
  const px = (R - (m.l + m.r)) / 2 + m.l, py = (R - (m.a + m.d)) / 2 + m.a;
  x.fillText(tekst, px, py);
  return { pt, px, py, beeld: x.getImageData(0, 0, R, R).data };
}

// `anderen`: tekens waarmee een tekening uit het hoofd ook vergeleken wordt, zodat จ niet als ก telt.
export function maakVlak(canvas, tekst, voorbeeld, anderen = []) {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const maat = canvas.clientWidth; canvas.width = canvas.height = maat * dpr;
  const x = canvas.getContext('2d');
  const L = letterRaster(tekst);
  const kleur = (n) => getComputedStyle(canvas).getPropertyValue(n).trim();
  let halen = [], bezig = null, spook = voorbeeld;

  function teken() {
    const k = (maat * dpr) / R;
    x.setTransform(k, 0, 0, k, 0, 0);
    x.clearRect(0, 0, R, R);
    if (spook) { x.fillStyle = kleur('--spook'); x.font = `400 ${L.pt}px ${FONT}`; x.fillText(tekst, L.px, L.py); }
    x.strokeStyle = x.fillStyle = kleur('--roze'); x.lineWidth = 5; x.lineCap = x.lineJoin = 'round';
    for (const h of halen) lijn(x, h);
  }
  function lijn(c, h) {
    c.beginPath(); c.moveTo(h[0][0], h[0][1]);
    for (const p of h) c.lineTo(p[0], p[1]);
    if (h.length === 1) c.lineTo(h[0][0] + 0.1, h[0][1]);
    c.stroke();
  }
  const punt = (e) => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * R, ((e.clientY - r.top) / r.height) * R]; };
  canvas.onpointerdown = (e) => { if (bezig) return; e.preventDefault(); canvas.setPointerCapture(e.pointerId); bezig = [punt(e)]; bezig.id = e.pointerId; halen.push(bezig); teken(); };
  canvas.onpointermove = (e) => { if (!bezig || e.pointerId !== bezig.id) return; const tussen = e.getCoalescedEvents?.() || []; for (const q of tussen.length ? tussen : [e]) bezig.push(punt(q)); teken(); };
  canvas.onpointerup = canvas.onpointercancel = (e) => { if (bezig && e.pointerId === bezig.id) bezig = null; };
  teken();

  // Zonder voorbeeld telt de vorm, niet de plek of grootte: schaal de tekening naar de letter.
  function gelijkgetrokken(L) {
    if (spook) return halen;
    let a = R, b = R, c = 0, d = 0;
    for (let i = 0; i < R * R; i++) if (L.beeld[i * 4 + 3] > 100) { const px = i % R, py = (i / R) | 0; a = Math.min(a, px); b = Math.min(b, py); c = Math.max(c, px); d = Math.max(d, py); }
    const p = halen.flat(), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    const u = Math.min(...xs), v = Math.min(...ys), w = Math.max(...xs) - u || 1, h = Math.max(...ys) - v || 1;
    if (Math.max(w, h) < R * 0.15) return halen;
    return halen.map((hl) => hl.map(([X, Y]) => [a + ((X - u) / w) * (c - a), b + ((Y - v) / h) * (d - b)]));
  }

  // dekking: welk deel van de letter is getekend; netheid: welk deel van de lijn ligt op de letter
  function meet(doel, M) {
    const c = document.createElement('canvas'); c.width = c.height = R;
    const q = c.getContext('2d', { willReadFrequently: true });
    q.lineCap = q.lineJoin = 'round';
    const h = gelijkgetrokken(M);
    const inkt = (dikte) => { q.clearRect(0, 0, R, R); q.lineWidth = dikte; h.forEach((l) => lijn(q, l)); return q.getImageData(0, 0, R, R).data; };
    const dik = inkt(17), dun = inkt(3);
    q.clearRect(0, 0, R, R); q.font = `400 ${M.pt}px ${FONT}`; q.lineWidth = 13;
    q.fillText(doel, M.px, M.py); q.strokeText(doel, M.px, M.py);
    const ruim = q.getImageData(0, 0, R, R).data;
    let letter = 0, geraakt = 0, lijnP = 0, raak = 0;
    for (let i = 3; i < dik.length; i += 4) {
      if (M.beeld[i] > 100) { letter++; if (dik[i] > 100) geraakt++; }
      if (dun[i] > 100) { lijnP++; if (ruim[i] > 100) raak++; }
    }
    return { dekking: geraakt / letter, netheid: raak / (lijnP || 1) };
  }

  return {
    wis() { halen = []; teken(); },
    toon() { spook = true; halen = []; teken(); },
    leeg: () => !halen.length,
    score() {
      if (!halen.length) return { goed: false, dekking: 0, netheid: 0 };
      const m = meet(tekst, L), eis = spook ? 0.82 : 0.7;
      let goed = m.dekking >= eis && m.netheid >= eis;
      if (goed && !spook) {
        const som = m.dekking + m.netheid;
        m.lijktOp = anderen.find((a) => { if (a === tekst) return false; const n = meet(a, letterRaster(a)); return n.dekking + n.netheid > som + 0.08; });
        goed = !m.lijktOp;
      }
      return { goed, ...m };
    },
  };
}
