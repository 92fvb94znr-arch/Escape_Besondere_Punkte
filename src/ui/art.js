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

/** Vorschau Instrumentenkammer */
export function kammer() {
  return `<svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${defs}
  <rect width="1920" height="1080" fill="#120c08"/>
  <path d="M0 0 L760 330 H1160 L1920 0 Z" fill="#1d140d"/><path d="M0 1080 L760 700 H1160 L1920 1080 Z" fill="#24170d"/>
  <rect x="760" y="330" width="400" height="370" fill="#17100a"/>
  <rect x="890" y="430" width="140" height="270" fill="#2a2a2e" stroke="#3a3a40" stroke-width="6"/><circle cx="960" cy="410" r="9" fill="#C8382E"/>
  <path d="M1160 620 L1700 780 V840 L1160 660 Z" fill="#4a2f1a"/>
  ${[0,1,2].map(i=>{const x=1230+i*150, y=560+i*46, s=1+i*0.12; return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-40" y="-70" width="80" height="70" rx="6" fill="#efe6d2" stroke="url(#a-brass)" stroke-width="4"/>${i<2?`<path d="M-36 -35 C-15 ${i?-55:-20} 10 ${i?-10:-50} 36 -35" fill="none" stroke="${i?'#B3261E':'#6B3FA0'}" stroke-width="3" ${i?'stroke-dasharray="7 5"':''}/>`:''}<rect x="-48" y="0" width="96" height="16" fill="url(#a-brass)"/></g>`}).join('')}
  <path d="M1270 520 V500 L1480 560 V590" stroke="url(#a-brass)" stroke-width="5" fill="none"/>
  <ellipse cx="1420" cy="300" rx="80" ry="22" fill="#d8d4c8"/><circle cx="1420" cy="330" r="260" fill="url(#a-lampglow)"/>
  <g transform="translate(300 380)"><rect width="300" height="200" fill="#1f2a24" stroke="#4a2f1a" stroke-width="12"/>
    <text x="24" y="70" font-family="'Segoe Print','Bradley Hand','Comic Sans MS',cursive" font-size="26" fill="#e8e6df" opacity="0.85">Wie ändert sich</text>
    <text x="24" y="112" font-family="'Segoe Print','Bradley Hand','Comic Sans MS',cursive" font-size="26" fill="#e8e6df" opacity="0.85">die Tendenz?</text></g>
  <rect width="1920" height="1080" fill="url(#a-vignette)"/>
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
