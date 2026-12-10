// Gezeichnete Platzhalter-Räume (bis die Bilder H1, O1, O2 aus Phase 2 vorliegen).
// Palette aus Phase 2. Alle Koordinaten auf der Bühne 1920 × 1080.

const defs = `
<defs>
  <linearGradient id="a-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1b10"/><stop offset="0.6" stop-color="#3b2716"/><stop offset="1" stop-color="#24170d"/></linearGradient>
  <linearGradient id="a-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2614"/><stop offset="1" stop-color="#1a0f07"/></linearGradient>
  <linearGradient id="a-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#132235"/><stop offset="1" stop-color="#2B4A6B"/></linearGradient>
  <linearGradient id="a-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a2f1a"/><stop offset="0.5" stop-color="#5A3A22"/><stop offset="1" stop-color="#43291a"/></linearGradient>
  <linearGradient id="a-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9b779"/><stop offset="0.5" stop-color="#B08D57"/><stop offset="1" stop-color="#6e5530"/></linearGradient>
  <radialGradient id="a-lampglow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#E8A24A" stop-opacity="0.55"/><stop offset="0.5" stop-color="#E8A24A" stop-opacity="0.16"/><stop offset="1" stop-color="#E8A24A" stop-opacity="0"/></radialGradient>
  <radialGradient id="a-stoveglow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ff7a1a" stop-opacity="0.45"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>
  <radialGradient id="a-winglow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#5b86b3" stop-opacity="0.28"/><stop offset="1" stop-color="#2B4A6B" stop-opacity="0"/></radialGradient>
  <radialGradient id="a-vignette" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.75"/></radialGradient>
  <pattern id="a-planks" width="120" height="40" patternUnits="userSpaceOnUse"><rect width="120" height="40" fill="none"/><path d="M0 39.5H120M60 0V40" stroke="#120a04" stroke-opacity="0.5"/></pattern>
  <pattern id="a-panel" width="160" height="240" patternUnits="userSpaceOnUse"><rect x="10" y="12" width="140" height="216" rx="4" fill="none" stroke="#1a0f07" stroke-opacity="0.55" stroke-width="3"/><rect x="13" y="15" width="134" height="210" rx="3" fill="none" stroke="#7a5534" stroke-opacity="0.18"/></pattern>
  <filter id="a-soft"><feGaussianBlur stdDeviation="2"/></filter>
</defs>`;

