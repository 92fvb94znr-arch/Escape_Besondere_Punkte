// Spielstand: ein einziges Objekt, vollständig speicherbar.
export const VERSION = 1;

export function newState() {
  return {
    version: VERSION,
    room: 'wachstube',
    inventory: ['W4'],          // Prototyp: Logbuch liegt bereits im Inventar (R1 folgt in Phase 5)
    selected: null,             // ausgewählter Inventargegenstand (wird nicht gespeichert)
    solved: {},
    flags: {},
    cards: {},                  // K1: true, sobald korrekt ausgefüllt
    cardDraft: {},              // Zwischenstand von Lückentexten
    answers: {},                // drei Angaben der Sturmwarnung
    hints: {},                  // { R2: { level, at, attemptsAt } }
    attempts: {},
    clock: '23:00',
    settings: { music: 0.6, sfx: 0.8, voice: 1, subtitles: true },
    prologSeen: false,
    playSeconds: 0,
    startedAt: Date.now(),
  };
}

const listeners = new Set();
export const store = {
  s: newState(),
  set(mutator) { mutator(this.s); listeners.forEach(fn => fn(this.s)); },
  replace(next) { this.s = next; listeners.forEach(fn => fn(this.s)); },
  on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};
