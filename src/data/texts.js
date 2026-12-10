// Alle Texte an einer Stelle. Sprachaufnahmen (V…) haben denselben Text als Untertitel.
export const T = {
  titel: 'Sturmwarnung',
  untertitel: 'Die letzte Messung',

  // Prolog V1 – Funkspruch Dr. Brandt (gestört)
  V1: [
    'Hier Brandt … hörst du mich? … Ich sitze im Tal fest, die Straße ist zu.',
    'Ein Orkan zieht auf. Unten an der Seilbahn sind Leute, und morgen früh wollen Wintersportler hinauf.',
    'Die Warnung muss vom Sturmlicht kommen. Ich habe es verriegelt, damit niemand aus Versehen Alarm auslöst.',
    'Die Instrumente sagen dir alles, wenn du sie lesen kannst. Fang in der Wachstube an. Das Logbuch …',
    '… [Rauschen]',
  ],
  V2: [
    'Brandt hier … Du hast den Schrank auf? Gut.',
    'Die letzte Nacht war die Generalprobe. Heute zeichnet der Barograph dasselbe Muster, nur stärker.',
    'Um Mitternacht stand der Druck kurz still, und doch fiel er weiter. Merk dir das.',
  ],

  objekte: {
    W1: 'Streifenstapel',
    W2: 'Leuchttisch',
    W3: 'Schreibtischschublade',
    W4: 'Stationslogbuch',
    W5: 'Wandschrank mit Zeitschloss',
    W6: 'Barograph',
    W7: 'Schlüssel „INSTR.“',
    W8: 'Tür zur Instrumentenkammer',
  },

  W1_info: 'Du sammelst die acht Schreibstreifen auf und legst sie auf den Leuchttisch.',
  W2_leer: 'Ein Leuchttisch zum Vergleichen von Schreibstreifen. Noch liegt nichts darauf.',
  W3_zu: 'Statt eines Schlüssellochs hat die Schublade vier Messingschlitze. Darüber steht: „Nur passende Paare.“',
  W3_leer: 'Die Schublade ist leer.',
  W4_genommen: 'Du nimmst das Stationslogbuch an dich.',
  W5_ohne_logbuch: 'Ein Zeitschloss. Zu welcher Stunde es öffnet, weißt du noch nicht. Vielleicht steht etwas im Logbuch der Station.',

  R1: {
    titel: 'Die vertauschten Schreibstreifen',
    auftrag: 'Lege jeden Tendenzstreifen unter den Druckstreifen, zu dem er gehört. Antippen, dann einen freien Platz antippen.',
    pruefen: 'Schublade öffnen',
    richtig: 'Die vier Schlitze rasten nacheinander ein. Die Schublade springt auf.',
    falsch: 'Die Schublade klemmt. Mindestens ein Paar passt nicht.',
    hints: [
      { quelle: 'Funkspruch', text: 'Die Tendenz sagt nur, ob der Druck steigt oder fällt, nicht wie hoch er ist.' },
      { quelle: 'Stationshandbuch', text: 'Steigt die Druckkurve, liegt die Tendenz über null; fällt sie, darunter. An waagerechten Stellen ist die Tendenz null.' },
      { quelle: 'Zettel im Logbuch', text: 'Streifen B gehört zu Tendenzstreifen 1.' },
    ],
  },

  W6_info: 'Der Barograph zeichnet den heutigen Druck. Die violette Feder sinkt langsam. Daneben ein Zettel: „Tendenz rechts und links ansehen. – I. B.“',
  W5_offen_leer: 'Der Schrank ist leer.',
  W8_zu: 'Abgeschlossen. Auf dem Emailleschild steht „INSTRUMENTE“.',
  W8_auf: 'Der Schlüssel dreht sich schwer. Die Tür springt auf.',
  W8_falscherGegenstand: 'Das passt hier nicht.',
  W7_genommen: 'Du nimmst den Schlüssel an dich.',

  R2: {
    titel: 'Das Zeitschloss',
    auftrag: 'Stelle die Uhr auf den Zeitpunkt, zu dem der Luftdruck in der letzten Nacht am tiefsten war.',
    logbuch_notiz: 'Letzte Nacht war die Generalprobe. Der Schrank öffnet zur Stunde des tiefsten Drucks. – I. B.',
    einheiten: 'p in hPa, t in Stunden nach 22:00 Uhr',
    pruefen: 'Griff drehen',
    richtig: 'Das Uhrwerk schlägt viermal. Mit einem Klacken springt die Schranktür auf.',
    sattel: 'Der Zeiger springt zurück. Um Mitternacht stand das Barometer still. Aber danach fiel es weiter …',
    bezug: 'Der Zeiger springt zurück. Das Logbuch zählt die Stunden ab 22 Uhr.',
    falsch: 'Das Uhrwerk rastet nicht ein.',
    hints: [
      { quelle: 'Funkspruch', text: 'Wo der Druck am tiefsten ist, steht die Tendenz still. Aber schau dir an, was sie davor und danach macht.' },
      { quelle: 'Stationshandbuch', text: 'Leite p ab und setze p′(t) = 0. Prüfe jeden Anwärter am Streifen.' },
      { quelle: 'Zettel im Logbuch', text: 'Anwärter: t = 2 und t = 6. t zählt ab 22:00 Uhr.' },
    ],
  },

  hinweis_keiner: 'Gerade gibt es keinen Funkkontakt zu diesem Gegenstand.',
  hinweis_warten: s => `Der nächste Hinweis ist nach einem weiteren Versuch oder in ${s} verfügbar.`,
  karte_neu: 'Neue Merkkarte im Notizbuch – fülle die Lücken aus.',
  karte_richtig: 'Die Merkkarte ist vollständig und eingeheftet.',
  karte_falsch: n => n === 1 ? 'Ein Wort passt noch nicht. Es fällt zurück in die Auswahl.' : `${n} Wörter passen noch nicht. Sie fallen zurück in die Auswahl.`,

  ende_prototyp_titel: 'Instrumentenkammer',
  ende_prototyp: 'Drei Trommelschreiber, der dritte ohne Schild. Auf der Kreidetafel: „Wie ändert sich die Tendenz?“\n\nHier endet der Prototyp. Die Instrumentenkammer folgt in Phase 5.',

  spielstand_alt: 'Der gespeicherte Spielstand stammt aus einer anderen Version und kann nicht geladen werden.',
  code_ungueltig: 'Dieser Code ist ungültig. Bitte prüfe die Schreibweise.',
  neustart_frage: 'Wirklich neu beginnen? Der bisherige Fortschritt geht verloren.',
  drehen: 'Bitte das Gerät ins Querformat drehen.',
};
