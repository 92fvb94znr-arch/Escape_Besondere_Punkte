import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, evaluate, readNumber } from '../src/math/parser.js';
import { checkTerm, checkZeitschloss, readTime, checkCard, checkNumber, checkStreifen, checkR3Marken, checkLochkarte, checkR5Anwaerter, checkR5Winkel, checkR6Wendestellen, checkSattel, checkR7, checkFrage, checkWarnung } from '../src/math/validate.js';
import { generalprobe, heute, streifen, lochkarte, peil, wind, prognose, ballon } from '../src/math/functions.js';
import { CARDS } from '../src/data/cards.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≈ ${b}`);

test('Parser: Zahlen mit Komma, Punkt, π', () => {
  near(readNumber('1,05'), 1.05);
  near(readNumber('1.05'), 1.05);
  near(readNumber('pi/3'), Math.PI / 3);
  near(readNumber('π/3'), Math.PI / 3);
  near(readNumber('1/3pi'), Math.PI / 3);
  near(readNumber('1/3 π'), Math.PI / 3);
  near(readNumber('5pi/3'), 5 * Math.PI / 3);
  near(readNumber('−2,5'), -2.5);
});

test('Parser: Terme, implizite Multiplikation, Hochzahlen', () => {
  const f = s => x => evaluate(parse(s, ['t']), { t: x });
  near(f('3 − t')(2), 1);
  near(f('-1t+3')(2), 1);
  near(f('−1*t + 3')(2), 1);
  near(f('2t^2')(3), 18);
  near(f('2t²')(3), 18);
  near(f('60t^2*e^(-0,5t)')(4), 960 * Math.exp(-2));
  near(f('60t²·exp(-0.5t)')(4), 960 * Math.exp(-2));
  near(f('2sin(t)+sin(2t)+3')(Math.PI / 3), 3 + 3 * Math.sqrt(3) / 2);
});

test('Parser: ungültige Eingaben werden nie als Zahl gelesen', () => {
  for (const s of ['', '   ', 'abc', '1,2,3', '(1+2', 'alert(1)', 'x'.repeat(61), '2**', 'y+1']) {
    assert.equal(readNumber(s), null, s);
  }
  assert.throws(() => parse('t+y', ['t']));
});

test('Termvergleich R3: p\'\'(t) = −t + 3', () => {
  for (const s of ['-t+3', '3-t', '−1t + 3', '-1*t+3', '3 − 1·t']) assert.equal(checkTerm(s, heute.ddp).ok, true, s);
  for (const s of ['t-3', '-t', '-0,5t^2+3t-4', '3']) assert.equal(checkTerm(s, heute.ddp).ok, false, s);
  assert.equal(checkTerm('blub', heute.ddp).code, 'unlesbar');
});

test('R2: Generalprobe – Funktionen stimmen mit dem Rätselhandbuch', () => {
  near(generalprobe.p(0), 1012);
  near(generalprobe.p(6), 1004.8);
  near(generalprobe.dp(2), 0); near(generalprobe.dp(6), 0);
  near(generalprobe.ddp(2), 0); near(generalprobe.ddp(6), 3.2);
  near(generalprobe.dddp(2), -1.6);
  // Ableitung numerisch gegenprüfen
  const h = 1e-5;
  for (const t of [-1, 0.5, 2, 3.3, 6, 7.5]) {
    near((generalprobe.p(t + h) - generalprobe.p(t - h)) / (2 * h), generalprobe.dp(t), 1e-6);
  }
  // t = 2: kein Vorzeichenwechsel, t = 6: Minimum
  assert.ok(generalprobe.dp(1.9) < 0 && generalprobe.dp(2.1) < 0);
  assert.ok(generalprobe.dp(5.9) < 0 && generalprobe.dp(6.1) > 0);
});

test('R2: Zeitschloss', () => {
  assert.deepEqual(checkZeitschloss(240), { ok: true });          // 04:00
  assert.deepEqual(checkZeitschloss(240 + 720), { ok: true });    // 16:00 auf dem Zifferblatt identisch
  assert.equal(checkZeitschloss(0).code, 'sattel');                // 00:00 / 12:00
  assert.equal(checkZeitschloss(360).code, 'bezug');               // 06:00
  for (const m of [15, 225, 255, 300, 120, 600]) assert.equal(checkZeitschloss(m).ok, false, m);
});