export function wachstube() {
  return `<svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${defs}
  <rect width="1920" height="1080" fill="url(#a-wall)"/>
  <rect y="600" width="1920" height="270" fill="#2a190d"/><rect y="600" width="1920" height="270" fill="url(#a-panel)"/>
  <rect y="596" width="1920" height="10" fill="#4a2f1a"/>
  <rect y="860" width="1920" height="220" fill="url(#a-floor)"/><rect y="860" width="1920" height="220" fill="url(#a-planks)"/>

  <!-- Regal (Deko, links außerhalb des iPad-Bereichs) -->
  <g><rect x="40" y="190" width="200" height="440" fill="#2e1d10" stroke="#1a0f07" stroke-width="4"/>
    ${[0,1,2,3].map(i=>`<rect x="40" y="${300+i*110}" width="200" height="10" fill="#4a2f1a"/>`).join('')}
    ${[0,1,2].map(r=>[0,1,2,3,4,5].map(i=>`<rect x="${52+i*30}" y="${215+r*110}" width="24" height="${80-(i%3)*6}" fill="${['#6b4a2a','#2f4a3a','#5a2a24','#3b3f5a'][(i+r)%4]}" opacity="0.9"/>`).join('')).join('')}
  </g>
  <!-- Wandkarte -->
  <g transform="translate(270 220)"><rect width="230" height="170" fill="#c9b98f" stroke="#5A3A22" stroke-width="8"/>
    <path d="M10 140 L60 70 L90 100 L130 40 L170 90 L220 60" fill="none" stroke="#6d5a3a" stroke-width="3"/>
    <path d="M40 150 L180 60" stroke="#8a3a2a" stroke-width="2" stroke-dasharray="6 5"/></g>
  <!-- Ofen -->
  <g><rect x="250" y="640" width="130" height="230" rx="8" fill="#151311" stroke="#2c2724" stroke-width="4"/>
    <rect x="275" y="720" width="80" height="60" rx="6" fill="#ff7a1a" opacity="0.75"/><rect x="275" y="720" width="80" height="60" rx="6" fill="none" stroke="#2c2724" stroke-width="5"/>
    <rect x="300" y="420" width="30" height="220" fill="#1b1816"/>
    <circle cx="315" cy="750" r="190" fill="url(#a-stoveglow)"/></g>

  <!-- Fenster mit Sturm -->
  <g><rect x="560" y="170" width="500" height="390" fill="url(#a-sky)"/>
    <path d="M560 470 Q700 430 820 455 T1060 440 V560 H560Z" fill="#cfd9e6" opacity="0.25"/>
    <rect x="560" y="170" width="500" height="390" fill="none" stroke="url(#a-wood)" stroke-width="22"/>
    <path d="M727 170V560M893 170V560M560 300H1060M560 430H1060" stroke="#5A3A22" stroke-width="9"/>
    <rect x="540" y="560" width="540" height="22" fill="#4a2f1a"/>
    <circle cx="810" cy="420" r="420" fill="url(#a-winglow)"/></g>
  <!-- Kalender -->
  <g transform="translate(1095 230)"><rect width="85" height="120" fill="#e9e1cc"/><rect width="85" height="26" fill="#8a2a24"/>
    ${[0,1,2,3,4].map(r=>[0,1,2,3,4,5].map(c=>`<rect x="${6+c*13}" y="${34+r*16}" width="9" height="9" fill="#b7ab8e"/>`).join('')).join('')}</g>

  <!-- Schreibtisch -->
  <g><path d="M420 640 H1160 L1200 690 H380 Z" fill="#6b4626"/><path d="M420 640 H1160" stroke="#8a5d34" stroke-width="3"/>
    <rect x="390" y="690" width="800" height="170" fill="url(#a-wood)"/>
    <rect x="420" y="710" width="230" height="60" rx="4" fill="none" stroke="#2a190d" stroke-width="4"/><rect x="462" y="732" width="26" height="14" rx="3" fill="#1a0f07" stroke="url(#a-brass)" stroke-width="3"/><rect x="506" y="732" width="26" height="14" rx="3" fill="#1a0f07" stroke="url(#a-brass)" stroke-width="3"/><rect x="550" y="732" width="26" height="14" rx="3" fill="#1a0f07" stroke="url(#a-brass)" stroke-width="3"/><rect x="594" y="732" width="26" height="14" rx="3" fill="#1a0f07" stroke="url(#a-brass)" stroke-width="3"/>
    <rect x="930" y="710" width="230" height="60" rx="4" fill="none" stroke="#2a190d" stroke-width="4"/><circle cx="1045" cy="740" r="6" fill="url(#a-brass)"/>
    <rect x="400" y="860" width="26" height="40" fill="#2a190d"/><rect x="1154" y="860" width="26" height="40" fill="#2a190d"/></g>
  <!-- Bankerlampe -->
  <g><circle cx="520" cy="600" r="330" fill="url(#a-lampglow)"/>
    <rect x="490" y="628" width="60" height="14" rx="5" fill="url(#a-brass)"/><rect x="516" y="560" width="8" height="70" fill="url(#a-brass)"/>
    <path d="M455 560 Q520 520 585 560 Z" fill="#1f5a3a" stroke="#0f2e1d" stroke-width="3"/><path d="M465 560 H575" stroke="#ffd58a" stroke-width="4" opacity="0.8"/></g>
  <!-- Leuchttisch W2 (Milchglas im Messingrahmen) -->
  <g><path d="M598 640 L612 606 H792 L806 640 Z" fill="#cfd6d8" stroke="url(#a-brass)" stroke-width="5"/><path d="M612 612 H790" stroke="#fff" stroke-opacity="0.35" stroke-width="3"/></g>
  <!-- Barograph W6 -->
  <g id="art-W6"><rect x="925" y="612" width="190" height="32" rx="4" fill="#3a2414"/><rect x="935" y="600" width="170" height="16" rx="3" fill="url(#a-brass)"/>
    <rect x="965" y="520" width="80" height="80" rx="6" fill="#efe6d2" stroke="#8c7a5a" stroke-width="2"/>
    <path d="M968 548 C985 545 995 556 1010 560 S1035 572 1043 575" fill="none" stroke="#6B3FA0" stroke-width="3"/>
    <path d="M1050 560 L1085 548 L1092 600" fill="none" stroke="url(#a-brass)" stroke-width="5"/>
    <path d="M920 612 Q920 470 1020 465 Q1120 470 1120 612" fill="#bcd3e6" fill-opacity="0.12" stroke="#e6f0f8" stroke-opacity="0.45" stroke-width="3"/>
    <path d="M950 590 Q955 500 1010 488" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="5"/></g>
  <!-- Becher -->
  <g><rect x="820" y="602" width="34" height="38" rx="4" fill="#e9e5dc"/><path d="M854 610 q16 8 0 22" fill="none" stroke="#e9e5dc" stroke-width="5"/><rect x="820" y="602" width="34" height="6" fill="#2b4a6b"/></g>

  <!-- Wandschrank W5 mit Zeitschloss -->
  <g id="art-W5"><rect x="1210" y="230" width="210" height="640" fill="url(#a-wood)" stroke="#24170d" stroke-width="6"/>
    <rect x="1230" y="255" width="170" height="160" rx="4" fill="none" stroke="#24170d" stroke-width="4"/>
    <rect x="1230" y="540" width="170" height="300" rx="4" fill="none" stroke="#24170d" stroke-width="4"/>
    <circle cx="1315" cy="470" r="58" fill="url(#a-brass)"/><circle cx="1315" cy="470" r="46" fill="#efe6d2"/>
    ${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<line x1="${1315+38*Math.sin(a)}" y1="${470-38*Math.cos(a)}" x2="${1315+44*Math.sin(a)}" y2="${470-44*Math.cos(a)}" stroke="#2a1b10" stroke-width="3"/>`}).join('')}
    <line x1="1315" y1="470" x2="1315" y2="436" stroke="#2a1b10" stroke-width="4"/><line x1="1315" y1="470" x2="1297" y2="460" stroke="#2a1b10" stroke-width="5"/>
    <rect x="1395" y="560" width="10" height="60" rx="4" fill="url(#a-brass)"/></g>

  <!-- Tür W8 -->
  <g id="art-W8"><rect x="1450" y="240" width="220" height="630" fill="#24170d"/>
    <rect x="1462" y="252" width="196" height="618" fill="url(#a-wood)"/>
    <rect x="1482" y="380" width="156" height="200" rx="4" fill="none" stroke="#24170d" stroke-width="4"/>
    <rect x="1482" y="610" width="156" height="230" rx="4" fill="none" stroke="#24170d" stroke-width="4"/>
    <rect x="1490" y="300" width="140" height="42" rx="6" fill="#e8e6df" stroke="#2B4A6B" stroke-width="4"/>
    <text x="1560" y="329" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="15" letter-spacing="1" fill="#2B4A6B">INSTRUMENTE</text>
    <circle cx="1484" cy="600" r="12" fill="url(#a-brass)"/><rect x="1479" y="616" width="10" height="18" fill="#1a0f07"/></g>

  <rect width="1920" height="1080" fill="url(#a-vignette)"/>
