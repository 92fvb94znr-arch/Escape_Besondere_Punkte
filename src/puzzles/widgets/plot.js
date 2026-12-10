// Zeichnet eine Funktion als Schreibstreifen (SVG). Farbe und Linienstil folgen dem
// Farbcode aus Phase 2 und der Ergänzung aus Phase 4.1 (f durchgezogen, f' gestrichelt …).
export const STYLE = {
  f: { color: '#6B3FA0', dash: '' },
  d1: { color: '#B3261E', dash: '14 9' },
  d2: { color: '#2E7D32', dash: '3 7' },
  d3: { color: '#1F5FA8', dash: '16 6 3 6' },
};

export function plotSVG({ fn, x0, x1, y0, y1, w, h, kind = 'f', xTicks = [], yTicks = [], xLabel = '', yLabel = '', zero = false, torn = false, pad = { l: 70, r: 44, t: 20, b: 50 } }) {
  const X = x => pad.l + (x - x0) / (x1 - x0) * (w - pad.l - pad.r);
  const Y = y => pad.t + (y1 - y) / (y1 - y0) * (h - pad.t - pad.b);
  const n = 240; let d = ''; let pen = false;
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n; const y = fn(x);
    if (!Number.isFinite(y)) { pen = false; continue; }   // leere Trommel: nichts zeichnen
    d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(Math.max(y0 - (y1 - y0), Math.min(y1 + (y1 - y0), y))).toFixed(1);
    pen = true;
  }
  const st = STYLE[kind];
  const grid = [];
  for (const t of xTicks) grid.push(`<line x1="${X(t.v)}" y1="${pad.t}" x2="${X(t.v)}" y2="${h - pad.b}" class="grid"/><text x="${X(t.v)}" y="${h - pad.b + 30}" class="tick" text-anchor="middle">${t.label}</text>`);
  for (const t of yTicks) grid.push(`<line x1="${pad.l}" y1="${Y(t.v)}" x2="${w - pad.r}" y2="${Y(t.v)}" class="grid"/><text x="${pad.l - 10}" y="${Y(t.v) + 6}" class="tick" text-anchor="end">${t.label}</text>`);
  const cid = 'clip' + Math.random().toString(36).slice(2, 8);
  return `<svg viewBox="0 0 ${w} ${h}" class="plot" role="img" aria-label="Graph ${xLabel}">
    <defs><clipPath id="${cid}"><rect x="${pad.l}" y="${pad.t}" width="${w - pad.l - pad.r}" height="${h - pad.t - pad.b}"/></clipPath></defs>
    <rect x="${pad.l}" y="${pad.t}" width="${w - pad.l - pad.r}" height="${h - pad.t - pad.b}" class="paper"/>
    ${grid.join('')}
    ${zero && y0 < 0 && y1 > 0 ? `<line x1="${pad.l}" y1="${Y(0)}" x2="${w - pad.r}" y2="${Y(0)}" class="zero"/><text x="${w - pad.r - 4}" y="${Y(0) - 6}" class="tick" text-anchor="end">0</text>` : ''}
    ${torn ? `<path d="M${w - pad.r} ${pad.t} ${Array.from({ length: 12 }, (_, i) => `L${w - pad.r + (i % 2 ? 10 : 2)} ${pad.t + (i + 1) * (h - pad.t - pad.b) / 12}`).join(' ')} L${w + 2} ${h - pad.b} L${w + 2} ${pad.t}Z" class="torn"/>` : ''}
    ${d ? `<path d="${d}" clip-path="url(#${cid})" fill="none" stroke="${st.color}" stroke-width="4" stroke-dasharray="${st.dash}" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
    <text x="${w - pad.r}" y="${h - 6}" class="axis" text-anchor="end">${xLabel}</text>
    <text x="${pad.l + 6}" y="${pad.t + 24}" class="axis">${yLabel}</text>
  </svg>`;
}
