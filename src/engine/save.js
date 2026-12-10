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
const BITS = ['R2', 'K1', 'W7', 'doorW8', 'kammer', 'prolog', 'R1', 'strips', 'logbook'];
const ROOMS = ['wachstube', 'instrumentenkammer'];
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // ohne 0/O, 1/I

function bitsOf(s) {
  const has = {
    R2: !!s.solved.R2, K1: !!s.cards.K1, W7: s.inventory.includes('W7') || !!s.flags.doorW8,
    doorW8: !!s.flags.doorW8, kammer: !!s.flags.kammer, prolog: !!s.prologSeen,
    R1: !!s.solved.R1, strips: !!s.flags.strips, logbook: !!s.flags.logbook,
  };
  return BITS.reduce((n, b, i) => n | (has[b] ? 1 << i : 0), 0);
}

export function encode(s) {
  const room = Math.max(0, ROOMS.indexOf(s.room));
  const value = (bitsOf(s) << 3) | room;            // bis 2^15 (drei Zeichen à 5 Bit)
  const chars = [10, 5, 0].map(sh => ALPHA[(value >> sh) & 31]).join('');
  const check = ALPHA[(value * 7 + 13) % 32];
  return `SW-${chars}${check}`;
}

export function decode(code) {
  const m = /^\s*SW-?([A-Z2-9]{4})\s*$/i.exec(String(code ?? '').toUpperCase());
  if (!m) return null;
  const d = m[1].split('').map(ch => ALPHA.indexOf(ch));
  if (d.some(x => x < 0)) return null;
  const value = (d[0] << 10) | (d[1] << 5) | d[2];
  if (ALPHA[(value * 7 + 13) % 32] !== m[1][3]) return null;
  const room = ROOMS[value & 7]; if (!room) return null;
  const bits = value >> 3;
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
  return s;
}