</svg>`;
}

/** O1 – Schrank offen (mit oder ohne Schlüssel) */
export function o1(withKey) {
  return `<svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}
  <rect x="1210" y="230" width="210" height="640" fill="#140c06"/>
  <rect x="1225" y="420" width="180" height="10" fill="#3a2414"/><rect x="1225" y="680" width="180" height="10" fill="#3a2414"/>
  <rect x="1240" y="300" width="60" height="110" fill="#5a2a24" opacity="0.7"/><rect x="1305" y="320" width="40" height="90" fill="#3b3f5a" opacity="0.7"/>
  ${withKey ? `<g><circle cx="1315" cy="520" r="6" fill="url(#a-brass)"/><path d="M1315 526 v60" stroke="url(#a-brass)" stroke-width="9"/><path d="M1315 586 h18 M1315 572 h12" stroke="url(#a-brass)" stroke-width="7"/><circle cx="1315" cy="520" r="20" fill="none" stroke="url(#a-brass)" stroke-width="7"/><rect x="1290" y="600" width="50" height="26" rx="5" fill="#B08D57"/></g>` : ''}
  <path d="M1210 230 L1130 260 V900 L1210 870 Z" fill="url(#a-wood)" stroke="#24170d" stroke-width="5"/>
  <circle cx="1165" cy="480" r="34" fill="url(#a-brass)"/><circle cx="1165" cy="480" r="26" fill="#efe6d2"/>
</svg>`;
}

/** O2 – Tür offen */
export function o2() {
  return `<svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}
  <rect x="1462" y="252" width="196" height="618" fill="#0b0806"/>
  <path d="M1500 870 L1560 520 L1620 870 Z" fill="#E8A24A" opacity="0.08"/>
  <rect x="1540" y="420" width="40" height="8" fill="#E8A24A" opacity="0.25"/>
  <path d="M1658 252 L1740 220 V900 L1658 870 Z" fill="url(#a-wood)" stroke="#24170d" stroke-width="5"/>
