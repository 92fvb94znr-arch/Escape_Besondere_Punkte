// R3 – Das Differenziergetriebe (Rätselhandbuch Phase 3): Einführung von f''
import { T } from '../data/texts.js';
import { heute } from '../math/functions.js';
import { checkR3Marken, checkTerm } from '../math/validate.js';
import { plotSVG } from './widgets/plot.js';

const W = 400, H = 250, PAD = { l: 34, r: 24, t: 16, b: 40 };
const xTicks = [0, 1, 2, 3, 4, 5, 6].map(v => ({ v, label: v % 2 ? '' : v + ' h' }));
const X = t => PAD.l + t / 6 * (W - PAD.l - PAD.r);

export function drum(kind, fn, y0, y1, extra = '') {
  const svg = fn ? plotSVG({ fn, x0: 0, x1: 6, y0, y1, w: W, h: H, kind, xTicks, zero: kind !== 'f', pad: PAD }) : plotSVG({ fn: () => NaN, x0: 0, x1: 6, y0, y1, w: W, h: H, kind: 'd2', xTicks, zero: true, pad: PAD });
  return svg.replace('</svg>', extra + '</svg>');
}

export function renderR3(el, game) {
  const st = () => game.store.s;
  const r = () => st().flags.r3 || {};
  const setR = patch => game.store.set(s => { s.flags.r3 = { ...(s.flags.r3 || {}), ...patch }; });

  function draw(msg = '', cls = '') {
    const f = r();
    const slotted = !!f.slot;
    const markOk = !!f.marksOk;
    const solved = !!st().solved.R3;
    const markLine = f.t != null ? `<line x1="${X(f.t)}" y1="${PAD.t}" x2="${X(f.t)}" y2="${H - PAD.b}" stroke="#2E7D32" stroke-width="4" stroke-dasharray="6 5"/><circle cx="${X(f.t)}" cy="${(H - PAD.b + PAD.t) / 2}" r="9" fill="#2E7D32"/>` : '';
    el.innerHTML = `
    <div class="r3">
      <div class="bench">
        <div class="slotbox" data-slot="vor1"><span>Schlitz</span></div>
        <figure class="drumcard"><figcaption class="plate">DRUCK</figcaption>${drum('f', heute.p, 1001, 1009.5)}</figure>
        <div class="slotbox full"><span>Steigungs&shy;werk</span></div>
        <figure class="drumcard"><figcaption class="plate">TENDENZ</figcaption>${drum('d1', heute.dp, -4.5, 1)}</figure>
        <button class="slotbox ${slotted ? 'full' : 'open'}" data-slot="zwischen23" ${slotted ? 'disabled' : ''} aria-label="Leerer Schlitz zwischen Schreiber 2 und 3">${slotted ? '<span>Steigungs&shy;werk</span>' : '<span>leer</span>'}</button>
        <figure class="drumcard third ${solved ? 'running' : ''}"><figcaption class="plate">${solved ? 'ÄNDERUNG DER TENDENZ' : '— ohne Schild —'}</figcaption>
          <div class="drum3">${solved ? drum('d2', heute.ddp, -3.5, 3.5) : drum('d2', null, -3.5, 3.5, markLine)}</div></figure>
      </div>
      <p class="schild typewriter">${T.R3.schild1}</p>
      <div class="r3-step">
        ${solved ? `<p class="feedback ok">${T.R3.richtig}</p>` :
          !slotted ? `<p class="task">${T.R3.schritt1}</p>` :
          !markOk ? `<p class="task">${T.R3.schritt2}</p>
            <div class="signs">
              <span>links der Marke:</span>${['ueber', 'unter'].map(v => `<button class="pill ${f.links === v ? 'sel' : ''}" data-side="links" data-v="${v}">${v === 'ueber' ? 'über null' : 'unter null'}</button>`).join('')}
              <span>rechts der Marke:</span>${['ueber', 'unter'].map(v => `<button class="pill ${f.rechts === v ? 'sel' : ''}" data-side="rechts" data-v="${v}">${v === 'ueber' ? 'über null' : 'unter null'}</button>`).join('')}
              <button class="brass" id="r3-marks">Schreiber anlaufen lassen</button>
            </div>` :
          `<label class="term"><span>${T.R3.schritt3}</span><input id="r3-term" inputmode="text" autocomplete="off" spellcheck="false" maxlength="60" placeholder="Term in t"></label>
           <button class="brass" id="r3-check">Einstellen</button>`}
        ${solved ? '' : `<p class="feedback ${cls}" role="status" aria-live="polite">${msg}</p>`}
      </div>
    </div>`;

    // Schritt 1: Steigungswerk einsetzen (im Tablett ausgewählt)
    el.querySelectorAll('[data-slot]').forEach(b => b.addEventListener('click', () => {
      if (slotted) return;
      if (st().selected !== 'I3') { draw(st().inventory.includes('I3') ? 'Wähle zuerst das Steigungswerk im Tablett.' : 'Hier fehlt ein Teil. Vielleicht liegt eines in der Kammer.', ''); return; }
      game.store.set(s => { s.selected = null; });
      if (b.dataset.slot !== 'zwischen23') { game.sfx('wrong'); draw(T.R3.knirscht, 'no'); return; }
      game.store.set(s => { s.inventory = s.inventory.filter(i => i !== 'I3'); });
      setR({ slot: true }); game.sfx('right'); draw();
    }));
    // Schritt 2: Marke auf der leeren Trommel
    const d3 = el.querySelector('.drum3 svg');
    if (d3 && slotted && !markOk && !solved) {
      d3.style.cursor = 'crosshair';
      d3.addEventListener('click', ev => {
        const rc = d3.getBoundingClientRect();
        const x = (ev.clientX - rc.left) / rc.width * W;
        const t = Math.round(Math.min(6, Math.max(0, (x - PAD.l) / (W - PAD.l - PAD.r) * 6)) * 10) / 10;
        setR({ t }); game.sfx('ratchet'); draw();
      });
    }
    el.querySelectorAll('.pill').forEach(b => b.addEventListener('click', () => { setR({ [b.dataset.side]: b.dataset.v }); draw(); }));
    el.querySelector('#r3-marks')?.addEventListener('click', () => {
      const res = checkR3Marken(r().t ?? null, r().links, r().rechts);
      if (res.ok) { setR({ marksOk: true }); game.sfx('right'); draw(T.R3.marken_ok, 'ok'); return; }
      game.store.set(s => { s.attempts.R3 = (s.attempts.R3 || 0) + 1; }); game.sfx('wrong');
      const msg = res.code === 'keineMarke' ? 'Setze zuerst eine Marke auf die leere Trommel.' : res.code === 'nullstelleF1' ? T.R3.marken_f1 : res.code === 'vorzeichen' ? T.R3.marken_vz : T.R3.marken_falsch;
      draw(msg, 'no');
    });
    // Schritt 3: Term
    const inp = el.querySelector('#r3-term');
    const submit = () => {
      const v = inp.value;
      const res = checkTerm(v, heute.ddp, 't');
      if (res.ok) { game.solve('R3'); draw(); return; }
      game.store.set(s => { s.attempts.R3 = (s.attempts.R3 || 0) + 1; }); game.sfx('wrong');
      const neg = checkTerm(v, t => -heute.ddp(t), 't').ok;
      draw(res.code === 'unlesbar' ? T.R3.unlesbar : neg ? T.R3.vorzeichen : T.R3.term_falsch, 'no');
      const again = el.querySelector('#r3-term'); if (again) { again.value = v; again.focus(); }
    };
    el.querySelector('#r3-check')?.addEventListener('click', submit);
    inp?.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
  }
  draw();
  game.redrawPuzzle = () => draw();
}
