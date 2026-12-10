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
const BITS = ['R2', 'K1', 'W7', 'doorW8', 'kammer', 'prolog', 'R1', 'strips', 'logbook', 'i3', 'slot', 'R3', 'K2', 'r4s1', 'K3', 'R4'];
const ROOMS = ['wachstube', 'instrumentenkammer', 'funkraum'];
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // ohne 0/O, 1/I

function bitsOf(s) {
  const has = {
    R2: !!s.solved.R2, K1: !!s.cards.K1, W7: s.inventory.includes('W7') || !!s.flags.doorW8,
    doorW8: !!s.flags.doorW8, kammer: !!s.flags.kammer, prolog: !!s.prologSeen,
    R1: !!s.solved.R1, strips: !!s.flags.strips, logbook: !!s.flags.logbook,
    i3: !!s.flags.i3Taken, slot: !!(s.flags.r3 && s.flags.r3.slot), R3: !!s.solved.R3, K2: !!s.cards.K2,
    r4s1: !!(s.flags.r4 && s.flags.r4.step1), K3: !!s.cards.K3, R4: !!s.solved.R4,
  };
  return BITS.reduce((n, b, i) => n | (has[b] ? 1 << i : 0), 0);
}

export function encode(s) {
  const room = Math.max(0, ROOMS.indexOf(s.room));
  const value = bitsOf(s) * 8 + room;               // bis 2^20 (vier Zeichen à 5 Bit)
  const chars = [15, 10, 5, 0].map(sh => ALPHA[Math.floor(value / 2 ** sh) % 32]).join('');
  const check = ALPHA[(value * 7 + 13) % 32];
  return `SW-${chars}${check}`;
}

export function decode(code) {
  const m = /^\s*SW-?([A-Z2-9]{5})\s*$/i.exec(String(code ?? '').toUpperCase());
  if (!m) return null;
  const d = m[1].split('').map(ch => ALPHA.indexOf(ch));
  if (d.some(x => x < 0)) return null;
  const value = ((d[0] * 32 + d[1]) * 32 + d[2]) * 32 + d[3];
  if (ALPHA[(value * 7 + 13) % 32] !== m[1][4]) return null;
  const room = ROOMS[value & 7]; if (!room) return null;
  const bits = Math.floor(value / 8);
  const on = name => !!(bits & (1 << BITS.indexOf(name)));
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
  return s;
}
