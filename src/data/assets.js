// Vorhandene Mediendateien. Neue Bilder/Audios unter assets/ ablegen und hier eintragen
// (IDs aus Phase 2, z. B. 'V1' für assets/audio/V1.mp3, 'H1' für assets/img/H1.webp).
// Nicht eingetragene Dateien werden nicht angefragt; stattdessen erscheinen
// gezeichnete Platzhalter bzw. erzeugte Klänge und Untertitel.
export const AUDIO_FILES = ['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7', 'V8', 'V9', 'V10', 'V11', 'V12', 'V13', 'V14', 'V15', 'music'];

// Funksprüche (ElevenLabs, Stimme „Irene“, Modell eleven_v4): Beginn jeder Untertitelzeile in Sekunden,
// aus den Wortzeiten der Aufnahme. V9–V15 sind die Hinweise der Stufe 1 zu R1–R7 (ohne Untertitel).
export const VOICE_TIMING = {
  V1: [0, 4.8, 10.88, 16.72],
  V2: [0, 3.53, 9.61],
  V3: [0, 4.33],
  V4: [0, 4.53],
  V5: [0, 3.33, 9.54],
  V6: [0, 4.97],
  V7: [0, 4.97],
  V8: [0, 6.13, 11.81],
};
// Geräusche (ElevenLabs Sound Effects, geschnitten und normalisiert) unter assets/sfx/<ID>.mp3.
// In der gebündelten Fassung stecken sie direkt in index.html, damit sie auch per Doppelklick laufen.
export const SFX_FILES = ['radio', 'static', 'radio_lost', 'wind', 'gust', 'pickup', 'right', 'wrong', 'card', 'door', 'ratchet', 'shutter', 'chime4'];
export const IMAGE_FILES = [];
