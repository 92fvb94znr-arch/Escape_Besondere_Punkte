// R2 – Das Zeitschloss (Rätselhandbuch Phase 3)
import { T } from '../data/texts.js';
import { generalprobe } from '../math/functions.js';
import { checkZeitschloss } from '../math/validate.js';
import { plotSVG } from './widgets/plot.js';

const CX = 300, CY = 300, R = 250;
const pad2 = n => String(n).padStart(2, '0');

export function renderR2(el, game) {
  const s = game.store.s;
  let minutes = s.flags.r2Clock ?? 600; // Startstellung 10:00

  const strip = plotSVG({
    fn: generalprobe.p, x0: 0, x1: 3.5, y0: 1007.5, y1: 1012.5, w: 760, h: 380, kind: 'f', torn: true, pad: { l: 90, r: 40, t: 20, b: 50 },
    // Streifen endet um 01:30 (abgerissen) – das Minimum muss berechnet werden
    xTicks: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map(v => ({ v, label: v % 1 ? '' : `${pad2((22 + v) % 24)}:00` })).concat([{ v: 3.5, label: '01:30' }]),
    yTicks: [1008, 1009, 1010, 1011, 1012].map(v => ({ v, label: v })),
    xLabel: '', yLabel: 'p in hPa',
  });

  el.innerHTML = `
  <div class="r2">
    <article class="logbook paper" aria-label="Stationslogbuch">
      <header><span class="typewriter">STATIONSLOGBUCH · Nacht 8./9. Dezember</span></header>
      <p class="hand">${T.R2.logbuch_notiz}</p>
      <p class="formula">${generalprobe.term.replace('p(t) =', '<i>p</i>(<i>t</i>) =')}</p>
      <p class="units typewriter">${T.R2.einheiten}</p>
      <div class="strip">${strip}</div>
      <p class="caption typewriter">Barographenstreifen der Generalprobe – um 01:30 Uhr abgerissen</p>
    </article>
    <section class="lockpanel" aria-label="Zeitschloss">
      <p class="task">${T.R2.auftrag}</p>
      <svg viewBox="0 0 600 600" class="clock" role="slider" tabindex="0" aria-label="Zeitschloss, Zeiger stellen" aria-valuetext="">
        <defs>
          <radialGradient id="r2-dialFace" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stop-color="#f6efdc"/><stop offset="1" stop-color="#d9ccaa"/></radialGradient>
          <linearGradient id="r2-ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2c48a"/><stop offset="0.5" stop-color="#B08D57"/><stop offset="1" stop-color="#5f4727"/></linearGradient>
        </defs>
        <circle cx="${CX}" cy="${CY}" r="${R + 34}" fill="url(#r2-ring)"/>
        <circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#r2-dialFace)" stroke="#5f4727" stroke-width="4"/>
        ${Array.from({ length: 60 }, (_, i) => {
          const a = i * Math.PI / 30, big = i % 5 === 0, r1 = R - (big ? 34 : 16);
          return `<line x1="${CX + r1 * Math.sin(a)}" y1="${CY - r1 * Math.cos(a)}" x2="${CX + (R - 6) * Math.sin(a)}" y2="${CY - (R - 6) * Math.cos(a)}" stroke="#2a1b10" stroke-width="${big ? 6 : 2}"/>`;
        }).join('')}
        ${Array.from({ length: 12 }, (_, i) => {
          const h = i === 0 ? 12 : i, a = i * Math.PI / 6, r1 = R - 70;
          return `<text x="${CX + r1 * Math.sin(a)}" y="${CY - r1 * Math.cos(a) + 15}" text-anchor="middle" class="numeral">${h}</text>`;
        }).join('')}
        <g class="hand-h"><line x1="${CX}" y1="${CY + 24}" x2="${CX}" y2="${CY - 140}" stroke="#1d130b" stroke-width="16" stroke-linecap="round"/></g>
        <g class="hand-m"><line x1="${CX}" y1="${CY + 30}" x2="${CX}" y2="${CY - 210}" stroke="#1d130b" stroke-width="9" stroke-linecap="round"/></g>
        <circle cx="${CX}" cy="${CY}" r="16" fill="url(#r2-ring)" stroke="#1d130b" stroke-width="3"/>
      </svg>
      <div class="clockbuttons">
        <button class="brass small" data-d="-60" aria-label="Stunde zurück">◀ Std.</button>
        <button class="brass small" data-d="-15" aria-label="15 Minuten zurück">◀ 15 min</button>
        <output class="digital" aria-live="polite"></output>
        <button class="brass small" data-d="15" aria-label="15 Minuten vor">15 min ▶</button>
        <button class="brass small" data-d="60" aria-label="Stunde vor">Std. ▶</button>
      </div>
      <button class="brass big check">${T.R2.pruefen}</button>
      <p class="feedback" role="status" aria-live="polite"></p>
    </section>
  </div>`;

  const svg = el.querySelector('.clock');
  const hh = el.querySelector('.hand-h'), mh = el.querySelector('.hand-m');
  const out = el.querySelector('.digital');
  const fb = el.querySelector('.feedback');

  function draw() {
    const m = minutes % 60, h = Math.floor(minutes / 60) % 12;
    mh.setAttribute('transform', `rotate(${m * 6} ${CX} ${CY})`);
    hh.setAttribute('transform', `rotate(${(h + m / 60) * 30} ${CX} ${CY})`);
    const label = `${h === 0 ? 12 : h}:${pad2(m)}`;
    out.textContent = label; svg.setAttribute('aria-valuetext', label);
  }
  function setMinutes(v, sound = true) {
    const nv = ((v % 720) + 720) % 720;
    if (nv !== minutes && sound) game.sfx('ratchet');
    minutes = nv; draw();
    game.store.set(st => { st.flags.r2Clock = minutes; });
  }

  // Ziehen: in der Nähe der Spitze des Minutenzeigers → Minuten, sonst Stunden
  let mode = null, lastMin = 0;
  const angleOf = ev => {
    const r = svg.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width * 600 - CX, y = (ev.clientY - r.top) / r.height * 600 - CY;
    return { a: (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360, d: Math.hypot(x, y) };
  };
  svg.addEventListener('pointerdown', ev => {
    const { a, d } = angleOf(ev);
    const ma = (minutes % 60) * 6;
    const diff = Math.min(Math.abs(a - ma), 360 - Math.abs(a - ma));
    mode = (d > 165 && diff < 40) ? 'm' : 'h';
    lastMin = minutes % 60;
    svg.setPointerCapture(ev.pointerId); ev.preventDefault();
    move(ev);
  });
  const move = ev => {
    if (!mode) return;
    const { a } = angleOf(ev);
    if (mode === 'm') {
      const nm = (Math.round(a / 90) * 15) % 60;
      let hour = Math.floor(minutes / 60);
      if (lastMin === 45 && nm === 0) hour += 1;
      if (lastMin === 0 && nm === 45) hour -= 1;
      lastMin = nm;
      setMinutes(hour * 60 + nm);
    } else {
      const nh = Math.round(a / 30) % 12;
      setMinutes(nh * 60 + (minutes % 60));
    }
  };
  svg.addEventListener('pointermove', move);
  const up = () => { mode = null; };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('keydown', ev => {
    const k = { ArrowUp: 15, ArrowRight: 15, ArrowDown: -15, ArrowLeft: -15, PageUp: 60, PageDown: -60 }[ev.key];
    if (k) { setMinutes(minutes + k); ev.preventDefault(); }
  });
  el.querySelectorAll('.clockbuttons button').forEach(b => b.addEventListener('click', () => setMinutes(minutes + +b.dataset.d)));

  el.querySelector('.check').addEventListener('click', () => {
    const res = checkZeitschloss(minutes);
    if (res.ok) {
      fb.textContent = T.R2.richtig; fb.className = 'feedback ok';
      game.solve('R2');
    } else {
      game.store.set(st => { st.attempts.R2 = (st.attempts.R2 || 0) + 1; });
      fb.textContent = T.R2[res.code] || T.R2.falsch; fb.className = 'feedback no';
      game.sfx('wrong');
      svg.classList.remove('shake'); void svg.getBoundingClientRect(); svg.classList.add('shake');
      if (res.code === 'sattel' || res.code === 'bezug') { // Zeiger springt zurück
        setTimeout(() => setMinutes(600, false), 700);
      }
    }
  });

  draw();
}
