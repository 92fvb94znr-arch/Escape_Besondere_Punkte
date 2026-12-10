// R1 – Die vertauschten Schreibstreifen (Rätselhandbuch Phase 3)
import { T } from '../data/texts.js';
import { streifen } from '../math/functions.js';
import { checkStreifen } from '../math/validate.js';
import { plotSVG } from './widgets/plot.js';

const W = 330, H = 150;
const RANGE = { A: [998, 1014], B: [999, 1006], C: [998, 1006], D: [999, 1013] };
const TRANGE = { 1: [-4, 4], 2: [-6, 2], 3: [-2, 9], 4: [-5, 1] };
const POOL_ORDER = ['2', '4', '1', '3']; // feste, gemischte Reihenfolge im Vorrat

const xTicks = [0, 2, 4, 6].map(v => ({ v, label: v + ' h' }));
const druckSVG = k => plotSVG({ fn: streifen.druck[k], x0: 0, x1: 6, y0: RANGE[k][0], y1: RANGE[k][1], w: W, h: H, kind: 'f', xTicks, pad: { l: 30, r: 30, t: 12, b: 36 } });
const tendSVG = n => plotSVG({ fn: streifen.tendenz[n], x0: 0, x1: 6, y0: TRANGE[n][0], y1: TRANGE[n][1], w: W, h: H, kind: 'd1', xTicks, zero: true, pad: { l: 30, r: 30, t: 12, b: 36 } });

export function renderR1(el, game) {
  const st = () => game.store.s;
  let place = { ...(st().flags.r1Place || {}) };   // { A: '3', … }
  let picked = null;

  function draw(msg = '', cls = '') {
    const used = new Set(Object.values(place));
    el.innerHTML = `
    <div class="r1">
      <p class="task">${T.R1.auftrag}</p>
      <div class="lighttable">
        ${['A', 'B', 'C', 'D'].map(k => `
          <div class="col">
            <div class="strip-card druck"><span class="tag">${k}</span>${druckSVG(k)}</div>
            <button class="slot ${place[k] ? 'full' : ''}" data-k="${k}" aria-label="Tendenzstreifen unter ${k} ${place[k] ? '(belegt mit ' + place[k] + ')' : '(leer)'}">
              ${place[k] ? `<span class="tag t">${place[k]}</span>${tendSVG(place[k])}` : '<span class="hint">Tendenzstreifen hierher</span>'}
            </button>
          </div>`).join('')}
      </div>
      <div class="pool" aria-label="Lose Tendenzstreifen">
        ${POOL_ORDER.map(n => used.has(n) ? `<div class="strip-card empty"></div>` :
          `<button class="strip-card tend ${picked === n ? 'sel' : ''}" data-n="${n}" aria-pressed="${picked === n}" aria-label="Tendenzstreifen ${n}"><span class="tag t">${n}</span>${tendSVG(n)}</button>`).join('')}
      </div>
      <div class="r1-foot">
        <span class="legend">Schild am Leuchttisch: <b>TENDENZ = Anstieg der Druckkurve</b></span>
        <button class="brass big check" ${Object.keys(place).length === 4 ? '' : 'disabled'}>${T.R1.pruefen}</button>
      </div>
      <p class="feedback ${cls}" role="status" aria-live="polite">${msg}</p>
    </div>`;

    el.querySelectorAll('.tend').forEach(b => b.addEventListener('click', () => { picked = picked === b.dataset.n ? null : b.dataset.n; game.sfx('select'); draw(); }));
    el.querySelectorAll('.slot').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.k;
      if (picked) { place[k] = picked; picked = null; game.sfx('pickup'); }
      else if (place[k]) { delete place[k]; game.sfx('select'); }
      game.store.set(s => { s.flags.r1Place = { ...place }; });
      draw();
    }));
    el.querySelector('.check').addEventListener('click', () => {
      const res = checkStreifen(place, streifen.loesung);
      if (res.ok) { draw(T.R1.richtig, 'ok'); game.solve('R1'); return; }
      game.store.set(s => { s.attempts.R1 = (s.attempts.R1 || 0) + 1; });
      game.sfx('wrong');
      draw(T.R1.falsch, 'no');
    });
  }
  draw();
}
