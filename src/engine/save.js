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
const BITS = ['R2', 'K1', 'W7', 'doorW8', 'kammer', 'prolog'];
const ROOMS = ['wachstube', 'instrumentenkammer'];
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // ohne 0/O, 1/I

function bitsOf(s) {
  const has = {
    R2: !!s.solved.R2, K1: !!s.cards.K1, W7: s.inventory.includes('W7') || !!s.flags.doorW8,
    doorW8: !!s.flags.doorW8, kammer: !!s.flags.kammer, prolog: !!s.prologSeen,
  };
  return BITS.reduce((n, b, i) => n | (has[b] ? 1 << i : 0), 0);
}

export function encode(s) {
  const room = Math.max(0, ROOMS.indexOf(s.room));
  const value = (bitsOf(s) << 3) | room;            // bis 2^9
  const a = ALPHA[(value >> 5) & 31], b = ALPHA[value & 31];
  const check = ALPHA[(value * 7 + 13) % 32];
  return `SW-${a}${b}${check}`;
}

export function decode(code) {
  const m = /^\s*SW-?([A-Z2-9]{3})\s*$/i.exec(String(code ?? '').toUpperCase());
  if (!m) return null;
  const [a, b, c] = m[1].split('').map(ch => ALPHA.indexOf(ch));
  if (a < 0 || b < 0 || c < 0) return null;
  const value = (a << 5) | b;
  if (ALPHA[(value * 7 + 13) % 32] !== m[1][2]) return null;
  const room = ROOMS[value & 7]; if (!room) return null;
  const bits = value >> 3;
  const on = name => !!(bits & (1 << BITS.indexOf(name)));
  const s = newState();
  s.room = room;
  s.prologSeen = on('prolog');
  if (on('R2')) { s.solved.R2 = true; s.clock = '23:40'; }
  if (on('K1')) s.cards.K1 = true;
  if (on('W7') && !on('doorW8')) s.inventory.push('W7');
  if (on('doorW8')) s.flags.doorW8 = true;
  if (on('kammer')) s.flags.kammer = true;
  if (on('W7')) s.flags.keyTaken = true;
  return s;
}
