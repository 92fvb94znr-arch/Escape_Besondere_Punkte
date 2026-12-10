// Speichern im Browser und Spielstand-Code für den Gerätewechsel.
import { VERSION, newState } from './state.js';

const KEY = 'sturmwarnung.v1';

function storage() {
  try { const ls = window.localStorage; ls.setItem('__t', '1'); ls.removeItem('__t'); return ls; }
  catch { return null; } // z. B. privates Surfen mit gesperrtem Speicher
}

export function canSave() { return !!storage(); }

export function save(state) {
  const ls = storage(); if (!ls) return false;
  const { selected, ...rest } = state;
  try { ls.setItem(KEY, JSON.stringify(rest)); return true; } catch { return false; }
}

/** Liefert { state } oder { error: 'alt' | 'kaputt' } oder null (kein Spielstand). */
export function load() {
  const ls = storage(); if (!ls) return null;
  const raw = ls.getItem(KEY); if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return { error: 'kaputt' };
    if (data.version !== VERSION) return { error: 'alt' };
    const base = newState();
    // nur bekannte Felder übernehmen, fehlende mit Standardwerten auffüllen
    for (const k of Object.keys(base)) if (k in data) base[k] = data[k];
    if (!Array.isArray(base.inventory)) return { error: 'kaputt' };
    base.selected = null;
    return { state: base };
  } catch { return { error: 'kaputt' }; }
}

export function clear() { const ls = storage(); if (ls) ls.removeItem(KEY); }

// ---- Spielstand-Code ------------------------------------------------------
// Bits für Fortschritt; Reihenfolge darf sich nie ändern (nur hinten anhängen).
const BITS = ['R2', 'K1', 'W7', 'doorW8', 'kammer', 'prolog', 'R1', 'strips', 'logbook', 'i3', 'slot', 'R3', 'K2', 'r4s1', 'K3', 'R4',
  'funk', 'r5s1', 'R5', 'i9', 'r6s1', 'r6slot', 'K4', 'r6s2', 'R6', 'K5',
  'platt', 'v6', 'R7', 'm4', 'doorM5',
  'turm', 'q1', 'q2', 'q3', 'q4', 'q5', 'warn', 'sent', 'bonus'];
const ROOMS = ['wachstube', 'instrumentenkammer', 'funkraum', 'plattform', 'turm', 'epilog'];
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // ohne 0/O, 1/I
const N = Math.ceil((40 + 3) / 5);                  // Zeichen für 40 Fortschritts-Bits + 3 Bit Raum

function bitsOf(s) {
  const has = {
    R2: !!s.solved.R2, K1: !!s.cards.K1, W7: s.inventory.includes('W7') || !!s.flags.doorW8,
    doorW8: !!s.flags.doorW8, kammer: !!s.flags.kammer, prolog: !!s.prologSeen,
    R1: !!s.solved.R1, strips: !!s.flags.strips, logbook: !!s.flags.logbook,
    i3: !!s.flags.i3Taken, slot: !!(s.flags.r3 && s.flags.r3.slot), R3: !!s.solved.R3, K2: !!s.cards.K2,
    r4s1: !!(s.flags.r4 && s.flags.r4.step1), K3: !!s.cards.K3, R4: !!s.solved.R4,
    funk: !!s.flags.funkraum, r5s1: !!(s.flags.r5 && s.flags.r5.s1), R5: !!s.solved.R5, i9: !!s.flags.i9Taken,
    r6s1: !!(s.flags.r6 && s.flags.r6.s1), r6slot: !!(s.flags.r6 && s.flags.r6.slot), K4: !!s.cards.K4, r6s2: !!(s.flags.r6 && s.flags.r6.s2), R6: !!s.solved.R6, K5: !!s.cards.K5,
    platt: !!s.flags.plattform, v6: !!s.flags.v6, R7: !!s.solved.R7, m4: !!s.flags.m4Taken, doorM5: !!s.flags.doorM5,
    turm: !!s.flags.turm, q1: !!(s.flags.fin || {}).q1, q2: !!(s.flags.fin || {}).q2, q3: !!(s.flags.fin || {}).q3, q4: !!(s.flags.fin || {}).q4, q5: !!(s.flags.fin || {}).q5,
    warn: !!s.flags.warnOk, sent: !!s.flags.sent, bonus: !!s.solved.BONUS,
  };
  return BITS.reduce((n, b, i) => n + (has[b] ? 2 ** i : 0), 0); // ohne Bitoperatoren: mehr als 31 Bit
}