test('Uhrzeiten', () => {
  assert.equal(readTime('04:54'), 294);
  assert.equal(readTime('4:54'), 294);
  assert.equal(readTime('4:54 Uhr'), 294);
  for (const s of ['4.54', '4,54', '4:5', '25:00', '04:61', '']) assert.equal(readTime(s), null, s);
});

test('Zahl mit Toleranz', () => {
  assert.equal(checkNumber('1,05', Math.PI / 3, 0.01).ok, true);
  assert.equal(checkNumber('60', Math.PI / 3, 0.01).ok, false);
  assert.equal(checkNumber('quatsch', 1, 0.1).code, 'unlesbar');
});

test('Merkkarte 1: nur die richtige Belegung', () => {
  const k1 = CARDS.K1;
  assert.deepEqual(checkCard(k1, k1.gaps), []);
  const swapped = [...k1.gaps]; swapped[4] = 'positiv';
  assert.deepEqual(checkCard(k1, swapped), [4]);
  // jedes Lückenwort kommt in der Auswahl vor
  for (const g of k1.gaps) assert.ok(k1.words.includes(g), g);
});

test('Spielstand-Code: hin und zurück, falsche Codes abgelehnt', async () => {
  const { encode, decode } = await import('../src/engine/save.js');
  const { newState } = await import('../src/engine/state.js');
  const s = newState(); s.prologSeen = true; s.flags.strips = true; s.solved.R1 = true; s.flags.logbook = true; s.inventory.push('W4'); s.solved.R2 = true; s.cards.K1 = true; s.flags.keyTaken = true; s.inventory.push('W7');
  const code = encode(s);
  assert.match(code, /^SW-[A-Z2-9]{10}$/);
  const back = decode(code);
  assert.equal(back.solved.R2, true); assert.equal(back.solved.R1, true); assert.equal(back.cards.K1, true); assert.ok(back.inventory.includes('W7')); assert.ok(back.inventory.includes('W4'));
  assert.equal(back.clock, '23:40');
  assert.equal(encode(back), code);
  assert.equal(decode(code.toLowerCase()).solved.R2, true);
  const bad = code.slice(0, -1) + (code.at(-1) === 'A' ? 'B' : 'A');
  assert.equal(decode(bad), null);
  for (const c of ['', 'SW-', 'XYZ', 'SW-0O1ABCDEFG', 'SW-ABCDEFGHJKL', 'SW-ABCDEFGHJ']) assert.equal(decode(c), null, c);
  const k = newState(); k.room = 'instrumentenkammer'; Object.assign(k.solved, { R1: true, R2: true, R3: true, R4: true }); Object.assign(k.cards, { K1: true, K2: true, K3: true });
  Object.assign(k.flags, { strips: true, logbook: true, keyTaken: true, doorW8: true, kammer: true, i3Taken: true, r3: { slot: true }, r4: { step1: true } }); k.prologSeen = true; k.inventory = ['W4'];
  const kb = decode(encode(k));
  assert.equal(kb.room, 'instrumentenkammer'); assert.equal(kb.solved.R4, true); assert.equal(kb.cards.K3, true); assert.equal(kb.clock, '01:15');
  assert.ok(!kb.inventory.includes('I3'));
  const f = newState(); f.room = 'funkraum'; Object.assign(f.solved, { R1: true, R2: true, R3: true, R4: true, R5: true, R6: true });
  Object.assign(f.cards, { K1: true, K2: true, K3: true, K4: true, K5: true }); f.flags.funkraum = true; f.flags.i9Taken = true; f.flags.r6 = { s1: true, slot: true, s2: true };
  const fb = decode(encode(f));
  assert.equal(fb.room, 'funkraum'); assert.equal(fb.solved.R6, true); assert.equal(fb.answers.richtung, 'π/3'); assert.equal(fb.clock, '02:30'); assert.equal(fb.flags.hatch, true);
  assert.ok(!fb.inventory.includes('I9'));
  const g = JSON.parse(JSON.stringify(f)); g.room = 'plattform'; g.solved.R7 = true; Object.assign(g.flags, { plattform: true, v6: true, m4Taken: true });
  const gb = decode(encode(g));
  assert.equal(gb.room, 'plattform'); assert.equal(gb.clock, '03:45'); assert.equal(gb.answers.sturmspitze, '09:00 Uhr, 129,9 km/h'); assert.ok(gb.inventory.includes('M4'));
  const e = JSON.parse(JSON.stringify(g)); e.room = 'epilog'; Object.assign(e.flags, { turm: true, fin: { q1: true, q2: true, q3: true, q4: true, q5: true }, warnOk: true, sent: true }); e.solved.BONUS = true;
  const eb = decode(encode(e));
  assert.equal(eb.room, 'epilog'); assert.equal(eb.solved.FIN, true); assert.equal(eb.answers.druckabfall, '04:54 Uhr'); assert.equal(eb.flags.sent, true); assert.equal(eb.solved.BONUS, true); assert.equal(eb.clock, '12:00');
  const fresh = decode(encode(newState()));
  assert.equal(fresh.solved.R2, undefined);
});

