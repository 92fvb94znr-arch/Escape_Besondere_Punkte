// Finale – Die Prognosetafel (Rätselhandbuch Phase 3) und Warnformular
import { T } from '../data/texts.js';
import { prognose } from '../math/functions.js';
import { checkFrage, checkWarnung } from '../math/validate.js';
import { plotSVG } from './widgets/plot.js';

const W = 720, H = 430, PAD = { l: 70, r: 20, t: 16, b: 44 };
const X = t => PAD.l + (t + 1) / 12 * (W - PAD.l - PAD.r);
const Y = p => PAD.t + (1006 - p) / 16 * (H - PAD.t - PAD.b);
const pad2 = n => String(n).padStart(2, '0');

export function renderFinale(el, game) {
  const st = () => game.store.s;
  const r = () => st().flags.fin || {};
  const setR = patch => game.store.set(s => { s.flags.fin = { ...(s.flags.fin || {}), ...patch }; });

  function board(f) {
    const svg = plotSVG({
      fn: prognose.p, x0: -1, x1: 11, y0: 990, y1: 1006, w: W, h: H, kind: 'f', pad: PAD,
      xTicks: [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(v => ({ v, label: v % 2 ? '' : `${pad2((3 + v + 24) % 24)}:00` })),
      yTicks: [990, 994, 998, 1002, 1006].map(v => ({ v, label: v })), yLabel: 'p in hPa',
    });
    const marks = prognose.fragen.filter(q => f[q.id]).map((q, i) => `<g class="mark"><circle cx="${X(q.t)}" cy="${Y(prognose.p(q.t))}" r="10" fill="#B08D57" stroke="#2a1b10" stroke-width="3"/><text x="${X(q.t) + 12}" y="${Y(prognose.p(q.t)) - 12}" class="marktext">${prognose.fragen.indexOf(q) + 1}</text></g>`).join('');
    return svg.replace('</svg>', marks + '</svg>');
  }

  function draw(msgs = {}) {
    const f = r();
    const all = prognose.fragen.every(q => f[q.id]);
    el.innerHTML = `
    <div class="fin">
      <article class="paper tafel">
        <p class="formula"><i>p</i>(<i>t</i>) = 0,002<i>t</i>⁵ − 0,06<i>t</i>⁴ + 0,63<i>t</i>³ − 2,43<i>t</i>² + 1005</p>
        <p class="units typewriter">${T.FIN.einheiten}</p>
        <div class="strip">${board(f)}</div>
        ${all ? `<p class="feedback ok">${T.FIN.alle}</p>` : `<p class="hand small">${T.FIN.auftrag}</p>`}
      </article>
      <div class="fragen">
        ${prognose.fragen.map((q, i) => {
          const d = (f.inputs || {})[q.id] || {};
          const done = !!f[q.id];
          return `<div class="frage ${done ? 'done' : ''}">
            <p><b>${i + 1}.</b> ${q.text}</p>
            ${done ? `<p class="ok">✓ (${String(q.t.toFixed(2)).replace('.', ',')} | ${prognose.p(q.t).toFixed(1).replace('.', ',')}) · ${q.art}${q.angabe ? ' · 04:54 Uhr' : ''}</p>` : `
            <div class="row">( t = <input data-q="${q.id}" data-k="t" value="${d.t ?? ''}" autocomplete="off" maxlength="20"> | p = <input data-q="${q.id}" data-k="p" value="${d.p ?? ''}" autocomplete="off" maxlength="20"> )
              ${q.angabe ? `Uhrzeit <input data-q="${q.id}" data-k="u" value="${d.u ?? ''}" placeholder="hh:mm" autocomplete="off" maxlength="10">` : ''}
              <button class="brass small" data-set="${q.id}">${T.FIN.setzen}</button></div>
            <p class="feedback no" role="status">${msgs[q.id] || ''}</p>`}
          </div>`;
        }).join('')}
      </div>
    </div>`;

    const collect = () => {
      const inputs = { ...(r().inputs || {}) };
      el.querySelectorAll('input[data-q]').forEach(i => { inputs[i.dataset.q] = { ...(inputs[i.dataset.q] || {}), [i.dataset.k]: i.value }; });
      return inputs;
    };
    el.querySelectorAll('input[data-q]').forEach(i => i.addEventListener('change', () => setR({ inputs: collect() })));
    el.querySelectorAll('[data-set]').forEach(b => b.addEventListener('click', () => {
      const inputs = collect(); setR({ inputs });
      const q = prognose.fragen.find(x => x.id === b.dataset.set), d = inputs[q.id] || {};
      const res = checkFrage(q, prognose.fragen, d.p, d.t, d.u, prognose.p);
      if (res.ok) {
        setR({ [q.id]: true }); game.sfx('right');
        if (q.angabe) game.store.set(s => { s.answers.druckabfall = '04:54 Uhr'; });
        if (prognose.fragen.every(x => r()[x.id])) game.solve('FIN');
        draw(); return;
      }
      game.store.set(s => { s.attempts.FIN = (s.attempts.FIN || 0) + 1; }); game.sfx('wrong');
      let msg = T.FIN[res.code];
      if (res.code && res.code.startsWith('verwechselt:')) msg = T.FIN.verwechselt[`${q.id}>${res.code.split(':')[1]}`] || T.FIN.verwechselt.default;
      draw({ [q.id]: msg || T.FIN.stelle });
    }));
  }
  draw();
}

export function renderWarnung(el, game) {
  const st = () => game.store.s;
  const f0 = st().flags.warn || {};
  el.innerHTML = `
  <form class="paper warnung" onsubmit="return false">
    <h3 class="typewriter">WETTERWARTE HOHER KAMM · STURMWARNUNG</h3>
    <p>${T.WARN.auftrag}</p>
    <label>${T.WARN.druckabfall}<input id="wd" value="${f0.druckabfall ?? ''}" placeholder="hh:mm" maxlength="10" autocomplete="off"></label>
    <label>${T.WARN.sturmspitze}<span class="row"><input id="wsu" value="${f0.spitzeUhr ?? ''}" placeholder="hh:mm" maxlength="10" autocomplete="off"><input id="wsv" value="${f0.spitzeV ?? ''}" placeholder="km/h" maxlength="10" autocomplete="off"></span></label>
    <label>${T.WARN.richtung}<input id="wr" value="${f0.richtung ?? ''}" placeholder="im Bogenmaß" maxlength="12" autocomplete="off"></label>
    <button class="brass" id="warn-ok">${T.WARN.pruefen}</button>
    <p class="feedback" role="status" aria-live="polite"></p>
  </form>`;
  el.querySelector('#warn-ok').addEventListener('click', () => {
    const f = { druckabfall: el.querySelector('#wd').value, spitzeUhr: el.querySelector('#wsu').value, spitzeV: el.querySelector('#wsv').value, richtung: el.querySelector('#wr').value };
    game.store.set(s => { s.flags.warn = f; });
    const res = checkWarnung(f);
    const fb = el.querySelector('.feedback');
    if (res.ok) { fb.textContent = T.WARN.ok; fb.className = 'feedback ok'; game.solve('WARN'); return; }
    game.store.set(s => { s.attempts.WARN = (s.attempts.WARN || 0) + 1; }); game.sfx('wrong');
    fb.textContent = res.fehler.map(k => T.WARN.fehler[k]).join(' '); fb.className = 'feedback no';
  });
}