export function encode(s) {
  const room = Math.max(0, ROOMS.indexOf(s.room));
  const value = bitsOf(s) * 8 + room;               // Länge folgt aus der Zahl der Bits (je Zeichen 5 Bit)
  const chars = Array.from({ length: N }, (_, i) => ALPHA[Math.floor(value / 2 ** (5 * (N - 1 - i))) % 32]).join('');
  const check = ALPHA[(value * 7 + 13) % 32];
  return `SW-${chars}${check}`;
}

export function decode(code) {
  const m = new RegExp(`^\\s*SW-?([A-Z2-9]{${N + 1}})\\s*$`, 'i').exec(String(code ?? '').toUpperCase());
  if (!m) return null;
  const d = m[1].split('').map(ch => ALPHA.indexOf(ch));
  if (d.some(x => x < 0)) return null;
  const value = d.slice(0, N).reduce((v, x) => v * 32 + x, 0);
  if (ALPHA[(value * 7 + 13) % 32] !== m[1][N]) return null;
  const room = ROOMS[value & 7]; if (!room) return null;
  const bits = Math.floor(value / 8);
  const on = name => Math.floor(bits / 2 ** BITS.indexOf(name)) % 2 === 1;
  const s = newState();
  s.room = room;
  s.prologSeen = on('prolog');
  if (on('strips')) s.flags.strips = true;
  if (on('R1')) s.solved.R1 = true;
  if (on('logbook')) { s.flags.logbook = true; s.inventory.push('W4'); }
  if (on('R2')) { s.solved.R2 = true; s.clock = '23:40'; }
  if (on('K1')) s.cards.K1 = true;
  if (on('W7') && !on('doorW8')) s.inventory.push('W7');
  if (on('doorW8')) s.flags.doorW8 = true;
  if (on('kammer')) s.flags.kammer = true;
  if (on('W7')) s.flags.keyTaken = true;
  if (on('i3')) { s.flags.i3Taken = true; if (!on('slot')) s.inventory.push('I3'); }
  if (on('slot')) s.flags.r3 = { slot: true };
  if (on('R3')) { s.solved.R3 = true; s.flags.r3 = { slot: true, marksOk: true }; }
  if (on('K2')) s.cards.K2 = true;
  if (on('r4s1')) s.flags.r4 = { step1: true };
  if (on('K3')) s.cards.K3 = true;
  if (on('R4')) { s.solved.R4 = true; s.clock = '01:15'; }
  if (on('funk')) s.flags.funkraum = true;
  if (on('r5s1')) s.flags.r5 = { s1: true };
  if (on('R5')) { s.solved.R5 = true; s.answers.richtung = 'π/3'; }
  if (on('i9')) { s.flags.i9Taken = true; if (!on('r6slot')) s.inventory.push('I9'); }
  if (on('r6s1')) s.flags.r6 = { s1: true };
  if (on('r6slot')) s.flags.r6 = { ...(s.flags.r6 || {}), slot: true };
  if (on('K4')) s.cards.K4 = true;
  if (on('r6s2')) s.flags.r6 = { ...(s.flags.r6 || {}), s2: true };
  if (on('R6')) { s.solved.R6 = true; s.clock = '02:30'; s.flags.hatch = true; }
  if (on('K5')) s.cards.K5 = true;
  if (on('platt')) s.flags.plattform = true;
  if (on('v6')) s.flags.v6 = true;
  if (on('R7')) { s.solved.R7 = true; s.clock = '03:45'; s.answers.sturmspitze = '09:00 Uhr, 129,9 km/h'; }
  if (on('m4')) { s.flags.m4Taken = true; if (!on('doorM5')) s.inventory.push('M4'); }
  if (on('doorM5')) s.flags.doorM5 = true;
  if (on('turm')) { s.flags.turm = true; s.clock = '04:30'; }
  const fin = {}; ['q1', 'q2', 'q3', 'q4', 'q5'].forEach(q => { if (on(q)) fin[q] = true; });
  if (Object.keys(fin).length) s.flags.fin = fin;
  if (on('q2')) s.answers.druckabfall = '04:54 Uhr';
  if (['q1', 'q2', 'q3', 'q4', 'q5'].every(on)) s.solved.FIN = true;
  if (on('warn')) { s.flags.warnOk = true; s.solved.WARN = true; }
  if (on('sent')) { s.flags.sent = true; s.flags.antwort = true; s.flags.epilog = true; s.clock = '12:00'; }
  if (on('bonus')) s.solved.BONUS = true;
  return s;
}

