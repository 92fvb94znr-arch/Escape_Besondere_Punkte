// Prüfregeln. Jede Regel liefert { ok, code } zurück.
// code benennt eine bekannte Falscheingabe, damit die passende Rückmeldung erscheint.
import { parse, evaluate, readNumber } from './parser.js';

export function checkNumber(input, target, tol) {
  const v = readNumber(input);
  if (v === null) return { ok: false, code: 'unlesbar' };
  return { ok: Math.abs(v - target) <= tol, value: v };
}

/** Termvergleich an festen Stellen. */
export function checkTerm(input, targetFn, variable = 't', points = [-2.3, -0.7, 0.4, 1.9, 3.6]) {
  let tree;
  try { tree = parse(input, [variable]); } catch { return { ok: false, code: 'unlesbar' }; }
  try {
    for (const x of points) {
      const a = evaluate(tree, { [variable]: x });
      const b = targetFn(x);
      if (!Number.isFinite(a) || Math.abs(a - b) > 1e-6) return { ok: false };
    }
    return { ok: true };
  } catch { return { ok: false, code: 'unlesbar' }; }
}

/** Uhrzeit hh:mm oder h:mm. Dezimalschreibweisen werden bewusst abgelehnt. */
export function readTime(input) {
  const m = /^\s*(\d{1,2})\s*:\s*(\d{2})\s*(uhr)?\s*$/i.exec(String(input ?? ''));
  if (!m) return null;
  const h = +m[1], min = +m[2];
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

/** Zeitschloss R2: Zeiger-Stellung in Minuten (0 … 719, 12-Stunden-Zifferblatt). */
export function checkZeitschloss(minutes) {
  const m = ((minutes % 720) + 720) % 720;
  if (m === 4 * 60) return { ok: true };
  if (m === 0) return { ok: false, code: 'sattel' };      // 00:00 bzw. 12:00 – Anwärter t = 2
  if (m === 6 * 60) return { ok: false, code: 'bezug' };   // t = 6 ohne Bezug auf 22:00 Uhr
  return { ok: false, code: 'falsch' };
}

/** Lückentext einer Merkkarte: gibt die Indizes falsch belegter Lücken zurück. */
export function checkCard(card, filled) {
  const wrong = [];
  card.gaps.forEach((g, i) => { if (filled[i] !== g) wrong.push(i); });
  return wrong;
}

/** R1: Zuordnung Druckstreifen → Tendenzstreifen, z. B. { A: '3', B: '1', … } */
export function checkStreifen(zuordnung, loesung) {
  const keys = Object.keys(loesung);
  if (keys.some(k => !zuordnung[k])) return { ok: false, code: 'unvollstaendig' };
  const wrong = keys.filter(k => String(zuordnung[k]) !== String(loesung[k])).length;
  return { ok: wrong === 0, wrong };
}