test('R1: jede Tendenz ist die Ableitung genau eines Druckstreifens', () => {
  const h = 1e-5, ts = Array.from({ length: 61 }, (_, i) => i / 10);
  for (const [k, f] of Object.entries(streifen.druck)) {
    const passt = Object.entries(streifen.tendenz).filter(([, g]) => ts.every(t => Math.abs((f(t + h) - f(t - h)) / (2 * h) - g(t)) < 1e-5)).map(([n]) => n);
    assert.deepEqual(passt, [streifen.loesung[k]], k);
  }
});

test('R1: Prüfung der Zuordnung', () => {
  assert.equal(checkStreifen({ A: '3', B: '1', C: '4', D: '2' }, streifen.loesung).ok, true);
  assert.equal(checkStreifen({ A: '3', B: '2', C: '4', D: '1' }, streifen.loesung).wrong, 2);
  assert.equal(checkStreifen({ A: '3', B: '1' }, streifen.loesung).code, 'unvollstaendig');
});

test('R3: Marken auf dem dritten Schreiber', () => {
  assert.equal(checkR3Marken(3, 'ueber', 'unter').ok, true);
  assert.equal(checkR3Marken(3.1, 'ueber', 'unter').ok, true);
  assert.equal(checkR3Marken(3.3, 'ueber', 'unter').code, 'stelle');
  assert.equal(checkR3Marken(2, 'ueber', 'unter').code, 'nullstelleF1');
  assert.equal(checkR3Marken(3, 'unter', 'ueber').code, 'vorzeichen');
  assert.equal(checkR3Marken(null, 'ueber', 'unter').code, 'keineMarke');
  // Vorzeichen stimmen wirklich mit p'' überein
  assert.ok(heute.ddp(1) > 0 && heute.ddp(5) < 0 && heute.ddp(3) === 0);
  // Hochpunkt der Tendenz bei 3
  assert.ok(heute.dp(3) > heute.dp(2.9) && heute.dp(3) > heute.dp(3.1));
});

test('R4: Lochkarte – Zeilen stimmen mit dem Kriterium überein', () => {
  const h = 1e-5;
  const fs = [t => t ** 3 - 3 * t, generalprobe.p, t => -t * t + 4 * t, generalprobe.p, t => t ** 4, t => t ** 3 - 3 * t];
  lochkarte.forEach((z, i) => {
    const f1 = (fs[i](z.anw + h) - fs[i](z.anw - h)) / (2 * h);
    assert.ok(Math.abs(f1) < 1e-6, `Zeile ${i + 1}: f' = 0`);
    const v = z.f2(z.anw);
    const erwartet = Math.abs(v) < 1e-9 ? 'OFFEN' : v < 0 ? 'HOCH' : 'TIEF';
    assert.equal(z.loes, erwartet, `Zeile ${i + 1}`);
  });
  const richtig = lochkarte.map(z => z.loes);
  assert.equal(checkLochkarte(richtig, lochkarte).ok, true);
  const z5 = [...richtig]; z5[4] = 'TIEF';
  assert.equal(checkLochkarte(z5, lochkarte).code, 'zeile5');
  const zwei = [...richtig]; zwei[0] = 'HOCH'; zwei[2] = 'TIEF';
  assert.equal(checkLochkarte(zwei, lochkarte).wrong, 2);
  assert.equal(checkLochkarte([null, ...richtig.slice(1)], lochkarte).code, 'unvollstaendig');
});

