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