// ---- Lehrkraft-Modus: Spielstand am Anfang eines Raums ---------------------
export const PRESET_ROOMS = ['wachstube', 'instrumentenkammer', 'funkraum', 'plattform', 'turm', 'epilog'];
export function presetFor(room) {
  const s = newState(); s.prologSeen = true;
  const i = PRESET_ROOMS.indexOf(room); if (i < 0) return s;
  const set = (o, keys) => keys.forEach(k => { o[k] = true; });
  if (i >= 1) {
    set(s.solved, ['R1', 'R2']); set(s.cards, ['K1']); Object.assign(s.flags, { strips: true, logbook: true, keyTaken: true, doorW8: true, kammer: true });
    s.inventory = ['W4']; s.clock = '23:40';
  }
  if (i >= 2) {
    set(s.solved, ['R3', 'R4']); set(s.cards, ['K2', 'K3']); Object.assign(s.flags, { i3Taken: true, r3: { slot: true, marksOk: true }, r4: { step1: true }, funkraum: true, v4seen: true });
    s.clock = '01:15';
  }
  if (i >= 3) {
    set(s.solved, ['R5', 'R6']); set(s.cards, ['K4', 'K5']); Object.assign(s.flags, { r5: { s1: true }, i9Taken: true, r6: { s1: true, slot: true, s2: true }, hatch: true, plattform: true });
    s.answers.richtung = 'π/3'; s.clock = '02:30';
  }
  if (i >= 4) {
    set(s.solved, ['R7']); Object.assign(s.flags, { v6: true, m4Taken: true, doorM5: true, turm: true });
    s.answers.sturmspitze = '09:00 Uhr, 129,9 km/h'; s.clock = '04:30';
  }
  if (i >= 5) {
    set(s.solved, ['FIN', 'WARN']); Object.assign(s.flags, { fin: { q1: true, q2: true, q3: true, q4: true, q5: true }, warnOk: true, sent: true, antwort: true, epilog: true });
    s.answers.druckabfall = '04:54 Uhr'; s.clock = '12:00';
  }
  s.room = room;
  return s;
}

/** Einfacher Prüfwert für das Lehrkraft-Kennwort (kein echter Schutz, nur gegen zufälliges Öffnen). */
export function kennwortOk(eingabe) {
  const norm = String(eingabe || '').toLowerCase().replace(/\s+/g, '');
  let h = 5381; for (const ch of norm) h = ((h * 33) ^ ch.codePointAt(0)) >>> 0;
  return h === KENNWORT_HASH;
}
const KENNWORT_HASH = 1418889751; // Kennwort: „Hoher Kamm“ (Groß-/Kleinschreibung und Leerzeichen egal)
