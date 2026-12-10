// Merkkarten als Lückentexte (Texte aus dem Rätselhandbuch, Phase 3).
// parts: Text und Lücken im Wechsel; gaps: richtige Wörter in Lückenreihenfolge.
export const CARDS = {
  K1: {
    title: 'f′ = 0 reicht nicht',
    parts: [
      'An Extrempunkten ist der ', 0, ' der Funktion gleich ', 1, '. Deshalb setzt man ', 2,
      '. Die Lösungen heißen ', 3, '. Nicht jeder Anwärter ist eine Extremstelle: Bei t = 2 bleibt der Anstieg links und rechts ',
      4, '. f′(xₑ) = 0 ist nur ein ', 5, ' Kriterium.',
    ],
    gaps: ['Anstieg', '0', 'f′(x) = 0', 'Anwärter', 'negativ', 'notwendiges'],
    words: ['Anstieg', '0', 'f′(x) = 0', 'Anwärter', 'negativ', 'positiv', 'notwendiges', 'hinreichendes', 'Funktionswert'],
  },
  K2: {
    title: 'Die zweite Ableitung',
    parts: ['Leitet man die ', 0, ' f\u2032 noch einmal ab, erhält man die ', 1, '. Sie beschreibt den ', 2, ' von f\u2032. Wo f\u2032 einen Hochpunkt hat, ist f\u2033 = ', 3, '.'],
    gaps: ['1. Ableitung', '2. Ableitung f\u2033', 'Anstieg', '0'],
    words: ['1. Ableitung', '2. Ableitung f\u2033', 'Anstieg', '0', 'Funktionswert', 'Nullstelle'],
  },
  K3: {
    title: 'Hoch- und Tiefpunkt',
    parts: [0, ' Kriterium für Extremstellen: f\u2032(x\u2091) = 0. ', 1, ' Kriterium: x\u2091 in ', 2, ' einsetzen. f\u2033(x\u2091) ', 3, ' \u21d2 Maximum, f\u2033(x\u2091) ', 4, ' \u21d2 Minimum. Ist f\u2033(x\u2091) = 0, ', 5, ' dieses Kriterium nicht.'],
    gaps: ['Notwendiges', 'Hinreichendes', 'f\u2033', '< 0', '> 0', 'entscheidet'],
    words: ['Notwendiges', 'Hinreichendes', 'f\u2033', 'f', '< 0', '> 0', 'entscheidet'],
  },
  K4: {
    title: 'Wendepunkt',
    parts: ['An Wendepunkten ist der Anstieg der Funktion am ', 0, '; die 1. Ableitung hat dort ein ', 1, ', die 2. Ableitung eine ', 2, '. Notwendiges Kriterium: ', 3, '. Hinreichendes Kriterium: ', 4, '. f\u2034(x_W) > 0 \u21d2 ', 5, '-Wendestelle, f\u2034(x_W) < 0 \u21d2 ', 6, '-Wendestelle.'],
    gaps: ['steilsten', 'Extremum', 'Nullstelle', 'f\u2033(x_W) = 0', 'f\u2034(x_W) \u2260 0', 'Rechts-links', 'Links-rechts'],
    words: ['steilsten', 'flachsten', 'Extremum', 'Nullstelle', 'f\u2033(x_W) = 0', 'f\u2034(x_W) \u2260 0', 'Rechts-links', 'Links-rechts'],
  },
  K5: {
    title: 'Sattelpunkt',
    parts: ['Ein Sattelpunkt ist ein ', 0, ' mit ', 1, ' Tangente. An einer Sattelstelle gilt f\u2032(x) = ', 2, ', f\u2033(x) = 0 und f\u2034(x) ', 3, '.'],
    gaps: ['Wendepunkt', 'waagerechter', '0', '\u2260 0'],
    words: ['Wendepunkt', 'Hochpunkt', 'waagerechter', 'senkrechter', '0', '\u2260 0'],
    nachtrag: 'Generalprobe, t = 2: p\u2032(2) = 0, p\u2033(2) = 0, p\u2034(2) = \u22121,6 \u2260 0 \u21d2 Sattelpunkt um Mitternacht. Deshalb fiel der Druck danach weiter.',
  },
};