test('Merkkarten 2 und 3: Lückenwörter in der Auswahl', () => {
  for (const id of ['K2', 'K3']) {
    const c = CARDS[id];
    assert.deepEqual(checkCard(c, c.gaps), []);
    for (const g of c.gaps) assert.ok(c.words.includes(g), id + g);
    assert.equal(c.parts.filter(p => typeof p === 'number').length, c.gaps.length);
  }
});

test('R5/R6: Peilfunktion stimmt mit dem Rätselhandbuch', () => {
  const h = 1e-5, d = (f, x) => (f(x + h) - f(x - h)) / (2 * h);
  for (const x of [0.3, 1, 2.5, 4, 5.9]) {
    near(d(peil.S, x), peil.dS(x), 1e-6); near(d(peil.dS, x), peil.ddS(x), 1e-6); near(d(peil.ddS, x), peil.dddS(x), 1e-5);
  }
  for (const a of peil.anwaerter) near(peil.dS(a.x), 0, 1e-12);
  near(peil.ddS(Math.PI / 3), -3 * Math.sqrt(3), 1e-12); near(peil.ddS(Math.PI), 0, 1e-12);
  near(peil.S(Math.PI / 3), 3 + 3 * Math.sqrt(3) / 2, 1e-12);
  for (const w of peil.wendestellen) { near(peil.ddS(w.x), 0, 1e-12); assert.equal(w.art, peil.dddS(w.x) > 0 ? 'RL' : 'LR'); }
  near(peil.dS(Math.PI), 0, 1e-12); near(peil.S(Math.PI), 3, 1e-12);
  // numerisch: genau vier Nullstellen von S'' mit Vorzeichenwechsel in [0, 2π)
  let n = 0; for (let i = 0; i < 20000; i++) { const a = i / 20000 * 2 * Math.PI, b = (i + 1) / 20000 * 2 * Math.PI; if (peil.ddS(a) * peil.ddS(b) < 0 || peil.ddS(a) === 0) n++; }
  assert.equal(n, 4);
});

test('R5: Anwärter und Peilwinkel', () => {
  const ok = [{ x: 'pi/3', art: 'HOCH' }, { x: '3,1416', art: 'OFFEN' }, { x: '5pi/3', art: 'TIEF' }];
  assert.equal(checkR5Anwaerter(ok, peil.anwaerter).ok, true);
  assert.equal(checkR5Anwaerter([ok[2], ok[0], ok[1]], peil.anwaerter).ok, true);
  assert.equal(checkR5Anwaerter([{ x: '60', art: 'HOCH' }, { x: '180', art: 'OFFEN' }, { x: '300', art: 'TIEF' }], peil.anwaerter).code, 'grad');
  assert.equal(checkR5Anwaerter([ok[0], ok[1]], peil.anwaerter).code, 'anzahl');
  assert.equal(checkR5Anwaerter([ok[0], { x: 'pi', art: 'HOCH' }, ok[2]], peil.anwaerter).code, 'art');
  assert.equal(checkR5Anwaerter([ok[0], { x: '2', art: 'OFFEN' }, ok[2]], peil.anwaerter).code, 'stelle');
  assert.equal(checkR5Winkel('pi/3').ok, true); assert.equal(checkR5Winkel('1,05').ok, true); assert.equal(checkR5Winkel('1.047').ok, true);
  assert.equal(checkR5Winkel('60').code, 'grad'); assert.equal(checkR5Winkel('pi').code, 'sattel');
  assert.equal(checkR5Winkel('5pi/3').code, 'minimum'); assert.equal(checkR5Winkel('pi/3+2pi').code, 'aussen');
  assert.equal(checkR5Winkel('1,1').ok, false); assert.equal(checkR5Winkel('').code, 'unlesbar');
});

