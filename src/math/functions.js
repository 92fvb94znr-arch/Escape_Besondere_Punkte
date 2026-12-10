// Alle Spielfunktionen aus dem Rätselhandbuch (Phase 3).
// Kurven im Spiel werden aus genau diesen Funktionen gezeichnet,
// gegen dieselben Werte wird geprüft.

/** R2 – Generalprobe (letzte Nacht), t in Stunden nach 22:00 Uhr, p in hPa */
export const generalprobe = {
  p: t => 0.05 * t ** 4 - (2 / 3) * t ** 3 + 2.8 * t ** 2 - 4.8 * t + 1012,
  dp: t => 0.2 * (t - 2) ** 2 * (t - 6),
  ddp: t => 0.6 * t ** 2 - 4 * t + 5.6,
  dddp: t => 1.2 * t - 4,
  startHour: 22,
  term: 'p(t) = 0,05t⁴ − ⅔t³ + 2,8t² − 4,8t + 1012',
};

/** R3 / Barograph – heutige Druckkurve, t in Stunden nach 23:00 Uhr */
export const heute = {
  p: t => -(1 / 6) * t ** 3 + 1.5 * t ** 2 - 4 * t + 1008,
  dp: t => -0.5 * t ** 2 + 3 * t - 4,
  ddp: t => -t + 3,
  term: 'p(t) = −⅙t³ + 1,5t² − 4t + 1008',
};

/** R1 – vier Druckstreifen (f) und vier Tendenzstreifen (f'), Zeitfenster 0 … 6 h */
export const streifen = {
  druck: {
    A: t => 1000 + t ** 3 / 3 - 3 * t ** 2 + 8 * t,
    B: t => 1005 - 0.5 * (t - 3) ** 2,
    C: t => 1000 - (t - 4) ** 3 / 12,
    D: t => 1000 + 0.5 * (t - 5) ** 2,
  },
  tendenz: {
    1: t => -t + 3,
    2: t => t - 5,
    3: t => t ** 2 - 6 * t + 8,
    4: t => -((t - 4) ** 2) / 4,
  },
  loesung: { A: '3', B: '1', C: '4', D: '2' },
};

/** R4 – Lochkarte: sechs Anwärter mit f\u2032 = 0; Lösung nach dem hinreichenden Kriterium */
export const lochkarte = [
  { reihe: 'f(t) = t³ − 3t', anw: 1, f2: t => 6 * t, loes: 'TIEF' },
  { reihe: 'Generalprobe p(t) (Logbuch)', anw: 2, f2: generalprobe.ddp, loes: 'OFFEN' },
  { reihe: 'f(t) = −t² + 4t', anw: 2, f2: () => -2, loes: 'HOCH' },
  { reihe: 'Generalprobe p(t) (Logbuch)', anw: 6, f2: generalprobe.ddp, loes: 'TIEF' },
  { reihe: 'f(t) = t⁴', anw: 0, f2: t => 12 * t * t, loes: 'OFFEN' },
  { reihe: 'f(t) = t³ − 3t', anw: -1, f2: t => 6 * t, loes: 'HOCH' },
];

/** R5/R6 – Peilsignal, x Drehwinkel im Bogenmaß, eine Umdrehung 0 … 2π */
const AC = Math.acos(-1 / 4);
export const peil = {
  S: x => 2 * Math.sin(x) + Math.sin(2 * x) + 3,
  dS: x => 2 * Math.cos(x) + 2 * Math.cos(2 * x),
  ddS: x => -2 * Math.sin(x) - 4 * Math.sin(2 * x),
  dddS: x => -2 * Math.cos(x) - 8 * Math.cos(2 * x),
  term: 'S(x) = 2 sin x + sin(2x) + 3',
  anwaerter: [{ x: Math.PI / 3, art: 'HOCH' }, { x: Math.PI, art: 'OFFEN' }, { x: 5 * Math.PI / 3, art: 'TIEF' }],
  peilwinkel: Math.PI / 3,
  wendestellen: [{ x: 0, art: 'LR' }, { x: AC, art: 'RL' }, { x: Math.PI, art: 'LR' }, { x: 2 * Math.PI - AC, art: 'RL' }],
  sattel: { x: Math.PI, y: 3 },
};

/** R7 – Windprognose, t in Stunden nach 05:00 Uhr, v in km/h */
export const wind = {
  v: t => 60 * t * t * Math.exp(-0.5 * t),
  dv: t => -30 * t * (t - 4) * Math.exp(-0.5 * t),
  ddv: t => 15 * (t * t - 8 * t + 8) * Math.exp(-0.5 * t),
  dddv: t => -7.5 * (t * t - 12 * t + 24) * Math.exp(-0.5 * t),
  term: 'v(t) = 60t² · e^(−0,5t)',
  startHour: 5,
  anwaerter: [{ x: 0, art: 'TIEF' }, { x: 4, art: 'HOCH' }],
  spitze: { t: 4, v: 960 * Math.exp(-2), uhr: 9 * 60 },
  wendestellen: [4 - 2 * Math.SQRT2, 4 + 2 * Math.SQRT2],
  zunahme: { t: 4 - 2 * Math.SQRT2, uhr: 6 * 60 + 10 },
};

/** Finale – Druckprognose, t in Stunden nach 03:00 Uhr, p in hPa */
const W1 = (9 - 3 * Math.sqrt(3)) / 2, W2 = (9 + 3 * Math.sqrt(3)) / 2;
export const prognose = {
  p: t => 0.002 * t ** 5 - 0.06 * t ** 4 + 0.63 * t ** 3 - 2.43 * t ** 2 + 1005,
  dp: t => 0.01 * t * (t - 6) * (t - 9) ** 2,
  ddp: t => 0.04 * t ** 3 - 0.72 * t ** 2 + 3.78 * t - 4.86,
  dddp: t => 0.12 * t ** 2 - 1.44 * t + 3.78,
  term: 'p(t) = 0,002t⁵ − 0,06t⁴ + 0,63t³ − 2,43t² + 1005',
  startHour: 3,
  // Sachfragen: Punkt, Art, Uhrzeit in Minuten nach Mitternacht
  fragen: [
    { id: 'q1', text: 'Wann war der Luftdruck vor dem Sturm am höchsten?', t: 0, art: 'Hochpunkt', uhr: 180 },
    { id: 'q2', text: 'Wann fällt der Druck am stärksten?', t: W1, art: 'Rechts-links-Wendepunkt', uhr: 294, angabe: true },
    { id: 'q3', text: 'Wann ist das Tief erreicht, und wie tief fällt der Druck?', t: 6, art: 'Tiefpunkt', uhr: 540 },
    { id: 'q4', text: 'Nach dem Tief steigt der Druck. Wann steigt er am stärksten?', t: W2, art: 'Links-rechts-Wendepunkt', uhr: 606 },
    { id: 'q5', text: 'Wann kommt der Anstieg kurz zum Stillstand, ohne dass der Druck wieder fällt?', t: 9, art: 'Sattelpunkt', uhr: 720 },
  ],
};

/** Bonus – Wetterballon h(t) = t³ + b·t² + c·t (h in 100 m, t in 10 min) */
export const ballon = { h: (b, c) => t => t ** 3 + b * t * t + c * t, loesung: { b: -6, c: 12 } };
