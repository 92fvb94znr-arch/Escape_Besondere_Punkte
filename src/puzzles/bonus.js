// Bonus – Der Wetterballon (Rätselhandbuch Phase 3)
import { T } from '../data/texts.js';
import { ballon } from '../math/functions.js';

const W = 640, H = 420, PAD = 64;
const X = t => PAD + t / 4 * (W - 2 * PAD);
const Y = h => H - PAD - h / 16 * (H - 2 * PAD);

export function renderBonus(el, game) {
  const st = () => game.store.s;
  let b = st().flags.bonusB ?? 0, c = st().flags.bonusC ?? 0;
  let geflogen = st().solved.BONUS ? { b, c } : null; // Bahn erst nach dem Flug zeigen (kein Ausprobieren am Bild)

  function path(fn, upTo = 4) {
    let d = '';
    for (let i = 0; i <= 200; i++) { const t = i / 200 * upTo; const y = Math.max(-2, Math.min(18, fn(t))); d += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(y).toFixed(1); }
    return d;
  }
  function draw(msg = '', cls = '') {
    const solved = !!st().solved.BONUS;
    el.innerHTML = `
    <div class="bonus">
      <div class="paper ballonbox">
        <p class="task left">${T.BONUS.auftrag}</p>
        <p class="formula">${T.BONUS.einheiten}</p>
        <div class="dials">
          ${[['b', b], ['c', c]].map(([k, v]) => `<div class="dial"><span>${k} =</span><button class="brass small" data-k="${k}" data-d="-1" aria-label="${k} verkleinern">−</button><output>${v}</output><button class="brass small" data-k="${k}" data-d="1" aria-label="${k} vergrößern">+</button></div>`).join('')}
        </div>
        <button class="brass" id="bonus-go" ${solved ? 'disabled' : ''}>${T.BONUS.starten}</button>
        <p class="feedback ${cls}" role="status" aria-live="polite">${msg}</p>
      </div>
      <svg viewBox="0 0 ${W} ${H}" class="ballonsky" role="img" aria-label="Flugbahn des Wetterballons">
        <rect width="${W}" height="${H}" rx="14" fill="#cfe0ee"/>
        ${[0, 1, 2, 3, 4].map(t => `<line x1="${X(t)}" y1="${PAD}" x2="${X(t)}" y2="${H - PAD}" stroke="#a9bfd2"/><text x="${X(t)}" y="${H - PAD + 26}" text-anchor="middle" class="tick">${t * 10} min</text>`).join('')}
        ${[0, 4, 8, 12, 16].map(h => `<line x1="${PAD}" y1="${Y(h)}" x2="${W - PAD}" y2="${Y(h)}" stroke="#a9bfd2"/><text x="${PAD - 8}" y="${Y(h) + 6}" text-anchor="end" class="tick">${h * 100}</text>`).join('')}
        <text x="${PAD}" y="${PAD - 14}" class="tick">Höhe in m</text>
        ${geflogen && geflogen.b === b && geflogen.c === c ? `<path id="flug" d="${path(ballon.h(b, c))}" fill="none" stroke="#6B3FA0" stroke-width="4"/>` : ''}
        <g id="ballon"><ellipse cx="0" cy="-26" rx="18" ry="22" fill="#C8382E"/><line x1="0" y1="-4" x2="0" y2="10" stroke="#333"/><rect x="-5" y="10" width="10" height="8" fill="#555"/></g>
      </svg>
    </div>`;
    const bal = el.querySelector('#ballon');
    bal.setAttribute('transform', `translate(${X(0)} ${Y(0)})`);
    el.querySelectorAll('[data-k]').forEach(btn => btn.addEventListener('click', () => {
      const k = btn.dataset.k, v = Math.max(-20, Math.min(20, (k === 'b' ? b : c) + +btn.dataset.d));
      if (k === 'b') b = v; else c = v;
      game.store.set(s => { s.flags.bonusB = b; s.flags.bonusC = c; }); game.sfx('ratchet'); draw();
    }));
    el.querySelector('#bonus-go').addEventListener('click', () => {
      const h = ballon.h(b, c);
      const ok = b === ballon.loesung.b && c === ballon.loesung.c;
      // Animation des tatsächlichen Verlaufs der eingestellten Funktion
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      let t0 = null;
      const step = ts => {
        if (t0 === null) t0 = ts;
        const t = Math.min(4, (ts - t0) / 1000);
        bal.setAttribute('transform', `translate(${X(t)} ${Y(Math.max(-2, Math.min(18, h(t))))})`);
        if (t < 4 && !reduce) requestAnimationFrame(step); else finish();
      };
      const finish = () => {
        geflogen = { b, c };
        if (ok) { game.solve('BONUS'); draw(T.BONUS.richtig, 'ok'); return; }
        game.store.set(s => { s.attempts.BONUS = (s.attempts.BONUS || 0) + 1; }); game.sfx('wrong');
        let sinkt = false; for (let t = 0; t < 4; t += 0.01) if (h(t + 0.01) < h(t) - 1e-9) sinkt = true;
        draw(sinkt ? T.BONUS.sinkt : T.BONUS.keinHalt, 'no');
      };
      if (reduce) finish(); else requestAnimationFrame(step);
    });
  }
  draw();
}
