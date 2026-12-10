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
};
