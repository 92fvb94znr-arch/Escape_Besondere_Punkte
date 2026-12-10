// R6 – Die Signalflanke (Rätselhandbuch Phase 3): Wendepunkt, f''', Sattelpunkt
import { T } from '../data/texts.js';
import { peil } from '../math/functions.js';
import { checkR6Wendestellen, checkSattel } from '../math/validate.js';
import { readNumber } from '../math/parser.js';
import { STYLE } from './widgets/plot.js';

const TAU = 2 * Math.PI, W = 1000, H = 360, PL = 40, PR = 20, PT = 20, PB = 40;
const X = x => PL + x / TAU * (W - PL - PR);
const Y = (y, lo, hi) => PT + (hi - y) / (hi - lo) * (H - PT - PB);
const ART = { LR: 'Links-rechts', RL: 'Rechts-links' };

function trace(fn, lo, hi, st) {
  let d = '';
  for (let i = 0; i <= 400; i++) { const x = i / 400 * TAU; d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(fn(x), lo, hi).toFixed(1); }
  return `<path d="${d}" fill="none" stroke="${st.color}" stroke-width="3.5" stroke-dasharray="${st.dash}" class="trace"/>`;
}

function scope({ blue, marks = [], zeroMark = false }) {
  // Alle Kanäle auf gemeinsamer Achse; Nulllinie der Ableitungen in der Mitte.
  const ticks = [[0, '0'], [Math.PI / 2, 'π/2'], [Math.PI, 'π'], [3 * Math.PI / 2, '3π/2'], [TAU, '2π']];
  return `<svg viewBox="0 0 ${W} ${H}" class="scope" role="img" aria-label="Oszilloskop">
    <rect x="0" y="0" width="${W}" height="${H}" rx="18" fill="#06140c"/>
    ${ticks.map(([x, l]) => `<line x1="${X(x)}" y1="${PT}" x2="${X(x)}" y2="${H - PB}" stroke="#1f4a30" stroke-width="1.5"/><text x="${X(x)}" y="${H - 12}" text-anchor="middle" class="scopetick">${l}</text>`).join('')}
    <line x1="${PL}" y1="${Y(0, -11, 11)}" x2="${W - PR}" y2="${Y(0, -11, 11)}" stroke="#3c8a5c" stroke-width="2"/>
    <text x="${PL + 8}" y="${Y(0, -11, 11) - 8}" class="scopetick">Nulllinie für S′, S″, S‴</text>
    ${trace(peil.S, -1, 7, { ...STYLE.f, color: '#c9a7ff' })}
    ${trace(peil.dS, -11, 11, { ...STYLE.d1, color: '#ff6b5e' })}
    ${trace(peil.ddS, -11, 11, { ...STYLE.d2, color: '#6ee38a' })}
    ${blue ? trace(peil.dddS, -11, 11, { ...STYLE.d3, color: '#6fb6ff' }) : ''}
    ${zeroMark ? `<line x1="${X(0) + 2}" y1="${PT}" x2="${X(0) + 2}" y2="${H - PB}" stroke="#ffd166" stroke-width="4" stroke-dasharray="6 6"/>` : ''}
    ${marks.map(m => `<line x1="${X(m)}" y1="${PT}" x2="${X(m)}" y2="${H - PB}" stroke="#ffd166" stroke-width="3"/><path d="M${X(m) - 9} ${PT} h18 l-9 14z" fill="#ffd166"/>`).join('')}
    <g class="legend"><text x="${W - 30}" y="40" text-anchor="end" fill="#c9a7ff">S ——</text><text x="${W - 30}" y="64" text-anchor="end" fill="#ff6b5e">S′ – – –</text><text x="${W - 30}" y="88" text-anchor="end" fill="#6ee38a">S″ · · · ·</text>${blue ? `<text x="${W - 30}" y="112" text-anchor="end" fill="#6fb6ff">S‴ –·–·</text>` : ''}</g>
  </svg>`;
}

