import { game } from './engine/game.js';

// Schneetreiben vor dem Fenster der Wachstube (entfällt bei „Bewegung reduzieren“)
function snow() {
  const c = document.getElementById('snow');
  const ctx = c.getContext('2d');
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flakes = Array.from({ length: reduce ? 0 : 140 }, () => ({ x: Math.random() * 500, y: Math.random() * 390, r: 0.8 + Math.random() * 2.6, v: 1 + Math.random() * 2.5, w: 2 + Math.random() * 4 }));
  let t = 0;
  function frame() {
    t += 0.016;
    ctx.clearRect(0, 0, 500, 390);
    const gustK = 1 + 0.8 * Math.max(0, Math.sin(t * 0.5));
    ctx.fillStyle = 'rgba(235,242,250,0.85)';
    for (const f of flakes) {
      f.x += f.w * gustK; f.y += f.v;
      if (f.x > 510) f.x = -10; if (f.y > 395) { f.y = -5; f.x = Math.random() * 500; }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
    }
    if (!c.hidden) requestAnimationFrame(frame); else setTimeout(() => requestAnimationFrame(frame), 500);
  }
  if (!reduce) requestAnimationFrame(frame);
}

game.init();
snow();
window.__game = game; // für automatische Tests und den späteren Lehrkraft-Modus