test('R6: Wendestellen und Sattelpunkt', () => {
  const ok = [{ x: '0', art: 'LR' }, { x: '1,82', art: 'RL' }, { x: 'pi', art: 'LR' }, { x: '4,46', art: 'RL' }];
  assert.equal(checkR6Wendestellen(ok, peil.wendestellen).ok, true);
  const mit2pi = [{ x: '2pi', art: 'LR' }, ...ok.slice(1)];
  assert.equal(checkR6Wendestellen(mit2pi, peil.wendestellen).ok, true);
  assert.equal(checkR6Wendestellen([...ok, { x: '2pi', art: 'LR' }], peil.wendestellen).doppelt, 1);
  assert.equal(checkR6Wendestellen(ok.slice(0, 3), peil.wendestellen).fehlend, 1);
  assert.equal(checkR6Wendestellen([{ x: '0', art: 'RL' }, ...ok.slice(1)], peil.wendestellen).artFalsch, 1);
  assert.equal(checkR6Wendestellen([...ok.slice(0, 3), { x: '4,5', art: 'RL' }], peil.wendestellen).falsch, 1);
  assert.equal(checkSattel('pi', '3', peil.sattel).ok, true);
  assert.equal(checkSattel('3,14', '3', peil.sattel).ok, true);
  assert.equal(checkSattel('pi/3', '5,6', peil.sattel).code, 'stelle');
  assert.equal(checkSattel('pi', '0', peil.sattel).code, 'wert');
});

test('Merkkarten 4 und 5', () => {
  for (const id of ['K4', 'K5']) {
    const c = CARDS[id];
    assert.deepEqual(checkCard(c, c.gaps), []);
    for (const g of c.gaps) assert.ok(c.words.includes(g), id + g);
    assert.equal(c.parts.filter(p => typeof p === 'number').length, c.gaps.length);
  }
});

test('R7: Windfunktion stimmt mit dem Rätselhandbuch', () => {
  const h = 1e-5, d = (f, x) => (f(x + h) - f(x - h)) / (2 * h);
  for (const x of [0.5, 1.17, 3, 4, 6.8]) { near(d(wind.v, x), wind.dv(x), 1e-5); near(d(wind.dv, x), wind.ddv(x), 1e-5); near(d(wind.ddv, x), wind.dddv(x), 1e-5); }
  near(wind.v(4), 129.9218719071482, 1e-9); assert.ok(wind.v(4) >= 118, 'Orkan');
  near(wind.ddv(wind.wendestellen[0]), 0, 1e-9); near(wind.ddv(wind.wendestellen[1]), 0, 1e-9);
  assert.ok(wind.dv(wind.wendestellen[0]) > 0 && wind.dv(wind.wendestellen[1]) < 0);
  near((wind.zunahme.t % 1) * 60, 10.29, 0.01); // 1,17 h = 1 h 10 min → 06:10
  assert.ok(wind.ddv(0) > 0 && wind.ddv(4) < 0);
});

test('R7: Messprotokoll', () => {
  const ok = { anw: [{ x: '0', art: 'TIEF' }, { x: '4', art: 'HOCH' }], spitzeT: '4', spitzeV: '129,9', spitzeUhr: '09:00', ws: ['1,17', '6,83'], zunahmeT: '1,17', zunahmeUhr: '06:10' };
  assert.equal(checkR7(ok, wind).ok, true);
  const mod = patch => checkR7({ ...ok, ...patch }, wind).code;
  assert.equal(mod({ anw: [{ x: '4', art: 'HOCH' }] }), 'anzahl');
  assert.equal(mod({ anw: [{ x: '0', art: 'HOCH' }, { x: '4', art: 'HOCH' }] }), 'anwArt');
  assert.equal(mod({ spitzeV: '' }), 'ohneWert');
  assert.equal(mod({ spitzeV: '131' }), 'spitzeV');
  assert.equal(mod({ spitzeV: '129,8' }), undefined); // Toleranz ±0,2
  assert.equal(mod({ spitzeUhr: '04:00' }), 'bezug');
  assert.equal(mod({ zunahmeT: '6,83' }), 'abnahme');
  assert.equal(mod({ zunahmeUhr: '06:17' }), 'dezimal');
  assert.equal(mod({ zunahmeUhr: '06:12' }), undefined); // innerhalb ±5 min
  assert.equal(mod({ ws: ['1,17'] }), 'wendestellen');
  assert.equal(mod({ spitzeT: '4,5' }), 'spitzeT');
  assert.equal(mod({ zunahmeUhr: '6.10' }), 'uhrUnlesbar');
});

