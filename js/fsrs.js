// Planning van herhalingen volgens het FSRS-model (versie 5, standaardgewichten).
// s = stabiliteit in dagen, d = moeilijkheid 1-10. Cijfer: 1 fout, 2 moeizaam, 3 goed, 4 makkelijk.
const W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];
const klem = (x, a, b) => Math.min(b, Math.max(a, x));
const begin = (c) => klem(W[4] - Math.exp(W[5] * (c - 1)) + 1, 1, 10);
const MAX = 45; // nooit langer wachten, anders zie je een woord voor de reis niet meer terug

export const kans = (s, dagen) => (1 + (19 / 81) * dagen / s) ** -0.5;
export const wacht = (s) => klem(Math.round(s), 1, MAX); // bij 90% kans dat je het nog weet

export function volgende(kaart, cijfer, dagen) {
  if (!kaart) return { s: W[cijfer - 1], d: begin(cijfer) };
  let { s, d } = kaart;
  const nd = klem(W[7] * begin(4) + (1 - W[7]) * (d - W[6] * (cijfer - 3) * (10 - d) / 9), 1, 10);
  if (dagen < 1) s *= Math.exp(W[17] * (cijfer - 3 + W[18]));
  else {
    const r = kans(s, dagen);
    s = cijfer === 1
      ? Math.min(s, W[11] * d ** -W[12] * ((s + 1) ** W[13] - 1) * Math.exp(W[14] * (1 - r)))
      : s * (1 + Math.exp(W[8]) * (11 - d) * s ** -W[9] * (Math.exp(W[10] * (1 - r)) - 1) * (cijfer === 2 ? W[15] : cijfer === 4 ? W[16] : 1));
  }
  return { s: Math.max(0.1, s), d: nd };
}
