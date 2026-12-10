import { game } from './engine/game.js';

// Schneetreiben vor dem Fenster der Wachstube (entfällt bei „Bewegung reduzieren“)
function snow() {
  const c = document.getElementById('snow');
  const ctx = c.getContext('2d');
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flakes = Array.from({ length: reduce ? 0 : 260 }, () => ({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2.6, v: 1 + Math.random() * 2.5, w: 2 + Math.random() * 4 }));
  let t = 0;
  function frame() {
    t += 0.016;
    const full = c.classList.contains('full');
    const Wc = full ? 1920 : 500, Hc = full ? 1080 : 390;
    if (c.width !== Wc) { c.width = Wc; c.height = Hc; }
    ctx.clearRect(0, 0, Wc, Hc);
    const gustK = 1 + 0.8 * Math.max(0, Math.sin(t * 0.5));
    ctx.fillStyle = 'rgba(235,242,250,0.85)';
    const k = full ? 2.2 : 1;
    for (const f of flakes) {
      f.x += f.w * gustK * k / Wc; f.y += f.v * k / Hc;
      if (f.x > 1.01) f.x = -0.01; if (f.y > 1.01) { f.y = -0.01; f.x = Math.random(); }
      ctx.beginPath(); ctx.arc(f.x * Wc, f.y * Hc, f.r * (full ? 1.5 : 1), 0, Math.PI * 2); ctx.fill();
    }
    if (!c.hidden) requestAnimationFrame(frame); else setTimeout(() => requestAnimationFrame(frame), 500);
  }
  if (!reduce) requestAnimationFrame(frame);
}

game.init();
snow();
// Zugriff für automatische Tests – in der veröffentlichten Fassung nur mit ?test in der Adresse
if (typeof __BUNDLE__ === 'undefined' || /[?&]test\b/.test(location.search)) window.__game = game;

// Offline-Betrieb: nur in der gebündelten Fassung auf einem Webserver (nicht im Artifact, nicht per Doppelklick)
if (typeof __BUNDLE__ !== 'undefined' && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch { /* z. B. in eingebetteten Seiten gesperrt */ }
}
