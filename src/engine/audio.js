// Ton: zuerst wird die Datei assets/audio/<ID>.mp3 versucht; fehlt sie,
// erzeugt die Web Audio API einen Ersatzklang (Wind, Klicks, Glocke, Funkrauschen).
import { AUDIO_FILES } from '../data/assets.js';
let ctx = null, master = null, buses = {}, windNodes = null;
const settings = { music: 0.6, sfx: 0.8, voice: 1 };
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function unlock() {
  if (ctx) { ctx.resume?.(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.connect(ctx.destination);
  for (const b of ['music', 'sfx', 'voice']) { buses[b] = ctx.createGain(); buses[b].gain.value = settings[b]; buses[b].connect(master); }
}

export function setVolumes(s) {
  Object.assign(settings, s);
  for (const b of Object.keys(buses)) buses[b].gain.value = settings[b];
  if (voiceEl) voiceEl.volume = Math.min(1, settings.voice);
}

function noiseBuffer(seconds = 2) {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } // braunes Rauschen
  return buf;
}

/** Sturm vor dem Fenster: gefiltertes Rauschen mit langsamen Böen. */
export function startWind(level = 0.35) {
  if (!ctx || windNodes) return;
  const src = ctx.createBufferSource(); src.buffer = noiseBuffer(4); src.loop = true;
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = 0.7;
  const g = ctx.createGain(); g.gain.value = level;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = level * 0.6;
  const lfo2 = ctx.createOscillator(); lfo2.frequency.value = 0.05;
  const lfo2Gain = ctx.createGain(); lfo2Gain.gain.value = 180;
  lfo.connect(lfoGain).connect(g.gain); lfo2.connect(lfo2Gain).connect(bp.frequency);
  src.connect(bp).connect(g).connect(buses.music);
  src.start(); lfo.start(); lfo2.start();
  windNodes = { src, g, level };
}

export function gust() {
  if (!ctx || !windNodes) return;
  const t = ctx.currentTime, g = windNodes.g.gain;
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t);
  g.linearRampToValueAtTime(windNodes.level * 2.6, t + 0.6);
  g.linearRampToValueAtTime(windNodes.level, t + 3.5);
}

function env(node, t, a, peak, d) {
  node.gain.setValueAtTime(0, t); node.gain.linearRampToValueAtTime(peak, t + a); node.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}

function tone(freq, dur, type = 'sine', vol = 0.3, bus = 'sfx', when = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq;
  const g = ctx.createGain(); env(g, t, 0.005, vol, dur);
  o.connect(g).connect(buses[bus]); o.start(t); o.stop(t + dur + 0.05);
}

function burst(dur, freq, q, vol, bus = 'sfx', when = 0, type = 'bandpass') {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const s = ctx.createBufferSource(); s.buffer = noiseBuffer(Math.max(0.3, dur + 0.1));
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain(); env(g, t, 0.002, vol, dur);
  s.connect(f).connect(g).connect(buses[bus]); s.start(t); s.stop(t + dur + 0.1);
}

const fileCache = {};
function tryFile(id, bus) {
  if (!AUDIO_FILES.includes(id) || fileCache[id] === false) return false;
  if (!ctx || location.protocol === 'file:') return false;
  if (fileCache[id]) { const s = ctx.createBufferSource(); s.buffer = fileCache[id]; s.connect(buses[bus]); s.start(); return true; }
  fileCache[id] = false;
  fetch(`assets/audio/${id}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject())
    .then(b => ctx.decodeAudioData(b)).then(buf => { fileCache[id] = buf; }).catch(() => { fileCache[id] = false; });
  return false;
}

/** Bekannte Geräusche aus Phase 2 (S1 … S8) und Ereignisse. */
export function sfx(name) {
  if (!ctx) return;
  switch (name) {
    case 'pickup': burst(0.08, 2400, 1.5, 0.35); tone(1800, 0.05, 'triangle', 0.08); break;           // S1
    case 'right': burst(0.05, 900, 2, 0.5); tone(660, 0.9, 'sine', 0.18, 'sfx', 0.08); tone(990, 0.9, 'sine', 0.1, 'sfx', 0.08); break; // S2
    case 'wrong': burst(0.18, 160, 1, 0.6); burst(0.06, 600, 3, 0.25, 'sfx', 0.12); break;          // S3
    case 'card': burst(0.25, 3500, 0.8, 0.12); burst(0.15, 2500, 0.8, 0.1, 'sfx', 0.3); break;     // S4
    case 'door': burst(0.5, 250, 0.6, 0.4); burst(0.3, 500, 4, 0.15, 'sfx', 0.1); break;           // S5
    case 'radio': burst(0.25, 2800, 0.5, 0.18, 'voice'); break;                                    // S6
    case 'ratchet': burst(0.03, 3000, 2, 0.25); break;                                             // S8
    case 'select': tone(1200, 0.04, 'triangle', 0.06); break;
    case 'shutter': burst(0.35, 300, 0.8, 0.7); burst(0.2, 180, 0.8, 0.5, 'sfx', 0.25); break;
    case 'chime4': for (let i = 0; i < 4; i++) { tone(523, 1.4, 'sine', 0.22, 'sfx', i * 0.75); tone(1046, 1.0, 'sine', 0.06, 'sfx', i * 0.75); } break;
  }
}

// ---- Sprachaufnahmen (Funksprüche V1 … V15) über ein <audio>-Element:
// läuft auch per Doppelklick (file://). Unter http(s) wird die Datei vorab als Ganzes
// geladen (Blob), damit der Service Worker sie für den Offline-Betrieb speichert.
let voiceEl = null;
const blobUrls = {};
const isHttp = () => /^https?:$/.test(location.protocol);
function srcFor(id) { return blobUrls[id] || `assets/audio/${id}.mp3`; }
export function preloadVoices() {
  if (!isHttp()) return;
  for (const id of AUDIO_FILES) {
    if (!/^V\d+$/.test(id) || blobUrls[id]) continue;
    blobUrls[id] = null;
    fetch(`assets/audio/${id}.mp3`).then(r => r.ok ? r.blob() : Promise.reject())
      .then(b => { blobUrls[id] = URL.createObjectURL(b); }).catch(() => { delete blobUrls[id]; });
  }
}
export function hasVoice(id) { return AUDIO_FILES.includes(id); }
export function stopVoice() { if (voiceEl) { voiceEl.pause(); voiceEl.onended = voiceEl.ontimeupdate = voiceEl.onerror = null; voiceEl = null; } }
/** Spielt die Aufnahme ab und gibt das Audio-Element zurück (oder null: nur Funkrauschen). */
export function voice(id) {
  stopVoice();
  if (ctx) burst(0.3, 2600, 0.4, 0.12, 'voice');
  if (!hasVoice(id) || settings.voice <= 0) return null;
  const a = new Audio(srcFor(id));
  a.volume = Math.min(1, settings.voice);
  voiceEl = a;
  return a;
}

export function tick() { if (ctx && !reduced()) burst(0.015, 4000, 3, 0.04); }

/** Grundlautstärke des Sturms je Raum (Plattform laut, innen gedämpft) */
export function setWind(level) {
  if (!ctx || !windNodes) return;
  windNodes.level = level;
  const g = windNodes.g.gain, t = ctx.currentTime;
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(level, t + 1.5);
}
