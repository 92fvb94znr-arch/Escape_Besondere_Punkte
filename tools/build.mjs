// Bündelt das Spiel in eine einzige Datei dist/index.html (läuft auch per Doppelklick, ohne Server).
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';

const res = await build({
  entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false,
  target: ['safari15', 'chrome100', 'firefox100'], legalComments: 'none', drop: ['debugger'],
  define: { __BUNDLE__: 'true' },
});
const js = res.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = readFileSync('src/ui/styles.css', 'utf8');
let html = readFileSync('index.html', 'utf8')
  .replace('<link rel="stylesheet" href="src/ui/styles.css">', () => `<style>${css}</style>`)
  .replace('<script type="module" src="src/main.js"></script>', () => `<script>${js}</script>`); // Funktion: keine $-Ersetzungsmuster
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html);
for (const f of ['sw.js', 'manifest.webmanifest', 'icon.svg']) copyFileSync(f, 'dist/' + f);
// Notfall-ZIP: dieselben Dateien, offline per Doppelklick auf index.html startbar
console.log('dist/index.html', (html.length / 1024).toFixed(0), 'KB');
