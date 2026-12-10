// Bündelt das Spiel in eine einzige Datei dist/index.html (läuft auch per Doppelklick, ohne Server).
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync } from 'node:fs';

// Geräusche als data:-URLs einbetten (laufen so auch per Doppelklick, wo fetch() auf Dateien nicht geht)
const SFX = {};
if (existsSync('assets/sfx')) for (const f of readdirSync('assets/sfx')) if (f.endsWith('.mp3'))
  SFX[f.slice(0, -4)] = 'data:audio/mpeg;base64,' + readFileSync('assets/sfx/' + f).toString('base64');
const res = await build({
  entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false,
  target: ['safari15', 'chrome100', 'firefox100'], legalComments: 'none', drop: ['debugger'],
  define: { __BUNDLE__: 'true', __SFX__: JSON.stringify(SFX) },
});
const js = res.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = readFileSync('src/ui/styles.css', 'utf8');
let html = readFileSync('index.html', 'utf8')
  .replace('<link rel="stylesheet" href="src/ui/styles.css">', () => `<style>${css}</style>`)
  .replace('<script type="module" src="src/main.js"></script>', () => `<script>${js}</script>`); // Funktion: keine $-Ersetzungsmuster
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html);
// Mediendateien (Funksprüche) neben die HTML-Datei kopieren; der Service Worker speichert sie vorab
const media = [];
for (const dir of ['assets/audio', 'assets/img']) {   // assets/sfx steckt schon in index.html
  if (!existsSync(dir)) continue;
  mkdirSync('dist/' + dir, { recursive: true });
  for (const f of readdirSync(dir)) { copyFileSync(`${dir}/${f}`, `dist/${dir}/${f}`); media.push(`./${dir}/${f}`); }
}
copyFileSync('manifest.webmanifest', 'dist/manifest.webmanifest'); copyFileSync('icon.svg', 'dist/icon.svg');
writeFileSync('dist/sw.js', readFileSync('sw.js', 'utf8').replace('/*MEDIA*/', () => media.map(m => `'${m}'`).join(', ')));
// Notfall-ZIP: dieselben Dateien, offline per Doppelklick auf index.html startbar
console.log('dist/index.html', (html.length / 1024).toFixed(0), 'KB');
