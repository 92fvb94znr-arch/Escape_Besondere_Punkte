// Prüfregeln. Jede Regel liefert { ok, code } zurück.
// code benennt eine bekannte Falscheingabe, damit die passende Rückmeldung erscheint.
import { parse, evaluate, readNumber } from './parser.js';
const TAU = 2 * Math.PI;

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

/** R3 Schritt 2: Nullstelle von f'' markiert (Toleranz 0,1) und Vorzeichen links/rechts */
export function checkR3Marken(t, links, rechts) {
  if (t == null) return { ok: false, code: 'keineMarke' };
  if (Math.abs(t - 3) > 0.1 + 1e-9) return { ok: false, code: (Math.abs(t - 2) < 0.15 || Math.abs(t - 4) < 0.15) ? 'nullstelleF1' : 'stelle' };
  if (links !== 'ueber' || rechts !== 'unter') return { ok: false, code: 'vorzeichen' };
  return { ok: true };
}

/** R4: Lochkarte – Anzahl falscher Zeilen; Sonderfall: nur Zeile 5 falsch */
export function checkLochkarte(karte, zeilen) {
  if (karte.length !== zeilen.length || karte.some(v => !v)) return { ok: false, code: 'unvollstaendig' };
  const falsch = zeilen.map((z, i) => karte[i] !== z.loes ? i : -1).filter(i => i >= 0);
  return { ok: falsch.length === 0, wrong: falsch.length, code: falsch.length === 1 && falsch[0] === 4 && karte[4] === 'TIEF' ? 'zeile5' : undefined };
}

const isGrad = v => [60, 180, 300].some(g => Math.abs(v - g) < 0.6);

/** R5 Schritt 1: genau drei Anwärter einer Umdrehung mit Einordnung */
export function checkR5Anwaerter(eintraege, soll, tol = 0.01) {
  const vals = eintraege.map(e => ({ v: readNumber(e.x), art: e.art }));
  if (vals.some(e => e.v === null)) return { ok: false, code: 'unlesbar' };
  if (vals.some(e => isGrad(e.v))) return { ok: false, code: 'grad' };
  if (vals.length !== soll.length) return { ok: false, code: 'anzahl' };
  if (vals.some(e => e.v < -tol || e.v >= TAU - tol)) return { ok: false, code: 'umdrehung' };
  const used = new Set(); let artFalsch = 0;
  for (const e of vals) {
    const i = soll.findIndex((z, k) => !used.has(k) && Math.abs(z.x - e.v) <= tol);
    if (i < 0) return { ok: false, code: 'stelle' };
    used.add(i); if (soll[i].art !== e.art) artFalsch++;
  }
  if (artFalsch) return { ok: false, code: 'art', wrong: artFalsch };
  return { ok: true };
}

/** R5 Schritt 2: Peilwinkel */
export function checkR5Winkel(input, soll = Math.PI / 3, tol = 0.01) {
  const v = readNumber(input);
  if (v === null) return { ok: false, code: 'unlesbar' };
  if (isGrad(v)) return { ok: false, code: 'grad' };
  if (Math.abs(v - soll) <= tol) return { ok: true };
  const m = ((v % TAU) + TAU) % TAU;
  if (Math.abs(m - soll) <= tol) return { ok: false, code: 'aussen' };
  if (Math.abs(m - Math.PI) <= tol) return { ok: false, code: 'sattel' };
  if (Math.abs(m - 5 * Math.PI / 3) <= tol) return { ok: false, code: 'minimum' };
  return { ok: false, code: 'falsch' };
}

/** R6 Schritt 2: Wendestellen einer Umdrehung (0 und 2π gelten als dieselbe Stelle) */
export function checkR6Wendestellen(eintraege, soll, tol = 0.02) {
  const vals = eintraege.map(e => ({ v: readNumber(e.x), art: e.art }));
  if (vals.some(e => e.v === null)) return { ok: false, code: 'unlesbar' };
  const used = new Set(); let richtig = 0, artFalsch = 0, falsch = 0, doppelt = 0;
  for (const e of vals) {
    const m = Math.abs(e.v - TAU) <= tol ? 0 : e.v;
    const i = soll.findIndex(z => Math.abs(z.x - m) <= tol);
    if (i < 0) { falsch++; continue; }
    if (used.has(i)) { doppelt++; continue; }
    used.add(i); richtig++; if (soll[i].art !== e.art) artFalsch++;
  }
  const ok = richtig === soll.length && !falsch && !doppelt && !artFalsch;
  return { ok, richtig, falsch, doppelt, artFalsch, fehlend: soll.length - richtig };
}

/** R6 Schritt 3: Sattelpunkt */
export function checkSattel(xIn, yIn, soll, tolX = 0.02, tolY = 0.01) {
  const x = readNumber(xIn), y = readNumber(yIn);
  if (x === null || y === null) return { ok: false, code: 'unlesbar' };
  if (Math.abs(x - soll.x) > tolX) return { ok: false, code: 'stelle' };
  if (Math.abs(y - soll.y) > tolY) return { ok: false, code: 'wert' };
  return { ok: true };
}