</svg>`;
}

/** Instrumentenkammer (Platzhalter für H2); Zustände kommen aus dem Spielstand */
export function kammer(st = { flags: {}, solved: {}, inventory: [] }) {
  const f = st.flags || {}, sv = st.solved || {};
  const crateFull = !f.i3Taken;
  const drum = (x, y, color, dash, path, label) => `<g transform="translate(${x} ${y})">
    <rect x="-62" y="-96" width="124" height="96" rx="8" fill="#efe6d2" stroke="url(#a-brass)" stroke-width="5"/>
    ${path ? `<path d="${path}" fill="none" stroke="${color}" stroke-width="3.5" ${dash ? `stroke-dasharray="${dash}"` : ''}/>` : ''}
    <rect x="-74" y="0" width="148" height="20" fill="url(#a-brass)"/><rect x="-40" y="-118" width="80" height="18" rx="4" fill="#d9c79c" stroke="#6e5530" stroke-width="2"/>
    ${label ? `<rect x="-34" y="-114" width="68" height="10" fill="#6e5530" opacity="0.5"/>` : ''}</g>`;
  return `<svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${defs}
  <rect width="1920" height="1080" fill="#120c08"/>
  <path d="M0 0 L760 330 H1160 L1920 0 Z" fill="#1d140d"/><path d="M0 1080 L760 700 H1160 L1920 1080 Z" fill="#24170d"/><path d="M0 1080 L760 700 H1160 L1920 1080 Z" fill="url(#a-planks)" opacity="0.6"/>
  <path d="M0 0 L760 330 V700 L0 1080 Z" fill="#2a1b10"/><path d="M1920 0 L1160 330 V700 L1920 1080 Z" fill="#2e1d11"/>
  <rect x="760" y="330" width="400" height="370" fill="#17100a"/>
  <!-- Stahltür I7 -->
  <g><rect x="885" y="425" width="150" height="275" fill="#2a2a2e" stroke="#3a3a40" stroke-width="6"/>
    ${[0,1,2].map(i => `<line x1="895" y1="${470 + i * 80}" x2="1025" y2="${470 + i * 80}" stroke="#3d3d44" stroke-width="3"/>`).join('')}
    <rect x="1005" y="540" width="18" height="40" rx="4" fill="#5a5a60"/>
    <circle cx="960" cy="405" r="11" fill="${sv.R4 ? '#4cd964' : '#C8382E'}"/><circle cx="960" cy="405" r="34" fill="${sv.R4 ? '#4cd964' : '#C8382E'}" opacity="0.18"/></g>
  <!-- Werkbank rechts mit drei Trommelschreibern (I1) -->
  <path d="M1170 640 L1700 690 L1700 720 L1170 668 Z" fill="#5A3A22"/><path d="M1170 668 L1700 720 L1700 860 L1170 760 Z" fill="#3a2414"/>
  <path d="M1220 560 L1640 600" stroke="url(#a-brass)" stroke-width="7"/>
  ${drum(1260, 600, '#6B3FA0', '', 'M-56 -60 C-30 -30 -10 -20 0 -40 S40 -70 56 -50', true)}
  ${drum(1420, 615, '#B3261E', '9 6', 'M-56 -20 C-25 -70 25 -70 56 -20', true)}
  ${drum(1580, 630, '#2E7D32', '3 6', sv.R3 ? 'M-56 -75 L56 -20' : '', !!sv.R3)}
  <g><rect x="1323" y="575" width="34" height="26" rx="4" fill="url(#a-brass)"/>${f.r3 && f.r3.slot ? '<rect x="1485" y="590" width="34" height="26" rx="4" fill="url(#a-brass)"/>' : '<rect x="1485" y="590" width="34" height="26" rx="4" fill="#1a0f07" stroke="url(#a-brass)" stroke-width="3"/>'}</g>
  <!-- Kiste I2 -->
  <g><path d="M1330 720 L1500 735 L1500 820 L1330 805 Z" fill="#7a5534" stroke="#3a2414" stroke-width="4"/><path d="M1330 720 L1360 700 L1525 715 L1500 735 Z" fill="${crateFull ? '#d9c08a' : '#2a190d'}"/>
    <path d="M1345 760 L1485 773" stroke="#3a2414" stroke-width="3"/>${crateFull ? '<rect x="1405" y="702" width="40" height="24" rx="4" fill="url(#a-brass)"/>' : ''}</g>
  <!-- Kreidetafel I8 -->
  <g transform="translate(300 330)"><rect width="300" height="190" fill="#1f2a24" stroke="#4a2f1a" stroke-width="12"/>
    <path d="M24 40 h120 M24 62 h90 M180 40 h80" stroke="#e8e6df" stroke-opacity="0.35" stroke-width="3"/>
    <text x="24" y="120" font-family="'Bradley Hand','Segoe Print','Noteworthy',cursive" font-size="27" fill="#e8e6df" opacity="0.9">Wie ändert sich</text>
    <text x="24" y="158" font-family="'Bradley Hand','Segoe Print','Noteworthy',cursive" font-size="27" fill="#e8e6df" opacity="0.9">die Tendenz?</text></g>
  <!-- Seitentisch mit Stanzer I5, Mappe I4, Leser I6 -->
  <g><path d="M300 650 H770 L790 690 H280 Z" fill="#5A3A22"/><rect x="290" y="690" width="490" height="26" fill="#3a2414"/><rect x="300" y="716" width="22" height="150" fill="#2a190d"/><rect x="748" y="716" width="22" height="150" fill="#2a190d"/>
    <g><rect x="340" y="600" width="130" height="50" rx="6" fill="#2b2b2e"/><path d="M360 600 V560 H450 V600" fill="none" stroke="#2b2b2e" stroke-width="14"/><rect x="430" y="540" width="60" height="14" rx="6" fill="#444" transform="rotate(-18 430 547)"/><rect x="356" y="610" width="98" height="20" fill="#e6d9ba"/></g>
    <g><path d="M500 640 L610 630 L620 650 L505 660 Z" fill="#9a7a4a" stroke="#5a3a22" stroke-width="3"/><rect x="530" y="628" width="60" height="10" fill="#e6d9ba" transform="rotate(-5 560 633)"/></g>
    <g><rect x="640" y="520" width="125" height="130" rx="8" fill="#6b6f73" stroke="#3a3d40" stroke-width="4"/><rect x="655" y="540" width="95" height="40" rx="4" fill="#120c08"/>
      <text x="702" y="570" text-anchor="middle" font-family="Courier New, monospace" font-size="26" fill="${sv.R3 ? '#ff8a3a' : '#3a2414'}">${sv.R4 ? '0' : sv.R3 ? '–' : ''}</text>
      <rect x="660" y="600" width="85" height="10" fill="#1a1a1a"/><circle cx="745" cy="632" r="7" fill="${sv.R4 ? '#4cd964' : sv.R3 ? '#ffb347' : '#333'}"/></g></g>
  <ellipse cx="1420" cy="300" rx="80" ry="22" fill="#d8d4c8"/><circle cx="1420" cy="330" r="300" fill="url(#a-lampglow)"/>
  <ellipse cx="520" cy="300" rx="70" ry="20" fill="#d8d4c8"/><circle cx="520" cy="340" r="260" fill="url(#a-lampglow)" opacity="0.8"/>
  <rect width="1920" height="1080" fill="url(#a-vignette)"/>