test('Finale: Prognosefunktion und Punkte', () => {
  const h = 1e-5, d = (f, x) => (f(x + h) - f(x - h)) / (2 * h);
  for (const x of [-0.5, 1.9, 4, 7.1, 9, 10.5]) { near(d(prognose.p, x), prognose.dp(x), 1e-5); near(d(prognose.dp, x), prognose.ddp(x), 1e-5); near(d(prognose.ddp, x), prognose.dddp(x), 1e-5); }
  const [q1, q2, q3, q4, q5] = prognose.fragen;
  near(prognose.p(q1.t), 1005, 1e-9); assert.ok(prognose.ddp(q1.t) < 0);
  near(prognose.ddp(q2.t), 0, 1e-9); assert.ok(prognose.dddp(q2.t) > 0); near(prognose.p(q2.t), 999.809, 1e-3);
  near(prognose.p(q3.t), 991.392, 1e-9); assert.ok(prognose.ddp(q3.t) > 0);
  near(prognose.ddp(q4.t), 0, 1e-9); assert.ok(prognose.dddp(q4.t) < 0); near(prognose.p(q4.t), 991.602, 1e-3);
  near(prognose.dp(q5.t), 0, 1e-12); near(prognose.ddp(q5.t), 0, 1e-12); assert.ok(prognose.dddp(q5.t) !== 0); near(prognose.p(q5.t), 991.878, 1e-9);
  // stärkster Abfall auf der Tafel (t −1 … 11) bei q2
  let best = 0, bestT = 0; for (let i = 0; i <= 12000; i++) { const t = -1 + i / 1000; if (prognose.dp(t) < best) { best = prognose.dp(t); bestT = t; } }
  near(bestT, q2.t, 2e-3);
  // Uhrzeiten
  for (const q of prognose.fragen) near(q.uhr, Math.round(180 + q.t * 60), 1);
});

test('Finale: Sachfragen und Warnformular', () => {
  const [q1, q2, q3] = prognose.fragen, alle = prognose.fragen;
  assert.equal(checkFrage(q2, alle, '999,8', '1,90', '04:54', prognose.p).ok, true);
  assert.equal(checkFrage(q2, alle, '991,4', '6', '09:00', prognose.p).code, 'verwechselt:q3');
  assert.equal(checkFrage(q2, alle, '999,8', '1,90', '04:19', prognose.p).code, 'minuten');
  assert.equal(checkFrage(q2, alle, '999,8', '1,90', '4.90', prognose.p).code, 'minuten');
  assert.equal(checkFrage(q2, alle, '999,8', '1,90', '04:53', prognose.p).ok, true);
  assert.equal(checkFrage(q3, alle, '991,9', '9', '', prognose.p).code, 'verwechselt:q5');
  assert.equal(checkFrage(q3, alle, '991,4', '6', '', prognose.p).ok, true);
  assert.equal(checkFrage(q3, alle, '990', '6', '', prognose.p).code, 'wert');
  assert.equal(checkFrage(q1, alle, '1005', '0', '', prognose.p).ok, true);
  assert.equal(checkWarnung({ druckabfall: '04:54', spitzeUhr: '09:00', spitzeV: '129,9', richtung: 'pi/3' }).ok, true);
  assert.deepEqual(checkWarnung({ druckabfall: '09:00', spitzeUhr: '09:00', spitzeV: '129,9', richtung: '60' }).fehler, ['druckabfall', 'richtung']);
});

test('Bonus: Wetterballon', () => {
  const { b, c } = ballon.loesung, h = ballon.h(b, c), d = 1e-5;
  near((h(2 + d) - h(2 - d)) / (2 * d), 0, 1e-6);
  near((h(2 + d) - 2 * h(2) + h(2 - d)) / (d * d), 0, 1e-3);
  near(h(2), 8, 1e-12);
  for (let t = 0; t <= 4; t += 0.05) assert.ok((h(t + d) - h(t - d)) / (2 * d) >= -1e-9, 'steigt nie ab');
});

test('Lehrkraft-Modus: Vorgaben je Raum und Kennwort', async () => {
  const { presetFor, PRESET_ROOMS, encode, decode, kennwortOk } = await import('../src/engine/save.js');
  for (const r of PRESET_ROOMS) {
    const s = presetFor(r);
    assert.equal(s.room, r);
    const back = decode(encode(s));
    assert.equal(back.room, r, r);
    assert.deepEqual(Object.keys(back.solved).sort(), Object.keys(s.solved).sort(), r);
  }
  assert.equal(presetFor('turm').answers.sturmspitze, '09:00 Uhr, 129,9 km/h');
  assert.equal(kennwortOk('Hoher Kamm'), true); assert.equal(kennwortOk('hoherkamm'), true); assert.equal(kennwortOk('sturm'), false);
});
