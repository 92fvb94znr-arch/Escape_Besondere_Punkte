# Sturmwarnung – Anleitung für Lehrkräfte

Mathe-Escape-Game für den Grundkurs Klasse 11: besondere Punkte (Extrem-, Wende-, Sattelpunkte), Einführung von f″ und f‴.
Einzelspiel, etwa 90 Minuten, Computer oder iPad im Querformat, ClassPad erlaubt.

## Starten

| Weg | Wann | Wie |
| --- | --- | --- |
| Link (Artifact auf claude.ai) | Ausprobieren, Weitergeben nach Freigabe | Link öffnen, „Dienst antreten“ |
| Webserver / GitHub Pages | Unterricht mit Internet | Inhalt von `dist/` hochladen (oder Workflow „Pages veröffentlichen“), Adresse an die Klasse |
| Offline-Datei | Kein Internet | `npm run zip` erzeugt `sturmwarnung-offline.zip`; entpacken, `index.html` öffnen |

Auf einem Webserver speichert sich das Spiel beim ersten Aufruf und läuft danach auch ohne Netz weiter.
Auf dem iPad kann es über „Teilen → Zum Home-Bildschirm“ wie eine App abgelegt werden.

## Bedienung für Schülerinnen und Schüler

- **Gegenstände** im Raum antippen. Auf dem iPad zeigt das erste Antippen den Namen, das zweite löst aus.
- **Lupe** (unten links): zeigt kurz alle anklickbaren Stellen.
- **Tablett** (unten Mitte): Inventar. Gegenstand antippen, dann das Ziel antippen.
- **Notizbuch**: Merkkarten (Lückentexte), Sturmwarnung, Grundriss (Raumwechsel), Einstellungen mit Spielstand-Code.
- **Funk** (unten rechts): drei Hinweisstufen je Rätsel. Stufe 2 und 3 werden nach einem weiteren Fehlversuch oder nach 2 bzw. 3 Minuten frei.
- **Stationsuhr** und drei Lampen oben rechts: Fortschritt.

## Ablauf

| Raum | Rätsel | Inhalt |
| --- | --- | --- |
| Wachstube | R1, R2 | f und f′ zuordnen; f′ = 0 reicht nicht (Sattelstelle) |
| Instrumentenkammer | R3, R4 | f″ einführen; hinreichendes Kriterium für Extrema |
| Funkraum | R5, R6 | Extremum einer trigonometrischen Funktion (Bogenmaß!); Wendepunkt, f‴, Sattelpunkt |
| Messplattform | R7 | Hochpunkt und Wendepunkt einer Funktion mit e-Funktion |
| Sturmlicht-Turm | Finale | alle besonderen Punkte einer Druckprognose als Sachfragen; Warnformular |
| Epilog | Protokoll, Bonus | Abschlussprotokoll zum Drucken; Zusatzaufgabe Wetterballon |

Alle Aufgaben, Lösungen und Hilfen stehen im Rätselhandbuch (Phase 3).

## Spielstand

- Wird automatisch im Browser gespeichert (nach jedem Rätsel, Raumwechsel und jeder Merkkarte).
- Beim nächsten Öffnen: „Fortsetzen“ oder „Neues Spiel“ (mit Sicherheitsabfrage).
- **Spielstand-Code** (Notizbuch → Einstellungen, z. B. `SW-ABCDEFGHJK`): auf einem anderen Gerät beim Start eingeben. Wichtig bei privatem Surfen oder gelöschtem Browserverlauf.

## Lehrkraft-Modus

Adresse mit `?lehrkraft` aufrufen (im Artifact: `#lehrkraft` an den Link hängen), dann „Lehrkraft-Modus“, Kennwort **Hoher Kamm**.
Damit startet das Spiel am Anfang jedes Raums, alle vorherigen Rätsel gelten als gelöst. Gedacht zum Testen und für Schüler mit technischen Problemen.
Das Kennwort steht im Quelltext und ist nur ein Schutz gegen zufälliges Öffnen.

## Bilder und Audios einbinden

Dateien mit den IDs aus Phase 2 ablegen und in `src/data/assets.js` eintragen, danach `npm run build`:

- Bilder: `assets/img/H1.webp` … `H6.webp`, Overlays `O1.webp`, `O2.webp` (1920 × 1080)
- Audios: `assets/audio/V1.mp3` … `V8.mp3`, `MU1.mp3` … (Sprachaufnahmen haben immer Untertitel)

Fehlende Dateien werden durch gezeichnete Platzhalter und erzeugte Klänge ersetzt.
Hinweis: Echte Bilder und Audios liegen dann als eigene Dateien neben `index.html` und müssen mit hochgeladen bzw. ins ZIP gepackt werden.

## Bekannte Einschränkungen

- Getestet automatisch in Chromium (Desktop- und iPad-Größe mit Touch-Emulation). Ein echtes iPad mit Safari ist **nicht** getestet.
- Lösungen lassen sich im Quelltext finden; der Code ist nur verkleinert. Ohne Server ist das nicht vollständig zu verhindern.
- Grafiken sind gezeichnete Platzhalter, Ton ist erzeugt (Wind, Klicks, Glocke, Funkrauschen); Musik und Sprachaufnahmen fehlen noch.
- Das Bonusrätsel öffnet sich als Ansicht über dem Epilog, nicht auf der Messplattform.
- Falsche Eingaben werden je Rätsel gezählt (Abschlussprotokoll), aber nicht einzeln protokolliert.
- Drucken des Abschlussprotokolls ist im eingebetteten Artifact gesperrt; dafür das Spiel direkt im Browser öffnen.

## Für Entwickler

`npm test` (Mathematik, Spielstand), `python3 tests/e2e/play.py` (Durchspielen, Offline, Lehrkraft-Modus), `npm run build`, `npm run zip`.
