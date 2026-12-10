// R4 – Die Lochkarte der Stationsleiterin (Rätselhandbuch Phase 3)
import { T } from '../data/texts.js';
import { heute, lochkarte } from '../math/functions.js';
import { checkLochkarte } from '../math/validate.js';
import { drum } from './r3-getriebe.js';

const W = 400, H = 250, PAD = { l: 34, r: 24, t: 16, b: 40 };
const X = t => PAD.l + t / 6 * (W - PAD.l - PAD.r);
const marks = [2, 4].map(t => `<line x1="${X(t)}" y1="${PAD.t}" x2="${X(t)}" y2="${H - PAD.b}" stroke="#C8382E" stroke-width="3" stroke-dasharray="4 6"/>`).join('');
const labels = `<text x="${X(2)}" y="${PAD.t + 22}" text-anchor="middle" class="marklabel">Tief</text><text x="${X(4)}" y="${PAD.t + 22}" text-anchor="middle" class="marklabel">Hoch</text>`;
const COLS = ['HOCH', 'TIEF', 'OFFEN'];

export function renderR4(el, game) {
  const st = () => game.store.s;
  const r = () => st().flags.r4 || {};
  const setR = patch => game.store.set(s => { s.flags.r4 = { ...(s.flags.r4 || {}), ...patch }; });

  function draw(msg = '', cls = '') {
    const f = r(), s = st();
    const step1 = !!f.step1, karte = f.karte || Array(6).fill(null);
    el.innerHTML = `
    <div class="r4">
      ${!step1 ? `
        <div class="bench small">
          <figure class="drumcard"><figcaption class="plate">DRUCK</figcaption>${drum('f', heute.p, 1001, 1009.5, marks + labels)}</figure>
          <figure class="drumcard"><figcaption class="plate">TENDENZ</figcaption>${drum('d1', heute.dp, -4.5, 1, marks)}</figure>
          <figure class="drumcard"><figcaption class="plate">ÄNDERUNG DER TENDENZ</figcaption>${drum('d2', heute.ddp, -3.5, 3.5, marks)}</figure>
        </div>
        <p class="task">${T.R4.schritt1}</p>
        <div class="signs">
          <span>am Tiefpunkt (t = 2):</span>${['ueber', 'unter'].map(v => `<button class="pill ${f.tp === v ? 'sel' : ''}" data-q="tp" data-v="${v}">${v === 'ueber' ? 'über null' : 'unter null'}</button>`).join('')}
          <span>am Hochpunkt (t = 4):</span>${['ueber', 'unter'].map(v => `<button class="pill ${f.hp === v ? 'sel' : ''}" data-q="hp" data-v="${v}">${v === 'ueber' ? 'über null' : 'unter null'}</button>`).join('')}
          <button class="brass" id="r4-s1">Notieren</button>
        </div>` :
      !s.cards.K3 ? `<div class="info paper"><p>${T.R4.karte_zuerst}</p><div class="actions"><button class="brass" id="r4-nb">Notizbuch öffnen</button></div></div>` : `
        <p class="task">${T.R4.schritt2}</p>
        <table class="punchcard" aria-label="Lochkarte">
          <thead><tr><th>Zeile</th><th>Messreihe</th><th>Anwärter</th>${COLS.map(c => `<th>${c}</th>`).join('')}</tr></thead>
          <tbody>${lochkarte.map((z, i) => `<tr><td>${i + 1}</td><td>${z.reihe}</td><td>t = ${String(z.anw).replace('-', '−')}</td>
            ${COLS.map(c => `<td><button class="hole ${karte[i] === c ? 'punched' : ''}" data-row="${i}" data-col="${c}" aria-pressed="${karte[i] === c}" aria-label="Zeile ${i + 1}: ${c}"></button></td>`).join('')}</tr>`).join('')}
          </tbody></table>
        <div class="reader"><span class="nixie" aria-label="Anzeige des Lesers">${f.anzeige ?? '–'}</span><button class="brass big" id="r4-read">Karte in den Leser</button></div>`}
      <p class="feedback ${cls}" role="status" aria-live="polite">${msg}</p>
    </div>`;

    el.querySelectorAll('.pill').forEach(b => b.addEventListener('click', () => { setR({ [b.dataset.q]: b.dataset.v }); draw(); }));
    el.querySelector('#r4-s1')?.addEventListener('click', () => {
      if (r().tp === 'ueber' && r().hp === 'unter') {
        setR({ step1: true }); game.sfx('right'); game.cardAvailable('K3');
        draw(T.R4.s1_richtig, 'ok'); return;
      }
      game.store.set(s => { s.attempts.R4 = (s.attempts.R4 || 0) + 1; }); game.sfx('wrong'); draw(T.R4.s1_falsch, 'no');
    });
    el.querySelector('#r4-nb')?.addEventListener('click', () => game.openNotebook('karten', 'K3'));
    el.querySelectorAll('.hole').forEach(b => b.addEventListener('click', () => {
      const k = [...(r().karte || Array(6).fill(null))];
      const i = +b.dataset.row, c = b.dataset.col;
      k[i] = k[i] === c ? null : c; // erneutes Antippen macht die Stanzung rückgängig
      setR({ karte: k }); game.sfx('ratchet'); draw();
    }));
    el.querySelector('#r4-read')?.addEventListener('click', () => {
      const res = checkLochkarte(r().karte || [], lochkarte);
      if (res.code === 'unvollstaendig') { game.sfx('wrong'); draw(T.R4.unvollstaendig, 'no'); return; }
      if (res.ok) { setR({ anzeige: 0 }); game.solve('R4'); draw(T.R4.richtig, 'ok'); return; }
      setR({ anzeige: res.wrong });
      game.store.set(s => { s.attempts.R4 = (s.attempts.R4 || 0) + 1; }); game.sfx('wrong');
      draw(res.code === 'zeile5' ? `${T.R4.leser(1)}. ${T.R4.zeile5}` : T.R4.leser(res.wrong), 'no');
    });
  }
  draw();
  game.redrawPuzzle = () => draw();
}
