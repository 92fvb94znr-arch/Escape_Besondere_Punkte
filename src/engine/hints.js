// Gestufte Hinweise (Phase 1): Stufe 1 jederzeit; Stufe 2 nach Stufe 1 und
// einem weiteren Fehlversuch oder 2 Minuten; Stufe 3 nach Stufe 2 und einem
// weiteren Fehlversuch oder 3 Minuten. Gezählt wird nur sichtbare Spielzeit.
const WAIT = [0, 120, 180];

export function hintStatus(s, puzzleId) {
  const h = s.hints[puzzleId] || { level: 0, at: 0, attemptsAt: 0 };
  const attempts = s.attempts[puzzleId] || 0;
  if (h.level >= 3) return { level: h.level, next: null };
  if (h.level === 0) return { level: 0, next: 1, ready: true, wait: 0 };
  const waited = s.playSeconds - h.at;
  const ready = attempts > h.attemptsAt || waited >= WAIT[h.level];
  return { level: h.level, next: h.level + 1, ready, wait: Math.max(0, WAIT[h.level] - waited) };
}

export function takeHint(s, puzzleId) {
  const st = hintStatus(s, puzzleId);
  if (!st.next || !st.ready) return false;
  s.hints[puzzleId] = { level: st.next, at: s.playSeconds, attemptsAt: s.attempts[puzzleId] || 0 };
  return true;
}
