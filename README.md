# Sturmwarnung – Die letzte Messung

Browserbasiertes Mathe-Escape-Game für den Grundkurs Mathematik Klasse 11 (Gymnasium Sachsen):
besondere Punkte mithilfe der Ableitung (Extrem-, Wende- und Sattelpunkte), Einführung von f'' und f'''.

**Stand:** Phase 5 abgeschlossen – vollständig spielbar (fünf Räume, sieben Rätsel, Finale, Epilog, Bonus). Anleitung für Lehrkräfte: [docs/ANLEITUNG.md](docs/ANLEITUNG.md).

## Starten

- **Mit Server (Entwicklung):** `npm run serve`, dann http://localhost:8080 öffnen.
- **Ohne Server:** `npm run build` erzeugt `dist/index.html` – diese eine Datei läuft auch per Doppelklick.

## Tests

- `npm test` – Mathematik (Parser, Prüfregeln, Funktionen, Merkkarten, Spielstand-Code)
- `python3 tests/e2e/play.py` – komplettes Durchspielen mit Playwright/Chromium auf Desktop- und iPad-Größe (Touch-Emulation), dazu Offline-Betrieb und Lehrkraft-Modus; Screenshots in `tests/e2e/shots/`
- `npm run zip` – Offline-Paket `sturmwarnung-offline.zip`

## Struktur

Siehe Architekturdokument (Phase 4.1). Kurz: `src/math` (Mathematik ohne Oberfläche), `src/data` (Texte, Räume, Merkkarten),
`src/engine` (Spielmechanik), `src/puzzles` (je Rätsel eine Datei), `src/ui` (Stile, gezeichnete Platzhalter).

## Bilder und Audios

Dateien mit den IDs aus Phase 2 in `assets/img` (z. B. `H1.webp`) bzw. `assets/audio` (z. B. `V1.mp3`) ablegen und in
`src/data/assets.js` eintragen. Fehlende Dateien werden durch gezeichnete Platzhalter, erzeugte Klänge und Untertitel ersetzt.
