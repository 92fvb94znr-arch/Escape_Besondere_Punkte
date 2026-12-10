// R7 – Das vereiste Anemometer (Rätselhandbuch Phase 3)
import { T } from '../data/texts.js';
import { wind } from '../math/functions.js';
import { checkR7 } from '../math/validate.js';
import { readNumber } from '../math/parser.js';
import { plotSVG } from './widgets/plot.js';

const W = 620, H = 330, PAD = { l: 60, r: 20, t: 16, b: 44 };
const X = t => PAD.l + t / 9 * (W - PAD.l - PAD.r);
const pad2 = n => String(n).padStart(2, '0');

export function renderR7(el, game) {
  const st = () => game.store.s;
  const r = () => st().flags.r7 || {};
  const setR = patch => game.store.set(s => { s.flags.r7 = { ...(s.flags.r7 || {}), ...patch }; });

  function drumSVG(f) {
    const marks = [f.spitzeT, f.zunahmeT].map(readNumber).filter(v => v !== null && v >= 0 && v <= 9);
    const svg = plotSVG({
      fn: wind.v, x0: 0, x1: 9, y0: 0, y1: 140, w: W, h: H, kind: 'f', pad: PAD,
      xTicks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => ({ v, label: v % 2 ? '' : `${pad2(5 + v)}:00` })),
      yTicks: [0, 40, 80, 120].map(v => ({ v, label: v })), yLabel: 'v in km/h',
    });
    const orkan = `<line x1="${PAD.l}" x2="${W - PAD.r}" y1="${PAD.t + (140 - 118) / 140 * (H - PAD.t - PAD.b)}" y2="${PAD.t + (140 - 118) / 140 * (H - PAD.t - PAD.b)}" stroke="#C8382E" stroke-width="2" stroke-dasharray="10 6"/><text x="${W - PAD.r - 6}" y="${PAD.t + (140 - 118) / 140 * (H - PAD.t - PAD.b) - 6}" text-anchor="end" class="tick" fill="#C8382E">Orkan</text>`;
    const ms = marks.map(t => `<line x1="${X(t)}" x2="${X(t)}" y1="${PAD.t}" y2="${H - PAD.b}" stroke="#E8A24A" stroke-width="3"/>`).join('');
    return svg.replace('</svg>', orkan + ms + '</svg>');
  }

  function draw(msg = '', cls = '', teil = 0) {
    const f = r(), solved = !!st().solved.R7;
    const anw = f.anw || [{ x: '', art: '' }, { x: '', art: '' }];
    const ws = f.ws || ['', ''];
    const inp = (id, val, ph, w = 130) => `<input id="${id}" value="${val ?? ''}" placeholder="${ph}" style="width:${w}px" autocomplete="off" spellcheck="false" maxlength="20" ${solved ? 'disabled' : ''}>`;
    el.innerHTML = `
    <div class="r7">
      <div class="r7-left">
        <article class="paper windcard">
          <p class="hand">${T.R7.karte}</p>
          <p class="formula"><i>v</i>(<i>t</i>) = 60<i>t</i>² · e<sup>−0,5<i>t</i></sup></p>
          <p class="units typewriter">${T.R7.einheiten}</p>
          <div class="strip">${drumSVG(f)}</div>
          <p class="caption typewriter">${T.R7.beaufort}</p>
        </article>
      </div>
      <form class="paper protokoll" onsubmit="return false" aria-label="Messprotokoll">
        <h3 class="typewriter">MESSPROTOKOLL · WIND</h3>
        <fieldset class="${teil === 1 ? 'err' : ''}"><legend>${T.R7.t1}</legend>
          ${anw.map((a, i) => `<div class="row">t = ${inp('a' + i, a.x, '…', 110)} ${['HOCH', 'TIEF', 'OFFEN'].map(k => `<button type="button" class="pill ${a.art === k ? 'sel' : ''}" data-i="${i}" data-a="${k}" ${solved ? 'disabled' : ''}>${k}</button>`).join('')}</div>`).join('')}
        </fieldset>
        <fieldset class="${teil === 2 ? 'err' : ''}"><legend>${T.R7.t2}</legend>
          <div class="row">t = ${inp('st', f.spitzeT, '…', 110)} v = ${inp('sv', f.spitzeV, '… km/h', 150)} Uhrzeit ${inp('su', f.spitzeUhr, 'hh:mm', 120)}</div>
        </fieldset>
        <fieldset class="${teil === 3 ? 'err' : ''}"><legend>${T.R7.t3}</legend>
          <div class="row">Wendestellen: t = ${inp('w0', ws[0], '…', 110)} und t = ${inp('w1', ws[1], '…', 110)}</div>
          <div class="row">stärkste Zunahme bei t = ${inp('zt', f.zunahmeT, '…', 110)} Uhrzeit ${inp('zu', f.zunahmeUhr, 'hh:mm', 120)}</div>
        </fieldset>
        ${solved ? '' : `<button type="button" class="brass" id="r7-check">${T.R7.pruefen}</button>`}
        <p class="feedback ${cls}" role="status" aria-live="polite">${msg}</p>
      </form>
    </div>`;

    const collect = () => ({
      anw: anw.map((a, i) => ({ ...a, x: el.querySelector('#a' + i).value.trim() })),
      spitzeT: el.querySelector('#st').value, spitzeV: el.querySelector('#sv').value, spitzeUhr: el.querySelector('#su').value,
      ws: [el.querySelector('#w0').value, el.querySelector('#w1').value],
      zunahmeT: el.querySelector('#zt').value, zunahmeUhr: el.querySelector('#zu').value,
    });
    el.querySelectorAll('input').forEach(i => i.addEventListener('change', () => setR(collect())));
    el.querySelectorAll('.pill').forEach(b => b.addEventListener('click', () => {
      const c = collect(); c.anw[+b.dataset.i].art = b.dataset.a; setR(c); draw();
    }));
    el.querySelector('#r7-check')?.addEventListener('click', () => {
      const c = collect(); setR(c);
      const res = checkR7(c, wind);
      if (res.ok) { game.solve('R7'); draw(T.R7.richtig, 'ok'); return; }
      game.store.set(z => { z.attempts.R7 = (z.attempts.R7 || 0) + 1; }); game.sfx('wrong');
      draw(T.R7[res.code] || 'Das Protokoll wird nicht angenommen.', 'no', res.teil);
    });
  }
  draw();
}