/** R7: Messprotokoll. Liefert den ersten Fehler (in Reihenfolge des Protokolls) oder ok. */
export function checkR7(form, w) {
  const num = x => readNumber(x);
  // 1. Anwärter
  const anw = (form.anw || []).filter(a => String(a.x ?? '').trim() !== '');
  if (anw.some(a => num(a.x) === null)) return { ok: false, code: 'unlesbar', teil: 1 };
  if (anw.length !== w.anwaerter.length) return { ok: false, code: 'anzahl', teil: 1 };
  const used = new Set();
  for (const a of anw) {
    const i = w.anwaerter.findIndex((z, k) => !used.has(k) && Math.abs(z.x - num(a.x)) <= 0.02);
    if (i < 0) return { ok: false, code: 'anwStelle', teil: 1 };
    used.add(i); if (w.anwaerter[i].art !== a.art) return { ok: false, code: 'anwArt', teil: 1 };
  }
  // 2. Sturmspitze
  const t = num(form.spitzeT), v = num(form.spitzeV), uhr = readTime(form.spitzeUhr);
  if (t === null) return { ok: false, code: 'unlesbar', teil: 2 };
  if (Math.abs(t - w.spitze.t) > 0.02) return { ok: false, code: 'spitzeT', teil: 2 };
  if (v === null) return { ok: false, code: 'ohneWert', teil: 2 };
  if (Math.abs(v - w.spitze.v) > 0.2) return { ok: false, code: 'spitzeV', teil: 2 };
  if (uhr === null) return { ok: false, code: 'uhrUnlesbar', teil: 2 };
  if (Math.abs(uhr - 4 * 60) <= 5) return { ok: false, code: 'bezug', teil: 2 };
  if (Math.abs(uhr - w.spitze.uhr) > 5) return { ok: false, code: 'spitzeUhr', teil: 2 };
  // 3. Wendestellen und stärkste Zunahme
  const ws = (form.ws || []).filter(x => String(x ?? '').trim() !== '').map(num);
  if (ws.some(x => x === null)) return { ok: false, code: 'unlesbar', teil: 3 };
  if (ws.length !== 2 || !w.wendestellen.every(z => ws.some(x => Math.abs(x - z) <= 0.02))) return { ok: false, code: 'wendestellen', teil: 3 };
  const zt = num(form.zunahmeT);
  if (zt === null) return { ok: false, code: 'unlesbar', teil: 3 };
  if (Math.abs(zt - w.wendestellen[1]) <= 0.02) return { ok: false, code: 'abnahme', teil: 3 };
  if (Math.abs(zt - w.zunahme.t) > 0.02) return { ok: false, code: 'zunahmeT', teil: 3 };
  const zu = readTime(form.zunahmeUhr);
  if (zu === null) return { ok: false, code: 'uhrUnlesbar', teil: 3 };
  if (Math.abs(zu - (6 * 60 + 17)) <= 1) return { ok: false, code: 'dezimal', teil: 3 };
  if (Math.abs(zu - w.zunahme.uhr) > 5) return { ok: false, code: 'zunahmeUhr', teil: 3 };
  return { ok: true };
}

/** Finale: eine Sachfrage. Erkennt Verwechslungen mit anderen besonderen Punkten. */
export function checkFrage(frage, alle, pIn, tIn, uhrIn, pFn) {
  const t = readNumber(tIn), p = readNumber(pIn);
  if (t === null || p === null) return { ok: false, code: 'unlesbar' };
  if (Math.abs(t - frage.t) > 0.02) {
    const andere = alle.find(f => Math.abs(t - f.t) <= 0.02);
    return { ok: false, code: andere ? 'verwechselt:' + andere.id : 'stelle' };
  }
  if (Math.abs(p - pFn(frage.t)) > 0.1) return { ok: false, code: 'wert' };
  if (frage.angabe) {
    const raw = String(uhrIn ?? '').trim();
    if (/^0?4\s*[:.,]\s*(90|9)$/.test(raw) || readTime(raw) === 4 * 60 + 19) return { ok: false, code: 'minuten' };
    const u = readTime(raw);
    if (u === null) return { ok: false, code: 'uhrUnlesbar' };
    if (Math.abs(u - frage.uhr) > 2) return { ok: false, code: 'uhr' };
  }
  return { ok: true };
}

/** Warnformular: drei Angaben, vom Spieler selbst übertragen */
export function checkWarnung(f) {
  const fehler = [];
  const u1 = readTime(f.druckabfall); if (u1 === null || Math.abs(u1 - 294) > 2) fehler.push('druckabfall');
  const u2 = readTime(f.spitzeUhr); const v = readNumber(f.spitzeV);
  if (u2 === null || Math.abs(u2 - 540) > 5 || v === null || Math.abs(v - 129.9) > 0.2) fehler.push('sturmspitze');
  const r = readNumber(f.richtung); if (r === null || Math.abs(r - Math.PI / 3) > 0.01) fehler.push('richtung');
  return { ok: fehler.length === 0, fehler };
}