export function renderR6(el, game) {
  const st = () => game.store.s;
  const r = () => st().flags.r6 || {};
  const setR = patch => game.store.set(s => { s.flags.r6 = { ...(s.flags.r6 || {}), ...patch }; });

  function draw(msg = '', cls = '') {
    const f = r(), s = st();
    const rows = f.rows || Array.from({ length: 4 }, () => ({ x: '', art: '' }));
    const marks = (f.rows || []).map(row => readNumber(row.x)).filter(v => v !== null && v >= -0.05 && v <= TAU + 0.05);
    let body = '';
    if (!f.s1) body = `<p class="task left">${T.R6.schritt1}</p>
      <div class="signs"><span>roter Kanal S′:</span>${[['hoch', 'Hochpunkt'], ['null', 'Nullstelle'], ['tief', 'Tiefpunkt']].map(([v, l]) => `<button class="pill ${f.rot === v ? 'sel' : ''}" data-q="rot" data-v="${v}">${l}</button>`).join('')}</div>
      <div class="signs"><span>grüner Kanal S″:</span>${[['pos', 'positiv'], ['null', 'null'], ['neg', 'negativ']].map(([v, l]) => `<button class="pill ${f.gruen === v ? 'sel' : ''}" data-q="gruen" data-v="${v}">${l}</button>`).join('')}
      <button class="brass" id="r6-s1">Bestätigen</button></div>`;
    else if (!f.slot) body = `<p class="task left">${T.R6.einsetzen}</p><button class="slotbox open wide" id="r6-slot" aria-label="Freier Schlitz am Oszilloskop">freier Schlitz</button>`;
    else if (!s.cards.K4) body = `<p class="task left">${T.R6.karte_zuerst}</p><button class="brass" id="r6-nb">Notizbuch öffnen</button>`;
    else if (!f.s2) body = `<p class="task left">${T.R6.schritt2}</p>
      <table class="anw">${rows.map((row, i) => `<tr><td>Marke ${i + 1}</td><td><input class="wx" data-i="${i}" value="${row.x}" placeholder="x = …" autocomplete="off" spellcheck="false" maxlength="20"></td>
        <td>${['LR', 'RL'].map(a => `<button class="pill ${row.art === a ? 'sel' : ''}" data-i="${i}" data-a="${a}">${ART[a]}</button>`).join('')}</td></tr>`).join('')}</table>
      <button class="brass" id="r6-s2">Synchronisieren</button>`;
    else if (!s.solved.R6) body = `<p class="task left">${T.R6.schritt3}</p>
      <div class="signs"><label class="term"><span>Sattelpunkt ( x =</span><input id="r6-sx" value="${f.sx ?? ''}" maxlength="20" autocomplete="off"></label><label class="term"><span>| y =</span><input id="r6-sy" value="${f.sy ?? ''}" maxlength="20" autocomplete="off"></label><span class="term">)</span>
      <button class="brass" id="r6-s3">Signal festhalten</button></div>`;
    else body = `<p class="feedback ok">${T.R6.richtig}</p>`;

    el.innerHTML = `<div class="r6">
      <div class="scopebox">${scope({ blue: !!f.slot, marks: f.s2 ? peil.wendestellen.map(w => w.x) : marks, zeroMark: !f.s1 })}
        <div class="scopeinfo"><span class="typewriter">${peil.term}</span> · eine Umdrehung 0 … 2π · Bogenmaß</div></div>
      <div class="r6-step">${body}<p class="feedback ${cls}" role="status" aria-live="polite">${s.solved.R6 ? '' : msg}</p></div>
    </div>`;

    el.querySelectorAll('.signs .pill').forEach(b => b.addEventListener('click', () => { setR({ [b.dataset.q]: b.dataset.v }); draw(); }));
    el.querySelector('#r6-s1')?.addEventListener('click', () => {
      if (r().rot === 'hoch' && r().gruen === 'null') { setR({ s1: true }); game.sfx('right'); draw(T.R6.s1_ok, 'ok'); return; }
      game.store.set(z => { z.attempts.R6 = (z.attempts.R6 || 0) + 1; }); game.sfx('wrong'); draw(T.R6.s1_falsch, 'no');
    });
    el.querySelector('#r6-slot')?.addEventListener('click', () => {
      if (st().selected !== 'I9') { draw(st().inventory.includes('I9') ? 'Wähle zuerst das Steigungswerk im Tablett.' : 'Hier fehlt ein Steigungswerk. Vielleicht liegt eines im Funkraum.', ''); return; }
      game.store.set(z => { z.selected = null; z.inventory = z.inventory.filter(i => i !== 'I9'); });
      setR({ slot: true }); game.sfx('right'); game.cardAvailable('K4'); draw('Der blaue Kanal zeigt jetzt S‴.', 'ok');
    });
    el.querySelector('#r6-nb')?.addEventListener('click', () => game.openNotebook('karten', 'K4'));
    const collect = () => (r().rows || rows).map((row, i) => ({ ...row, x: el.querySelector(`.wx[data-i="${i}"]`)?.value.trim() ?? row.x }));
    el.querySelectorAll('.wx').forEach(inp => inp.addEventListener('change', () => setR({ rows: collect() }))); // kein Neuzeichnen beim Tippen
    el.querySelectorAll('.anw .pill').forEach(b => b.addEventListener('click', () => { const rr = collect(); rr[+b.dataset.i] = { ...rr[+b.dataset.i], art: b.dataset.a }; setR({ rows: rr }); draw(); }));
    el.querySelector('#r6-s2')?.addEventListener('click', () => {
      const rr = collect(); setR({ rows: rr });
      const filled = rr.filter(row => row.x !== '');
      if (filled.some(row => !row.art)) { draw('Gib für jede Marke die Art der Wendestelle an.', 'no'); return; }
      const res = checkR6Wendestellen(filled, peil.wendestellen);
      if (res.ok) { setR({ s2: true }); game.sfx('right'); draw(T.R6.s2_ok, 'ok'); return; }
      game.store.set(z => { z.attempts.R6 = (z.attempts.R6 || 0) + 1; }); game.sfx('wrong');
      draw(filled.some(row => readNumber(row.x) === null) ? T.R6.unlesbar : T.R6.marken(res), 'no');
    });
    el.querySelector('#r6-s3')?.addEventListener('click', () => {
      const sx = el.querySelector('#r6-sx').value, sy = el.querySelector('#r6-sy').value;
      setR({ sx, sy });
      const res = checkSattel(sx, sy, peil.sattel);
      if (res.ok) { game.solve('R6'); draw(); return; }
      game.store.set(z => { z.attempts.R6 = (z.attempts.R6 || 0) + 1; }); game.sfx('wrong');
      draw(res.code === 'unlesbar' ? T.R6.unlesbar : res.code === 'wert' ? T.R6.sattel_wert : T.R6.sattel_stelle, 'no');
    });
  }
  draw();
  game.redrawPuzzle = () => draw();
}
