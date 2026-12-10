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
};