</svg>`;
}

/** Funkraum (Platzhalter für H3) */
export function funkraum(st = { flags: {}, solved: {} }) {
  const f = st.flags || {}, sv = st.solved || {};
  const glow = sv.R5 ? 0.55 : 0.25;
  return `<svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${defs}
  <defs><radialGradient id="fk-green" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#4cff8a" stop-opacity="${glow}"/><stop offset="1" stop-color="#4cff8a" stop-opacity="0"/></radialGradient></defs>
  <rect width="1920" height="1080" fill="#0e0b09"/><rect width="1920" height="760" fill="#17110c"/><rect y="760" width="1920" height="320" fill="url(#a-floor)"/>
  <rect x="0" y="740" width="1920" height="30" fill="#3a2414"/>
  <!-- Fenster mit Antennenmast -->
  <g><rect x="1540" y="140" width="130" height="150" fill="url(#a-sky)" stroke="#4a2f1a" stroke-width="10"/><path d="M1600 290 V170 M1575 190 H1625 M1585 215 H1615" stroke="#c9d6e2" stroke-width="5"/><path d="M1560 160 l20 30 M1630 170 l25 25" stroke="#e6eef6" stroke-width="2" opacity="0.6"/></g>
  <!-- Funkgeräterack F6 -->
  <g><rect x="300" y="240" width="320" height="520" rx="8" fill="#5c6064" stroke="#2c2f32" stroke-width="6"/>
    ${[0,1,2].map(i => `<rect x="320" y="${262 + i * 160}" width="280" height="140" rx="6" fill="#4a4e52" stroke="#2c2f32" stroke-width="4"/><rect x="340" y="${282 + i * 160}" width="160" height="56" rx="6" fill="#2a1a08"/><rect x="346" y="${288 + i * 160}" width="148" height="44" rx="4" fill="#E8A24A" opacity="0.55"/>${[0,1,2].map(k => `<circle cx="${525 + (k % 2) * 40}" cy="${300 + i * 160 + (k > 1 ? 50 : 0)}" r="13" fill="#1d1d1f" stroke="#8a8a8a" stroke-width="2"/>`).join('')}<circle cx="355" cy="${372 + i * 160}" r="6" fill="#C8382E"/>`).join('')}
    <path d="M630 330 q40 10 36 60" stroke="#1d1d1f" stroke-width="6" fill="none"/><path d="M640 390 q-24 40 6 74 q30 -34 8 -74" fill="#1d1d1f"/>
    <rect x="320" y="775" width="280" height="80" rx="6" fill="#3d4044" stroke="#2c2f32" stroke-width="4"/><rect x="420" y="808" width="80" height="12" rx="5" fill="#8a8a8a"/>
    ${f.i9Taken ? '' : ''}</g>
  <!-- Oszilloskop F5 -->
  <g><rect x="760" y="320" width="390" height="330" rx="16" fill="#4a4e52" stroke="#2c2f32" stroke-width="6"/>
    <circle cx="935" cy="480" r="128" fill="#06140c" stroke="#1d1d1f" stroke-width="12"/><circle cx="935" cy="480" r="260" fill="url(#fk-green)"/>
    ${sv.R6 ? '<path d="M820 480 C860 400 900 400 935 480 S1010 560 1050 480" stroke="#7dffa6" stroke-width="4" fill="none"/>' : sv.R5 ? '<path d="M820 480 C850 420 880 540 910 470 S970 410 1000 520 S1040 450 1050 480" stroke="#7dffa6" stroke-width="3" fill="none" opacity="0.8"/>' : '<path d="M820 480 l8 -14 l6 26 l9 -30 l7 22 l10 -6 l8 18 l9 -26 l8 12 l10 -8 l8 20 l9 -22 l10 16 l8 -8 l9 12 l10 -18 l8 10 l12 -4 l10 12 l12 -8 l8 6" stroke="#7dffa6" stroke-width="2" fill="none" opacity="0.6"/>'}
    ${[0,1,2].map(i => `<circle cx="1105" cy="${390 + i * 70}" r="17" fill="#1d1d1f" stroke="#8a8a8a" stroke-width="3"/>`).join('')}
    <rect x="1150" y="420" width="22" height="34" rx="3" fill="url(#a-brass)"/><rect x="1150" y="470" width="22" height="34" rx="3" fill="url(#a-brass)"/>
    <rect x="1150" y="520" width="22" height="34" rx="3" fill="${f.r6 && f.r6.slot ? '#1F5FA8' : '#1a0f07'}" stroke="url(#a-brass)" stroke-width="3"/></g>
  <!-- Emailleschild F1 -->
  <g><rect x="1230" y="222" width="270" height="78" rx="8" fill="#f2efe6" stroke="#2B4A6B" stroke-width="5"/>
    <text x="1365" y="255" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="17" fill="#C8382E">STATION RECHNET IN 2π</text>
    <text x="1365" y="282" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="14" fill="#2B4A6B">RECHENGERÄTE UMSTELLEN</text></g>
  <!-- Handrad F2 -->
  <g><circle cx="1365" cy="460" r="132" fill="url(#a-brass)"/><circle cx="1365" cy="460" r="104" fill="#151517" stroke="#000" stroke-width="4"/>
    ${[0,1,2,3,4,5].map(i => `<line x1="1365" y1="460" x2="${1365 + 100 * Math.sin(i * Math.PI / 3 + (sv.R5 ? 1.047 : 0.4))}" y2="${460 - 100 * Math.cos(i * Math.PI / 3 + (sv.R5 ? 1.047 : 0.4))}" stroke="#2c2c30" stroke-width="14"/>`).join('')}
    <circle cx="1365" cy="460" r="22" fill="url(#a-brass)"/></g>
  <!-- Zeigerinstrument F3 -->
  <g><rect x="1285" y="625" width="160" height="110" rx="10" fill="#2c2f32"/><path d="M1305 715 A60 60 0 0 1 1425 715" fill="#efe6d2"/>
    <line x1="1365" y1="715" x2="${sv.R5 ? 1405 : 1330}" y2="${sv.R5 ? 672 : 678}" stroke="#C8382E" stroke-width="3"/></g>
  <!-- Leiter und Dachluke F7 -->
  <g><rect x="1560" y="320" width="12" height="440" fill="#5c5f62"/><rect x="1650" y="320" width="12" height="440" fill="#5c5f62"/>
    ${Array.from({ length: 8 }, (_, i) => `<rect x="1560" y="${350 + i * 52}" width="102" height="8" fill="#6c7074"/>`).join('')}
    <rect x="1540" y="296" width="140" height="26" fill="${f.hatch ? '#9fb7cf' : '#2a2a2e'}" stroke="#444" stroke-width="3"/>${f.hatch ? '<path d="M1545 296 l130 -40 v-6 l-130 40z" fill="#3a3a3e"/>' : ''}</g>
  <!-- Tisch, Morsetaste (Deko) -->
  <g><rect x="680" y="690" width="560" height="60" fill="#5A3A22"/><rect x="700" y="672" width="90" height="18" rx="4" fill="#2a2a2e"/><rect x="740" y="660" width="40" height="12" rx="4" fill="url(#a-brass)"/>
    <rect x="1120" y="640" width="14" height="50" fill="#2a2a2e"/><ellipse cx="1127" cy="636" rx="34" ry="12" fill="#2a2a2e"/><circle cx="1127" cy="680" r="140" fill="url(#a-lampglow)" opacity="0.7"/></g>
  <rect width="1920" height="1080" fill="url(#a-vignette)"/>
