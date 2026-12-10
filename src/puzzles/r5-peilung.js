// R5 – Die Peilantenne (Rätselhandbuch Phase 3), Bogenmaß
import { T } from '../data/texts.js';
import { peil } from '../math/functions.js';
import { checkR5Anwaerter, checkR5Winkel } from '../math/validate.js';
import { readNumber } from '../math/parser.js';

const ARTEN = ['HOCH', 'TIEF', 'OFFEN'];
const TAU = 2 * Math.PI;
const CX = 230, CY = 230, R = 190;

export function renderR5(el, game) {
  const st = () => game.store.s;
  const r = () => st().flags.r5 || {};
  const setR = patch => game.store.set(s => { s.flags.r5 = { ...(s.flags.r5 || {}), ...patch }; });

  function wheelSVG(angle) {
    const labels = [['0', 0], ['π/2', Math.PI / 2], ['π', Math.PI], ['3π/2', 3 * Math.PI / 2]];
    return `<svg viewBox="0 0 460 460" class="wheel" role="slider" tabindex="0" aria-label="Peil-Handrad" aria-valuetext="${angle.toFixed(2)}">
      <defs><radialGradient id="r5-wh" cx="0.45" cy="0.4" r="0.7"><stop offset="0" stop-color="#3a3a3e"/><stop offset="1" stop-color="#0e0e10"/></radialGradient>
      <linearGradient id="r5-br" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2c48a"/><stop offset="1" stop-color="#6e5530"/></linearGradient></defs>
      <circle cx="${CX}" cy="${CY}" r="${R + 26}" fill="url(#r5-br)"/>
      ${Array.from({ length: 64 }, (_, i) => { const a = i / 64 * TAU, big = i % 16 === 0; return `<line x1="${CX + (R + 4) * Math.sin(a)}" y1="${CY - (R + 4) * Math.cos(a)}" x2="${CX + (R + (big ? 24 : 14)) * Math.sin(a)}" y2="${CY - (R + (big ? 24 : 14)) * Math.cos(a)}" stroke="#2a1b10" stroke-width="${big ? 4 : 2}"/>`; }).join('')}
      ${labels.map(([t, a]) => `<text x="${CX + (R - 30) * Math.sin(a)}" y="${CY - (R - 30) * Math.cos(a) + 9}" text-anchor="middle" class="wheellabel">${t}</text>`).join('')}
      <g transform="rotate(${angle * 180 / Math.PI} ${CX} ${CY})">
        <circle cx="${CX}" cy="${CY}" r="${R - 60}" fill="url(#r5-wh)" stroke="#000" stroke-width="4"/>
        ${[0, 1, 2, 3, 4, 5].map(i => `<line x1="${CX}" y1="${CY}" x2="${CX + (R - 64) * Math.sin(i * Math.PI / 3)}" y2="${CY - (R - 64) * Math.cos(i * Math.PI / 3)}" stroke="#2c2c30" stroke-width="16"/>`).join('')}
        <circle cx="${CX}" cy="${CY - R + 80}" r="16" fill="#C8382E" stroke="#000" stroke-width="3"/>
        <circle cx="${CX}" cy="${CY}" r="28" fill="url(#r5-br)"/>
      </g></svg>`;
  }
  function meterSVG(angle) {
    // grob: Zeigerausschlag folgt S, aber die Skala hat nur drei Bereiche (zu grob zum Ablesen)
    const v = peil.S(angle) / 6, a = -60 + 120 * Math.max(0, Math.min(1, v));
    return `<svg viewBox="0 0 300 170" class="meter" aria-label="Signalstärke (grobe Anzeige)"><path d="M30 150 A120 120 0 0 1 270 150" fill="#efe6d2" stroke="#6e5530" stroke-width="6"/>
      <path d="M58 92 L74 104 M150 32 V50 M242 92 L226 104" stroke="#2a1b10" stroke-width="4"/><text x="150" y="128" text-anchor="middle" class="meterlabel">SIGNAL</text>
      <line x1="150" y1="150" x2="150" y2="44" stroke="#C8382E" stroke-width="4" transform="rotate(${a} 150 150)"/><circle cx="150" cy="150" r="10" fill="#2a1b10"/></svg>`;
  }

  function draw(msg = '', cls = '') {
    const f = r(), s = st();
    const rows = f.rows || [{ x: '', art: '' }, { x: '', art: '' }, { x: '', art: '' }];
    const angle = f.angle ?? 0;
    el.innerHTML = `
    <div class="r5">
      <article class="paper messblatt">
        <p class="formula">${peil.term.replace('S(x)', '<i>S</i>(<i>x</i>)')}</p>
        <p class="units typewriter">${T.R5.messblatt}</p>
        ${!f.s1 ? `<p class="task left">${T.R5.schritt1}</p>
          <table class="anw">${rows.map((row, i) => `<tr><td>Anwärter ${i + 1}</td><td><input class="ax" data-i="${i}" value="${row.x}" placeholder="x = …" autocomplete="off" spellcheck="false" maxlength="20"></td>
            <td>${ARTEN.map(a => `<button class="pill ${row.art === a ? 'sel' : ''}" data-i="${i}" data-a="${a}">${a}</button>`).join('')}</td></tr>`).join('')}</table>
          <button class="brass" id="r5-s1">Ins Messblatt eintragen</button>` :
          `<table class="anw done">${(f.rows || []).map(row => `<tr><td>x = ${row.x}</td><td><b>${row.art}</b></td></tr>`).join('')}</table>
           <p class="task left">${T.R5.schritt2}</p>
           <label class="term"><span>Peilwinkel x =</span><input id="r5-angle" value="${f.angleText ?? ''}" placeholder="im Bogenmaß" autocomplete="off" spellcheck="false" maxlength="20"></label>
           <button class="brass" id="r5-check">Peilung einloggen</button>`}
        <p class="feedback ${cls}" role="status" aria-live="polite">${msg}</p>
      </article>
      <section class="antenna">
        <div class="sign">ACHTUNG: STATION RECHNET IN 2π<br>RECHENGERÄTE UMSTELLEN</div>
        ${wheelSVG(angle)}
        ${meterSVG(angle)}
        <p class="angle-readout">Handrad: ${angle.toFixed(2).replace('.', ',')}</p>
      </section>
    </div>`;

    el.querySelectorAll('.ax').forEach(inp => inp.addEventListener('change', () => {
      const rr = [...(r().rows || rows)]; rr[+inp.dataset.i] = { ...rr[+inp.dataset.i], x: inp.value }; setR({ rows: rr });
    }));
    el.querySelectorAll('.anw .pill').forEach(b => b.addEventListener('click', () => {
      const rr = [...(r().rows || rows)].map((row, i) => ({ ...row, x: el.querySelector(`.ax[data-i="${i}"]`)?.value ?? row.x }));
      rr[+b.dataset.i] = { ...rr[+b.dataset.i], art: b.dataset.a }; setR({ rows: rr }); draw();
    }));
    el.querySelector('#r5-s1')?.addEventListener('click', () => {
      const rr = (r().rows || rows).map((row, i) => ({ ...row, x: el.querySelector(`.ax[data-i="${i}"]`).value.trim() }));
      setR({ rows: rr });
      const filled = rr.filter(row => row.x !== '');
      if (filled.some(row => !row.art)) { draw('Entscheide für jeden Anwärter HOCH, TIEF oder OFFEN.', 'no'); return; }
      const res = checkR5Anwaerter(filled, peil.anwaerter);
      if (res.ok) { setR({ s1: true }); game.sfx('right'); draw(T.R5.s1_ok, 'ok'); return; }
      game.store.set(z => { z.attempts.R5 = (z.attempts.R5 || 0) + 1; }); game.sfx('wrong');
      draw(res.code === 'art' ? T.R5.art(res.wrong) : T.R5[res.code], 'no');
    });
    // Handrad ziehen
    const wheel = el.querySelector('.wheel');
    let drag = false;
    const angleAt = ev => { const b = wheel.getBoundingClientRect(); const x = (ev.clientX - b.left) / b.width * 460 - CX, y = (ev.clientY - b.top) / b.height * 460 - CY; return ((Math.atan2(x, -y) % TAU) + TAU) % TAU; };
    const setAngle = a => {
      const v = Math.round(a * 100) / 100 % 6.28;
      setR({ angle: v, angleText: f.s1 ? v.toFixed(2).replace('.', ',') : r().angleText });
      wheel.querySelector('g').setAttribute('transform', `rotate(${v * 180 / Math.PI} ${CX} ${CY})`);
      el.querySelector('.meter').outerHTML = meterSVG(v);
      el.querySelector('.angle-readout').textContent = `Handrad: ${v.toFixed(2).replace('.', ',')}`;
      const ai = el.querySelector('#r5-angle'); if (ai) ai.value = v.toFixed(2).replace('.', ',');
    };
    wheel.addEventListener('pointerdown', ev => { drag = true; wheel.setPointerCapture(ev.pointerId); setAngle(angleAt(ev)); game.sfx('ratchet'); ev.preventDefault(); });
    wheel.addEventListener('pointermove', ev => { if (drag) setAngle(angleAt(ev)); });
    wheel.addEventListener('pointerup', () => { drag = false; });
    wheel.addEventListener('keydown', ev => { const d = { ArrowRight: 0.01, ArrowUp: 0.01, ArrowLeft: -0.01, ArrowDown: -0.01, PageUp: 0.1, PageDown: -0.1 }[ev.key]; if (d) { setAngle(((r().angle ?? 0) + d + TAU) % TAU); ev.preventDefault(); } });
    const ai = el.querySelector('#r5-angle');
    ai?.addEventListener('change', () => { const v = readNumber(ai.value); setR({ angleText: ai.value }); if (v !== null && v >= 0 && v < TAU) setAngle(v); });
    const submit = () => {
      setR({ angleText: ai.value });
      const res = checkR5Winkel(ai.value, peil.peilwinkel);
      if (res.ok) { game.solve('R5'); draw(T.R5.richtig, 'ok'); return; }
      game.store.set(z => { z.attempts.R5 = (z.attempts.R5 || 0) + 1; }); game.sfx('wrong');
      draw(T.R5[res.code] || T.R5.falsch, 'no');
    };
    el.querySelector('#r5-check')?.addEventListener('click', submit);
    ai?.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
  }
  draw();
}