</svg>`;
}

/** Messplattform (Platzhalter für H4) */
export function plattform(st = { flags: {}, solved: {} }) {
  const f = st.flags || {}, sv = st.solved || {};
  return `<svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${defs}
  <defs><linearGradient id="pf-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1622"/><stop offset="0.7" stop-color="#2B4A6B"/><stop offset="1" stop-color="#4b6d8f"/></linearGradient></defs>
  <rect width="1920" height="1080" fill="url(#pf-sky)"/>
  <path d="M0 560 L300 430 L520 500 L760 380 L1000 470 L1250 360 L1500 450 L1920 380 V700 H0Z" fill="#1d2f42"/>
  <!-- Tal mit Dorf und Seilbahn -->
  <g opacity="0.9">${[[560,640],[600,655],[640,648],[700,660],[750,650],[820,662]].map(([x,y]) => `<rect x="${x}" y="${y}" width="6" height="5" fill="#E8A24A"/>`).join('')}
    <path d="M880 650 L1180 470" stroke="#0b1622" stroke-width="2"/><rect x="1170" y="458" width="26" height="18" fill="#0b1622"/><rect x="1176" y="463" width="5" height="4" fill="#E8A24A"/></g>
  <!-- Turm mit Steg (M5) -->
  <g><rect x="1250" y="300" width="160" height="360" fill="#3a3a40"/><path d="M1240 300 L1330 240 L1420 300Z" fill="#2a2a2e"/><rect x="1300" y="330" width="60" height="50" fill="${sv.R7 ? '#C8382E' : '#11161c'}" opacity="${sv.R7 ? 0.4 : 1}"/>
    <rect x="1300" y="520" width="60" height="140" fill="${f.doorM5 ? '#E8A24A' : '#1a1a1e'}" stroke="#555" stroke-width="4" opacity="${f.doorM5 ? 0.85 : 1}"/>
    <path d="M1000 760 L1300 660 L1360 660 L1070 780Z" fill="#7d8a96"/><path d="M1010 740 L1305 640 M1070 760 L1360 650" stroke="#9aa6b2" stroke-width="3"/></g>
  <!-- Flachdach mit Geländer -->
  <path d="M0 760 H1920 V1080 H0Z" fill="#c9d4de"/><path d="M0 760 H1920 V790 H0Z" fill="#e6eef5"/>
  ${Array.from({ length: 20 }, (_, i) => `<rect x="${i * 100}" y="700" width="8" height="70" fill="#5c646c"/>`).join('')}<rect x="0" y="700" width="1920" height="8" fill="#5c646c"/>
  <!-- Wetterhütte M2 -->
  <g><rect x="330" y="420" width="300" height="300" fill="#eef1f3" stroke="#9aa6b2" stroke-width="5"/>${Array.from({ length: 12 }, (_, i) => `<path d="M340 ${440 + i * 22} H620" stroke="#c1ccd6" stroke-width="5"/>`).join('')}
    <path d="M310 420 L480 360 L650 420Z" fill="#dfe6ec" stroke="#9aa6b2" stroke-width="5"/><rect x="360" y="720" width="14" height="60" fill="#9aa6b2"/><rect x="586" y="720" width="14" height="60" fill="#9aa6b2"/>
    <path d="M480 430 V710" stroke="#9aa6b2" stroke-width="4"/><rect x="484" y="440" width="${f.r7open ? 0 : 6}" height="260" fill="#1a2430" opacity="0.6"/>
    <circle cx="660" cy="470" r="14" fill="#E8A24A"/><circle cx="660" cy="470" r="120" fill="url(#a-lampglow)"/>
    <!-- Protokollkasten M3 -->
    <rect x="650" y="560" width="70" height="90" rx="6" fill="#6e7882" stroke="#3a3f44" stroke-width="4"/>${sv.R7 ? '<path d="M650 560 L620 540 V630 L650 650Z" fill="#8a949e"/>' : ''}<rect x="662" y="578" width="46" height="6" fill="#222"/>
    ${sv.R7 && !f.m4Taken ? '<rect x="668" y="600" width="34" height="8" rx="3" fill="url(#a-brass)"/><rect x="690" y="610" width="14" height="14" fill="#C8382E"/>' : ''}</g>
  <!-- Anemometer M1 -->
  <g><rect x="1594" y="380" width="12" height="390" fill="#8a949e"/>
    <g transform="translate(1600 380)">${sv.R7 ? '<g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="0.6s" repeatCount="indefinite"/>' : '<g>'}
      ${[0, 120, 240].map(a => `<g transform="rotate(${a})"><line x1="0" y1="0" x2="70" y2="0" stroke="#5c646c" stroke-width="6"/><path d="M60 -14 a16 16 0 0 1 0 28" fill="#5c646c"/></g>`).join('')}</g></g>
    ${sv.R7 ? '' : '<ellipse cx="1600" cy="380" rx="95" ry="40" fill="#dceaf5" opacity="0.85"/><path d="M1530 400 l10 40 M1570 410 l6 30 M1630 410 l-4 36 M1665 398 l-8 34" stroke="#e8f3fb" stroke-width="7" stroke-linecap="round"/>'}</g>
  <!-- Fußspuren, Schneeverwehung -->
  <g fill="#a9b6c2">${[[860,900],[900,940],[950,910],[1000,950],[1050,920]].map(([x,y]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="6"/>`).join('')}</g>
  <rect width="1920" height="1080" fill="url(#a-vignette)"/>
</svg>`;
}

/** Sturmlicht-Turm (Platzhalter für H5) */
export function turm(st = { flags: {}, solved: {} }) {
  const f = st.flags || {}, sv = st.solved || {};
  const sent = !!f.sent;
  return `<svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${defs}
  <defs><radialGradient id="tm-red" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stop-color="#C8382E" stop-opacity="0.55"/><stop offset="1" stop-color="#C8382E" stop-opacity="0"/></radialGradient>
  <linearGradient id="tm-beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff5a4a" stop-opacity="0.7"/><stop offset="1" stop-color="#ff5a4a" stop-opacity="0"/></linearGradient></defs>
  <rect width="1920" height="1080" fill="#14110e"/>
  <!-- Fensterband mit Talblick -->
  <rect x="120" y="160" width="1680" height="420" fill="url(#a-sky)"/>
  <path d="M120 460 L420 380 L700 430 L960 360 L1260 420 L1520 370 L1800 430 V580 H120Z" fill="#1d2f42"/>
  ${[[820,520],[850,530],[880,522],[930,535],[980,526],[1040,532]].map(([x,y]) => `<rect x="${x}" y="${y}" width="7" height="6" fill="#E8A24A"/>`).join('')}
  ${f.antwort ? '<circle cx="935" cy="528" r="10" fill="#fff4c2"><animate attributeName="opacity" values="1;0.1;1" dur="1.1s" repeatCount="indefinite"/></circle><circle cx="935" cy="528" r="40" fill="#fff4c2" opacity="0.25"/>' : ''}
  ${[120, 540, 960, 1380, 1800].map(x => `<rect x="${x - 10}" y="150" width="20" height="440" fill="#3a2414"/>`).join('')}<rect x="110" y="150" width="1700" height="18" fill="#3a2414"/><rect x="110" y="572" width="1700" height="26" fill="#4a2f1a"/>
  <path d="M120 560 q200 -30 400 0 t400 -10 t400 10 t400 -5 V590 H120Z" fill="#e6eef5" opacity="0.8"/>
  <!-- Boden, Wand -->
  <rect y="598" width="1920" height="482" fill="#2a1b10"/><rect y="598" width="1920" height="482" fill="url(#a-planks)" opacity="0.5"/>
  <!-- Prognosetafel T1 -->
  <g><rect x="270" y="330" width="380" height="300" fill="#efe6d2" stroke="#5A3A22" stroke-width="14"/>
    ${Array.from({ length: 9 }, (_, i) => `<line x1="${290 + i * 42}" y1="345" x2="${290 + i * 42}" y2="615" stroke="#c9d6c4"/>`).join('')}
    <path d="M285 420 C330 380 360 470 420 520 S520 590 560 570 S610 560 640 540" fill="none" stroke="#6B3FA0" stroke-width="4"/>
    ${['q1','q2','q3','q4','q5'].map((q, i) => (f.fin || {})[q] ? `<circle cx="${[300,345,480,520,560][i]}" cy="${[410,455,585,580,570][i]}" r="8" fill="#B08D57" stroke="#2a1b10" stroke-width="2"/>` : '').join('')}
    <rect x="300" y="322" width="24" height="16" fill="url(#a-brass)"/><rect x="596" y="322" width="24" height="16" fill="url(#a-brass)"/><rect x="440" y="630" width="20" height="160" fill="#3a2414"/></g>
  <!-- Signalscheinwerfer T4 -->
  <g><rect x="910" y="700" width="100" height="160" fill="#2a2a2e"/><ellipse cx="960" cy="860" rx="120" ry="24" fill="#1d1d20"/>
    <rect x="840" y="540" width="240" height="170" rx="30" fill="#34343a" stroke="#1d1d20" stroke-width="6"/>
    <circle cx="960" cy="625" r="70" fill="${sent ? '#ff5a4a' : '#1a1a1e'}" stroke="url(#a-brass)" stroke-width="8"/>
    ${[0,1,2,3,4].map(i => `<rect x="${898 + i * 26}" y="560" width="12" height="130" fill="#26262b" opacity="${sent ? 0.35 : 0.9}"/>`).join('')}
    ${sent ? '<path d="M1030 600 L1800 360 L1800 500 L1030 650Z" fill="url(#tm-beam)"><animate attributeName="opacity" values="1;0.15;1;1;0.15;1" dur="2.2s" repeatCount="indefinite"/></path><circle cx="960" cy="625" r="300" fill="url(#tm-red)"><animate attributeName="opacity" values="1;0.3;1;1;0.3;1" dur="2.2s" repeatCount="indefinite"/></circle>' : ''}</g>
  <!-- Stehpult mit Warnformular T2 und Hebel T3 -->
  <g><path d="M1240 600 L1460 600 L1440 660 L1260 660Z" fill="#5A3A22"/><rect x="1330" y="660" width="40" height="200" fill="#3a2414"/>
    <rect x="1280" y="594" width="140" height="40" fill="${f.warnOk ? '#f6efdc' : '#e6d9ba'}" transform="rotate(-6 1350 614)"/><circle cx="1300" cy="580" r="40" fill="url(#a-lampglow)"/>
    <rect x="1530" y="720" width="80" height="140" rx="8" fill="url(#a-brass)"/><rect x="1555" y="735" width="30" height="110" rx="6" fill="#2a1b10"/>
    <g transform="rotate(${sent ? 35 : -35} 1570 830)"><rect x="1563" y="690" width="14" height="140" rx="6" fill="#9a2a22"/><circle cx="1570" cy="690" r="22" fill="#C8382E" stroke="#5a1a14" stroke-width="4"/></g>
    ${f.warnOk ? '' : '<circle cx="1570" cy="830" r="9" fill="#888"/><path d="M1570 830 l30 30" stroke="#888" stroke-width="3"/>'}</g>
  <!-- Signaltabelle (Deko-Info) -->
  <g><rect x="1660" y="640" width="150" height="190" fill="#e6d9ba" stroke="#5A3A22" stroke-width="6"/>${[0,1,2,3,4,5].map(i => `<rect x="1680" y="${665 + i * 25}" width="${60 + (i % 3) * 25}" height="8" fill="#8a7a5a"/>`).join('')}</g>
  <rect width="1920" height="1080" fill="url(#a-vignette)"/>
</svg>`;
}

/** Epilog: Vormittag nach dem Sturm (Platzhalter für H6) */
export function epilog() {
  return `<svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${defs}
  <defs><linearGradient id="ep-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb2e0"/><stop offset="1" stop-color="#d9ecfa"/></linearGradient></defs>
  <rect width="1920" height="1080" fill="url(#ep-sky)"/><circle cx="1500" cy="250" r="70" fill="#fff8de"/><circle cx="1500" cy="250" r="220" fill="#fff8de" opacity="0.25"/>
  <path d="M0 620 L300 470 L560 540 L820 420 L1080 520 L1360 400 L1640 500 L1920 430 V1080 H0Z" fill="#f4f8fb"/>
  <path d="M0 620 L300 470 L560 540 L820 420 L1080 520 L1360 400 L1640 500 L1920 430" fill="none" stroke="#c6d6e4" stroke-width="6"/>
  ${[[760,760],[800,775],[850,765],[905,780],[960,770],[1010,785]].map(([x,y]) => `<g><rect x="${x}" y="${y}" width="34" height="26" fill="#8a5a3a"/><path d="M${x - 4} ${y} L${x + 17} ${y - 16} L${x + 38} ${y}Z" fill="#fff"/><rect x="${x + 22}" y="${y - 20}" width="6" height="12" fill="#6a4a3a"/></g>`).join('')}
  ${[0,1,2].map(i => `<path d="M${830 + i * 70} ${740 - i * 6} q10 -30 -4 -60 q-14 -30 6 -60" fill="none" stroke="#fff" stroke-width="6" opacity="0.6"/>`).join('')}
  <path d="M1060 800 L1380 520" stroke="#444" stroke-width="3"/><rect x="1040" y="790" width="40" height="26" fill="#C8382E"/>
  <rect x="0" y="0" width="140" height="1080" fill="#3a2414"/><rect x="1780" y="0" width="140" height="1080" fill="#3a2414"/><rect x="0" y="960" width="1920" height="120" fill="#4a2f1a"/>
</svg>`;
}

/** Schlüssel am Haken (für den Fall, dass O1 als Bild vorliegt) */
export function keyOnHook() {
  return `<svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}<g><circle cx="1315" cy="520" r="6" fill="url(#a-brass)"/><path d="M1315 526 v60" stroke="url(#a-brass)" stroke-width="9"/><path d="M1315 586 h18 M1315 572 h12" stroke="url(#a-brass)" stroke-width="7"/><circle cx="1315" cy="520" r="20" fill="none" stroke="url(#a-brass)" stroke-width="7"/><rect x="1290" y="600" width="50" height="26" rx="5" fill="#B08D57"/></g></svg>`;
}

/** W1 – Schreibstreifen auf dem Boden */
export function strips() {
  const roll = (x, y, r, c) => `<g transform="rotate(${r} ${x} ${y})"><rect x="${x}" y="${y}" width="120" height="22" rx="3" fill="#efe6d2" stroke="#b9a77f" stroke-width="2"/><path d="M${x + 6} ${y + 14} q20 -10 40 -2 t40 2 t30 -4" fill="none" stroke="${c}" stroke-width="2.5"/><circle cx="${x + 120}" cy="${y + 11}" r="12" fill="#e2d6b8" stroke="#b9a77f" stroke-width="2"/></g>`;
  return `<svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  ${roll(440, 880, -6, '#6B3FA0')}${roll(520, 893, 9, '#B3261E')}${roll(600, 878, -14, '#6B3FA0')}${roll(470, 900, 4, '#B3261E')}${roll(575, 901, -3, '#6B3FA0')}${roll(640, 892, 12, '#B3261E')}
  </svg>`;
}

/** W2 – Leuchttisch, leuchtet solange Streifen darauf liegen */
export function lighttable(on) {
  return `<svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><radialGradient id="lt-glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#e9f3ff" stop-opacity="${on ? 0.5 : 0}"/><stop offset="1" stop-color="#e9f3ff" stop-opacity="0"/></radialGradient></defs>
  ${on ? '<ellipse cx="702" cy="600" rx="200" ry="70" fill="url(#lt-glow)"/><path d="M612 606 H792 L806 640 H598 Z" fill="#f4f9ff" opacity="0.85"/>' : ''}
  ${[0, 1, 2, 3].map(i => `<rect x="${622 + i * 42}" y="${611 + (i % 2) * 6}" width="38" height="16" fill="#efe6d2" opacity="0.95" transform="rotate(${i * 3 - 4} ${640 + i * 42} 620)"/>`).join('')}
  </svg>`;
}

/** W3 – Schublade offen, ggf. mit Logbuch */
export function drawer(withBook) {
  return `<svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}
  <path d="M410 700 H660 L690 790 H380 Z" fill="#2a190d"/><path d="M380 790 H690 V840 H380 Z" fill="url(#a-wood)" stroke="#24170d" stroke-width="4"/>
  ${[0, 1, 2, 3].map(i => `<rect x="${452 + i * 44}" y="808" width="26" height="14" rx="3" fill="#1a0f07" stroke="url(#a-brass)" stroke-width="3"/>`).join('')}
  ${withBook ? '<g><path d="M450 720 L620 712 L640 770 L440 780 Z" fill="#2f5a3a" stroke="#173322" stroke-width="4"/><path d="M490 735 L590 731 L596 748 L494 752 Z" fill="#efe6d2"/></g>' : ''}
  </svg>`;
}
