// Spielmechanik: Szene, Hotspots, Inventar, Notizbuch, Hinweise, Untertitel, Fortschritt.
import { store, newState } from './state.js';
import * as SAVE from './save.js';
import * as AUDIO from './audio.js';
import { hintStatus, takeHint } from './hints.js';
import { ROOMS } from '../data/rooms.js';
import { T } from '../data/texts.js';
import { CARDS } from '../data/cards.js';
import { checkCard } from '../math/validate.js';
import * as ART from '../ui/art.js';
import { IMAGE_FILES, VOICE_TIMING } from '../data/assets.js';
import { renderR1 } from '../puzzles/r1-streifen.js';
import { renderR2 } from '../puzzles/r2-zeitschloss.js';
import { renderR3 } from '../puzzles/r3-getriebe.js';
import { renderR4 } from '../puzzles/r4-lochkarte.js';
import { renderR5 } from '../puzzles/r5-peilung.js';
import { renderR6 } from '../puzzles/r6-signalflanke.js';
import { renderR7 } from '../puzzles/r7-anemometer.js';
import { renderFinale, renderWarnung } from '../puzzles/finale.js';
import { renderBonus } from '../puzzles/bonus.js';
import * as F from '../math/functions.js';

const $ = (sel, root = document) => root.querySelector(sel);
const PUZZLES = {
  R1: { render: renderR1, title: () => T.R1.titel }, R2: { render: renderR2, title: () => T.R2.titel },
  R3: { render: renderR3, title: () => T.R3.titel }, R4: { render: renderR4, title: () => T.R4.titel },
  R5: { render: renderR5, title: () => T.R5.titel }, R6: { render: renderR6, title: () => T.R6.titel },
  R7: { render: renderR7, title: () => T.R7.titel },
  FIN: { render: renderFinale, title: () => T.FIN.titel }, WARN: { render: renderWarnung, title: () => T.WARN.titel },
  BONUS: { render: renderBonus, title: () => T.BONUS.titel },
};
// Merkkarten werden verfügbar, sobald das zugehörige Rätsel (bzw. der Teilschritt) erreicht ist
const CARD_ORDER = [['K1', s => s.solved.R2], ['K2', s => s.solved.R3], ['K3', s => s.flags.r4 && s.flags.r4.step1], ['K4', s => s.flags.r6 && s.flags.r6.slot], ['K5', s => s.solved.R6]];
const ITEMS = {
  W4: { name: 'Stationslogbuch', icon: 'logbook' },
  W7: { name: 'Schlüssel „INSTR.“', icon: 'key' },
  I3: { name: 'Steigungswerk', icon: 'gear' },
  I9: { name: 'Steigungswerk (blau)', icon: 'gearBlue' },
  M4: { name: 'Turmschlüssel', icon: 'keyRed' },
};

export const game = {
  store,
  sfx: AUDIO.sfx,
  openPuzzle: null,

  init() {
    window.addEventListener('pointerdown', e => { window.__lastPointerType = e.pointerType; }, true);
    this.stage = $('#stage');
    this.fit(); window.addEventListener('resize', () => this.fit());
    store.on(() => { this.renderHUD(); this.save(); });
    // sichtbare Spielzeit zählen (für die Hinweisstufen)
    setInterval(() => {
      if (document.visibilityState === 'visible' && this.running) {
        store.s.playSeconds += 1;
        if (store.s.playSeconds % 5 === 0) this.save();
        this.refreshHintPanel?.();
      }
    }, 1000);
    setInterval(() => { if (this.running && store.s.room === 'wachstube' && !this.openPuzzle) AUDIO.tick(); }, 1000);
    document.getElementById('hud-notebook').addEventListener('click', () => this.openNotebook());
    document.getElementById('hud-radio').addEventListener('click', () => this.openRadio());
    document.getElementById('hud-lupe').addEventListener('click', () => {
      document.body.classList.add('reveal'); setTimeout(() => document.body.classList.remove('reveal'), 2000);
    });
    this.startScreen();
  },

  fit() {
    // Der mittlere 4:3-Bereich (1440 × 1080) muss immer ganz sichtbar sein; auf
    // schmaleren Bildschirmen (iPad) werden nur die Dekorationsränder abgeschnitten.
    const k = Math.min(window.innerWidth / 1440, window.innerHeight / 1080);
    this.scale = k;
    this.stage.style.transform = `translate(-50%, -50%) scale(${k})`;
    document.body.classList.toggle('portrait', window.innerHeight > window.innerWidth && window.innerWidth < 1100);
  },

  save() { if (this.running) SAVE.save(store.s); },

  // ---------------------------------------------------------------- Start
  startScreen() {
    const loaded = SAVE.load();
    const el = $('#start');
    const hasSave = loaded && loaded.state;
    const info = hasSave ? `Gespeichert: ${ROOMS[loaded.state.room].title}, Stationsuhr ${loaded.state.clock}` : '';
    el.innerHTML = `
      <div class="title-card">
        <p class="kicker typewriter">Wetterwarte Hoher Kamm · 1240 m</p>
        <h1>${T.titel}</h1><p class="sub">${T.untertitel}</p>
        <div class="start-buttons">
          ${hasSave ? `<button class="brass big" id="btn-continue">Fortsetzen</button>` : ''}
          <button class="brass big" id="btn-new">${hasSave ? 'Neues Spiel' : 'Dienst antreten'}</button>
        </div>
        ${hasSave ? `<p class="saveinfo">${info}</p>` : ''}
        ${loaded && loaded.error ? `<p class="saveinfo warn">${T.spielstand_alt}</p>` : ''}
        ${!SAVE.canSave() ? `<p class="saveinfo warn">Dieser Browser kann nicht speichern (z. B. privates Surfen). Notiere dir den Spielstand-Code im Notizbuch.</p>` : ''}
        <button class="linklike" id="btn-code">Spielstand-Code eingeben</button>
        ${this.teacherRequested() ? '<button class="linklike" id="btn-teacher">Lehrkraft-Modus</button>' : ''}
        <p class="tiny">Ton empfohlen · Taschenrechner: ClassPad erlaubt</p>
      </div>`;
    el.hidden = false;
    $('#btn-new').addEventListener('click', async () => {
      if (hasSave && !(await this.ask(T.neustart_frage, 'Neu beginnen', 'Abbrechen'))) return;
      SAVE.clear(); this.begin(newState());
    });
    if (hasSave) $('#btn-continue').addEventListener('click', () => this.begin(loaded.state));
    $('#btn-teacher')?.addEventListener('click', () => this.teacherMode());
    $('#btn-code').addEventListener('click', async () => {
      const c = await this.ask('Spielstand-Code eingeben (z. B. SW-ABC):', 'Laden', 'Abbrechen', true);
      if (c == null || c === false) return;
      const st = SAVE.decode(c);
      if (!st) { await this.ask(T.code_ungueltig, 'OK'); return; }
      this.begin(st);
    });
  },

  /** Lehrkraft-Modus: Adresse mit ?lehrkraft oder #lehrkraft aufrufen */
  teacherRequested() { return /[?&]lehrkraft\b/.test(location.search) || location.hash === '#lehrkraft'; },

  async teacherMode() {
    const pw = await this.ask('Lehrkraft-Modus: Kennwort eingeben', 'Öffnen', 'Abbrechen', true);
    if (pw == null || pw === false) return;
    if (!SAVE.kennwortOk(pw)) { await this.ask('Das Kennwort stimmt nicht.', 'OK'); return; }
    const d = $('#dialog');
    const names = { wachstube: 'Wachstube (R1, R2)', instrumentenkammer: 'Instrumentenkammer (R3, R4)', funkraum: 'Funkraum (R5, R6)', plattform: 'Messplattform (R7)', turm: 'Sturmlicht-Turm (Finale)', epilog: 'Epilog und Abschlussprotokoll' };
    d.innerHTML = `<div class="dialog-card paper"><h3>Lehrkraft-Modus</h3><p>Spiel am Anfang eines Raums starten. Alle vorherigen Rätsel gelten als gelöst. Der bisherige Spielstand auf diesem Gerät wird überschrieben.</p>
      <div class="teacher-rooms">${SAVE.PRESET_ROOMS.map(r => `<button class="brass small" data-room="${r}">${names[r]}</button>`).join('')}</div>
      <div class="actions"><button class="brass" id="dlg-no">Schließen</button></div></div>`;
    d.hidden = false;
    $('#dlg-no', d).addEventListener('click', () => { d.hidden = true; d.innerHTML = ''; });
    d.querySelectorAll('[data-room]').forEach(b => b.addEventListener('click', () => {
      d.hidden = true; d.innerHTML = '';
      const st = SAVE.presetFor(b.dataset.room);
      this.begin(st);
      if (b.dataset.room === 'epilog') setTimeout(() => this.showProtokoll(), 300);
    }));
  },

  begin(state) {
    AUDIO.unlock(); AUDIO.preloadVoices();
    store.replace(state);
    AUDIO.setVolumes(state.settings);
    $('#start').hidden = true;
    this.running = true;
    this.renderRoom();
    AUDIO.startWind(0.3); AUDIO.startMusic();
    if (!state.prologSeen) {
      setTimeout(() => this.subtitles(T.V1, 'Dr. Brandt (Funk)', 'V1', () => store.set(s => { s.prologSeen = true; })), 700);
    }
  },

  // ---------------------------------------------------------------- Raum
  renderRoom() {
    const s = store.s, room = ROOMS[s.room];
    const bg = $('#bg');
    // Echtes Bild aus Phase 2, sobald eingetragen; sonst gezeichneter Platzhalter
    bg.innerHTML = IMAGE_FILES.includes(room.image) ? `<img src="assets/img/${room.image}.webp" alt="" width="1920" height="1080">` : ART[room.art](s);
    const ov = $('#overlays'); ov.innerHTML = '';
    for (const o of room.overlays) if (o.when(s)) {
      const [fn, ...args] = o.art(s);
      if (IMAGE_FILES.includes(o.id)) {
        ov.insertAdjacentHTML('beforeend', `<img src="assets/img/${o.id}.webp" alt="" width="1920" height="1080">`);
        if (o.id === 'O1' && args[0]) ov.insertAdjacentHTML('beforeend', ART.keyOnHook()); // Schlüssel separat, damit er verschwinden kann
      } else ov.insertAdjacentHTML('beforeend', ART[fn](...args));
    }
    // Schneetreiben: im Fenster der Wachstube, auf der Plattform über das ganze Bild
    const snow = $('#snow');
    snow.hidden = !(s.room === 'wachstube' || s.room === 'plattform');
    snow.classList.toggle('full', s.room === 'plattform');
    this.renderHotspots();
    this.renderHUD();
  },

  renderHotspots() {
    const s = store.s, room = ROOMS[s.room];
    const svg = $('#hotspots');
    svg.innerHTML = '';
    for (const o of room.objects) {
      if (o.when && !o.when(s)) continue;
      const name = T.objekte[o.label || o.id] || T.I[o.id] || T.F[o.id] || T.M[o.id] || T.T[o.id] || (o.id === 'E1' ? 'Abschlussprotokoll' : o.id);
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      p.setAttribute('points', o.points.map(q => q.join(',')).join(' '));
      p.setAttribute('class', 'hotspot'); p.setAttribute('tabindex', '0');
      p.setAttribute('role', 'button'); p.setAttribute('aria-label', name);
      p.dataset.id = o.id;
      const [cx, cy] = o.points.reduce((a, q) => [a[0] + q[0] / o.points.length, a[1] + q[1] / o.points.length], [0, 0]);
      const top = Math.min(...o.points.map(q => q[1]));
      p.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') this.label(name, cx, top); });
      p.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse') this.label(null); });
      p.addEventListener('click', ev => this.tapObject(o.id, name, cx, top, ev));
      p.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); this.useObject(o.id); } });
      svg.appendChild(p);
    }
  },

  // iPad: erstes Antippen zeigt Namen und Lichtsaum, zweites löst aus
  lastTap: null,
  tapObject(id, name, cx, top, ev) {
    const touch = window.__lastPointerType === 'touch' || window.__lastPointerType === 'pen';
    if (touch && this.lastTap !== id && !store.s.selected) {
      this.lastTap = id; this.label(name, cx, top);
      document.querySelectorAll('.hotspot.armed').forEach(h => h.classList.remove('armed'));
      ev.target.classList.add('armed');
      return;
    }
    this.lastTap = null; this.label(null);
    this.useObject(id);
  },

  label(text, x, y) {
    const l = $('#label');
    if (!text) { l.hidden = true; return; }
    l.textContent = text; l.style.left = x + 'px'; l.style.top = Math.max(20, y - 60) + 'px'; l.hidden = false;
  },

  useObject(id) {
    const s = store.s;
    const sel = s.selected;
    if (sel) { // Gegenstand benutzen
      if (id === 'I1' && sel === 'I3' && !s.solved.R3) return this.showPuzzle('R3'); // Auswahl bleibt für den Schlitz
      if (id === 'F5' && sel === 'I9' && s.solved.R5 && !s.solved.R6) return this.showPuzzle('R6');
      store.set(st => { st.selected = null; });
      if (id === 'W8' && sel === 'W7') return this.openDoor();
      if (id === 'M5' && sel === 'M4') { store.set(st => { st.flags.doorM5 = true; st.inventory = st.inventory.filter(i => i !== 'M4'); }); this.sfx('door'); this.toast(T.M5_auf); return this.renderRoom(); }
      this.toast(T.W8_falscherGegenstand); this.sfx('wrong'); return;
    }
    switch (id) {
      case 'W1':
        store.set(st => { st.flags.strips = true; }); this.sfx('pickup'); this.toast(T.W1_info); this.renderRoom(); return;
      case 'W2':
        if (!s.flags.strips) return this.toast(T.W2_leer);
        if (s.solved.R1) return this.toast('Die Streifenpaare liegen geordnet auf dem Leuchttisch.');
        return this.showPuzzle('R1');
      case 'W3':
        if (!s.solved.R1) { this.sfx('select'); return this.toast(T.W3_zu); }
        if (!s.flags.logbook) {
          store.set(st => { st.inventory.push('W4'); st.flags.logbook = true; });
          this.sfx('pickup'); this.toast(T.W4_genommen); this.renderRoom(); return;
        }
        return this.toast(T.W3_leer);
      case 'W5':
        if (s.solved.R2) return this.toast(T.W5_offen_leer);
        if (!s.flags.logbook) { this.sfx('select'); return this.toast(T.W5_ohne_logbuch); }
        return this.showPuzzle('R2');
      case 'W6': return this.showInfo(T.objekte.W6, T.W6_info);
      case 'W7':
        store.set(st => { st.inventory.push('W7'); st.flags.keyTaken = true; });
        this.sfx('pickup'); this.toast(T.W7_genommen); this.renderRoom(); return;
      case 'W8':
        if (s.flags.doorW8) return this.goRoom('instrumentenkammer');
        this.sfx('select'); return this.toast(s.inventory.includes('W7') ? `${T.W8_zu} Wähle den Schlüssel im Tablett und tippe dann auf die Tür.` : T.W8_zu);
      // Instrumentenkammer
      case 'I1': return s.solved.R3 && !s.solved.R4 ? this.toast('Alle drei Schreiber laufen. Die Lochkarte liegt am Stanzer.') : s.solved.R3 ? this.toast('Alle drei Schreiber laufen gleichmäßig.') : this.showPuzzle('R3');
      case 'I2':
        if (s.flags.i3Taken) return this.toast(T.I2_leer);
        store.set(st => { st.flags.i3Taken = true; st.inventory.push('I3'); });
        this.sfx('pickup'); this.toast(T.I2_nimm); this.renderRoom(); return;
      case 'I4': return this.showInfo(T.I.I4, T.I4_info);
      case 'I5':
        if (!s.solved.R3) { this.sfx('select'); return this.toast(T.I5_vorher); }
        return s.solved.R4 ? this.toast('Die Karte ist gelesen. Die Tür zum Funkraum ist offen.') : this.showPuzzle('R4');
      case 'I6': return this.toast(s.solved.R4 ? 'Anzeige: 0. Die Karte war fehlerfrei.' : s.solved.R3 ? T.I6_an : T.I6_aus);
      case 'I7':
        if (s.solved.R4) return this.goRoom('funkraum');
        this.sfx('select'); return this.toast(T.I7_zu);
      case 'I8': return this.showInfo(T.I.I8, T.I8_info);
      // Funkraum
      case 'F1': return this.showInfo(T.F.F1, T.F1_info);
      case 'F2': return s.solved.R5 ? this.toast('Die Antenne steht auf π/3, der stärksten Peilung.') : this.showPuzzle('R5');
      case 'F3': return this.toast(T.F3_info);
      case 'F4':
        if (s.flags.i9Taken) return this.toast(T.F4_leer);
        store.set(st => { st.flags.i9Taken = true; st.inventory.push('I9'); });
        this.sfx('pickup'); this.toast(T.F4_nimm); this.renderRoom(); return;
      case 'F5':
        if (!s.solved.R5) { this.sfx('select'); return this.toast(T.F5_vorher); }
        return s.solved.R6 ? this.toast('Das Signal steht still und klar.') : this.showPuzzle('R6');
      case 'F6': return this.toast(s.solved.R6 ? T.F6_nachher : T.F6_vorher);
      case 'F7':
        if (s.flags.hatch) return this.goRoom('plattform');
        this.sfx('select'); return this.toast(T.F7_zu);
      // Messplattform
      case 'M1':
        if (s.solved.R7) return this.toast(T.M1_frei);
        if (!s.flags.v6) { store.set(st => { st.flags.v6 = true; }); return this.subtitles(T.V6, 'Dr. Brandt (Funk)', 'V6'); }
        return this.toast(T.M1_info);
      case 'M2': return s.solved.R7 ? this.toast('Das Protokoll ist eingeworfen. Die Sturmspitze kommt um 09:00 Uhr.') : this.showPuzzle('R7');
      case 'M3':
        if (!s.solved.R7) { this.sfx('select'); return this.toast(T.M3_zu); }
        if (!s.flags.m4Taken) { store.set(st => { st.flags.m4Taken = true; st.inventory.push('M4'); }); this.sfx('pickup'); this.toast(T.M3_nimm); return this.renderRoom(); }
        return this.toast(T.M3_leer);
      // Turm
      case 'T1': return this.showPuzzle('FIN');
      case 'T2':
        if (!s.solved.FIN) { this.sfx('select'); return this.toast('Das Formular verlangt den Zeitpunkt des stärksten Druckabfalls. Der steht noch nicht fest.'); }
        return s.flags.warnOk ? this.toast('Das Warnformular ist ausgefüllt.') : this.showPuzzle('WARN');
      case 'T3':
        if (s.flags.sent) return this.toast(T.sturmlicht);
        if (!s.flags.warnOk) { this.sfx('select'); return this.toast(T.T3_gesperrt); }
        return this.sendLight();
      case 'T4': return this.showInfo(T.T.T4, `${T.T4_info}\n\n${T.signaltabelle}`);
      case 'T5': return this.toast(s.flags.antwort ? T.T5_antwort : T.T5_info);
      case 'E1': return this.showProtokoll();
      case 'M5':
        if (s.flags.doorM5) return this.goRoom('turm');
        this.sfx('select'); return this.toast(s.inventory.includes('M4') ? `${T.M5_zu} Wähle den Turmschlüssel im Tablett und tippe dann auf die Tür.` : T.M5_zu);
    }
  },

  openDoor() {
    store.set(st => { st.flags.doorW8 = true; st.inventory = st.inventory.filter(i => i !== 'W7'); });
    this.sfx('door'); this.toast(T.W8_auf); this.renderRoom();
  },

  goRoom(id) {
    const f = $('#fade'); f.classList.add('on');
    setTimeout(() => {
      const first = id === 'funkraum' && !store.s.flags.funkraum;
      const firstP = id === 'plattform' && !store.s.flags.plattform;
      const firstT = id === 'turm' && !store.s.flags.turm;
      store.set(st => { st.room = id; if (id === 'instrumentenkammer') st.flags.kammer = true; if (id === 'funkraum') st.flags.funkraum = true; if (id === 'plattform') st.flags.plattform = true; if (id === 'turm') { st.flags.turm = true; if (!st.flags.sent) st.clock = '04:30'; } });
      this.renderRoom(); f.classList.remove('on');
      AUDIO.setWind?.(id === 'plattform' ? 0.75 : 0.3);
      if (firstT) setTimeout(() => this.subtitles(T.V7, 'Dr. Brandt (Funk, gestört)', 'V7', () => AUDIO.sfx('radio')), 900); // Funkabbruch
      if (firstP) setTimeout(() => { AUDIO.gust(); document.body.classList.add('gust'); setTimeout(() => document.body.classList.remove('gust'), 1200); }, 400); // Böe beim Betreten
      if (first) setTimeout(() => this.subtitles(T.V4, 'Dr. Brandt (Funk)', 'V4'), 900); // Bogenmaß-Hinweis beim ersten Betreten
    }, 900);
  },

  // ---------------------------------------------------------------- Rätsel
  showPuzzle(id) {
    const P = PUZZLES[id];
    this.openPuzzle = id;
    this.panel(P.title(), el => P.render(el, this), 'puzzle');
  },

  solve(id) {
    if (store.s.solved[id]) return;
    if (id === 'R1') {
      store.set(st => { st.solved.R1 = true; });
      this.sfx('right');
      setTimeout(() => { this.closePanel(); this.renderRoom(); this.sfx('door'); this.toast('Die Schublade ist offen. Darin liegt ein grünes Buch.'); }, 2200);
      return;
    }
    if (id === 'R2') {
      store.set(st => { st.solved.R2 = true; st.clock = '23:40'; });
      this.sfx('chime4');
      setTimeout(() => {
        this.closePanel();
        this.renderRoom();
        this.sfx('door');
        // Ereignis: Fensterladen schlägt, Licht flackert (Phase 2)
        setTimeout(() => { AUDIO.sfx('shutter'); AUDIO.gust(); document.body.classList.add('flicker'); setTimeout(() => document.body.classList.remove('flicker'), 900); }, 1400);
        setTimeout(() => {
          this.subtitles(T.V2, 'Dr. Brandt (Funk)', 'V2', () => this.toast(T.karte_neu, 6000));
          this.renderHUD(); $('#hud-notebook').classList.add('pulse');
        }, 2600);
      }, 3200);
    }
    if (id === 'R3') {
      store.set(st => { st.solved.R3 = true; });
      this.sfx('right'); AUDIO.sfx('ratchet');
      this.renderRoom();
      this.cardAvailable('K2');
    }
    if (id === 'R5') {
      store.set(st => { st.solved.R5 = true; st.answers.richtung = 'π/3'; });
      this.sfx('right'); AUDIO.gust();
      setTimeout(() => { this.closePanel(); this.renderRoom(); this.toast('Angabe 3 für die Sturmwarnung: Richtung π/3. Im Notizbuch eingetragen.', 6000); }, 3000);
    }
    if (id === 'R6') {
      store.set(st => { st.solved.R6 = true; st.clock = '02:30'; st.flags.hatch = true; });
      this.sfx('right');
      setTimeout(() => {
        this.closePanel(); this.renderRoom(); this.cardAvailable('K5');
        setTimeout(() => this.subtitles(T.V5, 'Dr. Brandt (Funk, klar)', 'V5'), 800);
      }, 2600);
    }
    if (id === 'R7') {
      store.set(st => { st.solved.R7 = true; st.clock = '03:45'; st.answers.sturmspitze = '09:00 Uhr, 129,9 km/h'; });
      this.sfx('right'); AUDIO.gust();
      setTimeout(() => { this.closePanel(); this.renderRoom(); this.sfx('door'); this.toast('Angabe 2 für die Sturmwarnung: Sturmspitze um 09:00 Uhr mit 129,9 km/h. Im Kasten liegt etwas.', 7000); }, 2800);
    }
    if (id === 'FIN') {
      store.set(st => { st.solved.FIN = true; });
      this.sfx('chime4');
      this.toast(T.FIN.alle, 7000);
    }
    if (id === 'WARN') {
      store.set(st => { st.solved.WARN = true; st.flags.warnOk = true; });
      this.sfx('right');
      setTimeout(() => { this.closePanel(); this.renderRoom(); this.toast(T.WARN.ok, 6000); }, 1800);
    }
    if (id === 'BONUS') {
      store.set(st => { st.solved.BONUS = true; });
      this.sfx('chime4');
    }
    if (id === 'R4') {
      store.set(st => { st.solved.R4 = true; st.clock = '01:15'; });
      this.sfx('right');
      setTimeout(() => {
        this.closePanel(); this.renderRoom(); this.sfx('door');
        setTimeout(() => this.subtitles(T.V3, 'Dr. Brandt (Funk)', 'V3'), 1200);
      }, 2600);
    }
  },

  /** Hebel umlegen: Sturmlicht, Antwort aus dem Tal, Epilog, Abschlussprotokoll */
  sendLight() {
    store.set(st => { st.flags.sent = true; });
    this.sfx('door'); AUDIO.sfx('shutter');
    this.renderRoom(); this.toast(T.sturmlicht, 6000);
    document.body.classList.add('redlight');
    setTimeout(() => { store.set(st => { st.flags.antwort = true; }); this.renderRoom(); this.toast(T.T5_antwort, 6000); this.sfx('right'); }, 5000);
    setTimeout(() => {
      document.body.classList.remove('redlight');
      const f = $('#fade'); f.classList.add('on');
      setTimeout(() => {
        store.set(st => { st.room = 'epilog'; st.clock = '12:00'; st.flags.epilog = true; });
        AUDIO.setWind(0.06);
        this.renderRoom(); f.classList.remove('on');
        setTimeout(() => this.subtitles(T.V8, 'Dr. Brandt (Funk)', 'V8', () => this.showProtokoll()), 1200);
      }, 1400);
    }, 10000);
  },

  showProtokoll() {
    const s = store.s;
    const min = Math.round(s.playSeconds / 60);
    const ids = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'FIN'];
    const titel = id => (T[id] && T[id].titel) || id;
    const p = F.prognose;
    const rows = [
      ['R2 Generalprobe', 'Tiefster Druck', 'P_min(6 | 1004,8) → 04:00 Uhr; Sattelpunkt bei t = 2'],
      ['R3 Getriebe', 'Zweite Ableitung', 'p″(t) = −t + 3'],
      ['R5 Peilantenne', 'Stärkste Peilung', 'Hochpunkt bei x = π/3 (Angabe 3)'],
      ['R6 Signalflanke', 'Wendestellen, Sattelpunkt', '0; 1,82; π; 4,46 · Sattelpunkt (π | 3)'],
      ['R7 Anemometer', 'Sturmspitze, stärkste Zunahme', 'P_max(4 | 129,9) → 09:00 Uhr (Angabe 2) · P_W(1,17 | 45,8) → 06:10 Uhr'],
      ...p.fragen.map(q => ['Finale', q.art, `(${q.t.toFixed(2).replace('.', ',')} | ${p.p(q.t).toFixed(1).replace('.', ',')}) → ${String(Math.floor(q.uhr / 60)).padStart(2, '0')}:${String(q.uhr % 60).padStart(2, '0')} Uhr${q.angabe ? ' (Angabe 1)' : ''}`]),
    ];
    this.panel(T.protokoll_titel, el => {
      el.innerHTML = `<div class="protokollbuch paper">
        <h3>Stationslogbuch · Eintrag des Praktikanten</h3>
        <p class="typewriter">Sturmwarnung gesendet um 04:30 Uhr · Spielzeit ${min} min</p>
        <h4>Merkkarten</h4>
        ${['K1', 'K2', 'K3', 'K4', 'K5'].map(k => { const c = CARDS[k]; return `<p class="card-line"><b>${c.title}:</b> ${c.parts.map(x => typeof x === 'number' ? `<u>${c.gaps[x]}</u>` : x).join('')}</p>`; }).join('')}
        <h4>Berechnete Punkte</h4>
        <table class="ptab"><tr><th>Rätsel</th><th>Gesucht</th><th>Ergebnis</th></tr>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>
        <h4>Für die Lehrkraft</h4>
        <table class="ptab"><tr><th>Rätsel</th><th>Fehlversuche</th><th>Hinweise (Stufe)</th></tr>${ids.map(id => `<tr><td>${titel(id)}</td><td>${s.attempts[id] || 0}</td><td>${(s.hints[id] && s.hints[id].level) || 0}</td></tr>`).join('')}</table>
        <div class="actions">
          <button class="brass" id="pr-print">Drucken / als PDF speichern</button>
          <button class="brass" id="pr-bonus">${s.solved.BONUS ? 'Zusatzaufgabe ✓' : 'Zusatzaufgabe: Morgenmessung'}</button>
        </div>
        ${s.solved.BONUS ? '<p class="badge">Abzeichen „Morgenmessung“</p>' : ''}
      </div>`;
      $('#pr-print', el).addEventListener('click', () => { try { window.print(); } catch { this.toast('Drucken ist hier nicht möglich. Öffne das Spiel direkt im Browser.'); } });
      $('#pr-bonus', el).addEventListener('click', () => this.showPuzzle('BONUS'));
    }, 'abschluss');
  },

  cardAvailable(id) {
    this.toast(T.karte_neu, 6000);
    this.renderHUD();
  },

  // ---------------------------------------------------------------- Panels
  panel(title, fill, kind = '') {
    const p = $('#panel');
    $('#toast').hidden = true; // Meldungen aus dem Raum nicht über die Rätselansicht legen
    p.className = 'panel ' + kind; p.hidden = false;
    p.innerHTML = `<button class="close brass" aria-label="Zurück">◀</button><h2>${title}</h2><div class="panel-body"></div>`;
    $('.close', p).addEventListener('click', () => this.closePanel());
    fill($('.panel-body', p));
    $('.close', p).focus();
  },
  closePanel() { $('#panel').hidden = true; $('#panel').innerHTML = ''; this.openPuzzle = null; this.refreshHintPanel = null; this.renderHUD(); },

  showInfo(title, text, actions = []) {
    this.panel(title, el => {
      el.innerHTML = `<div class="info paper">${text.split('\n').map(t => `<p>${t}</p>`).join('')}<div class="actions"></div></div>`;
      for (const a of actions) { const b = document.createElement('button'); b.className = 'brass'; b.textContent = a.label; b.onclick = () => { this.closePanel(); a.fn(); }; $('.actions', el).appendChild(b); }
    }, 'info');
  },

  /** Spielinterner Dialog. Mit withInput liefert er den eingegebenen Text, sonst true/false. */
  ask(text, okLabel, cancelLabel, withInput = false) {
    return new Promise(resolve => {
      const d = $('#dialog');
      d.innerHTML = `<div class="dialog-card paper"><p>${text}</p>${withInput ? '<input id="dlg-in" maxlength="24" autocomplete="off" autocapitalize="characters">' : ''}
        <div class="actions">${cancelLabel ? `<button class="brass" id="dlg-no">${cancelLabel}</button>` : ''}<button class="brass" id="dlg-ok">${okLabel}</button></div></div>`;
      d.hidden = false;
      const done = v => { d.hidden = true; d.innerHTML = ''; resolve(v); };
      $('#dlg-ok', d).addEventListener('click', () => done(withInput ? $('#dlg-in', d).value : true));
      $('#dlg-no', d)?.addEventListener('click', () => done(withInput ? null : false));
      (withInput ? $('#dlg-in', d) : $('#dlg-ok', d)).focus();
      if (withInput) $('#dlg-in', d).addEventListener('keydown', e => { if (e.key === 'Enter') done($('#dlg-in', d).value); });
    });
  },

  toast(text, ms = 4200) {
    const t = $('#toast'); t.textContent = text; t.hidden = false;
    clearTimeout(this._toast); this._toast = setTimeout(() => { t.hidden = true; }, ms);
  },

  subtitles(lines, speaker, voiceId, done) {
    const box = $('#subtitle'); let i = 0, finished = false;
    const marks = VOICE_TIMING[voiceId];           // Zeilenanfänge in Sekunden (aus den Wortzeiten der Aufnahme)
    const a = marks ? AUDIO.voice(voiceId) : (AUDIO.voice(null), null);
    let synced = false;                            // true, solange die Aufnahme die Zeilen weiterschaltet
    const end = () => { if (finished) return; finished = true; clearTimeout(this._sub); AUDIO.stopVoice(); box.hidden = true; box.onclick = null; done?.(); };
    const render = () => {
      box.hidden = false;
      box.innerHTML = `<span class="speaker">${speaker}</span><span class="line">${lines[i]}</span><span class="more">▸ tippen</span>`;
    };
    const timed = () => {                          // ohne Aufnahme bzw. nach ihrem Ende: Zeit nach Textlänge
      clearTimeout(this._sub);
      if (i >= lines.length) return end();
      render(); AUDIO.sfx(/Rauschen/.test(lines[i]) ? 'radio_lost' : 'radio');
      this._sub = setTimeout(() => { i++; timed(); }, Math.max(3500, lines[i].length * 60));
    };
    const toTimed = () => { if (!synced) return; synced = false; if (a) { a.ontimeupdate = a.onended = a.onerror = null; } i++; timed(); };
    if (a) {
      synced = true; render();
      a.ontimeupdate = () => {
        while (synced && i + 1 < marks.length && a.currentTime >= marks[i + 1] - 0.05) { i++; render(); }
      };
      a.onended = () => { if (synced) { synced = false; i = Math.max(i, marks.length - 1); clearTimeout(this._sub); this._sub = setTimeout(() => { i++; timed(); }, 900); } };
      a.onerror = () => { if (synced) { synced = false; timed(); } };
      a.play().catch(() => { if (synced) { synced = false; timed(); } });   // Autoplay gesperrt: Untertitel wie bisher
    } else timed();
    box.onclick = () => {
      if (finished) return;
      if (synced && a) {
        if (i + 1 < marks.length) { i++; a.currentTime = marks[i]; render(); }
        else { a.pause(); toTimed(); }
        return;
      }
      clearTimeout(this._sub); i++; timed();
    };
  },

  // ---------------------------------------------------------------- HUD
  renderHUD() {
    const s = store.s;
    if (!this.running) return;
    // Stationsuhr + drei Warnfelder
    const [h, m] = s.clock.split(':').map(Number);
    $('#hud-clock').innerHTML = `
      <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="#efe6d2" stroke="#B08D57" stroke-width="8"/>
      <line x1="60" y1="60" x2="${60 + 28 * Math.sin((h % 12 + m / 60) * Math.PI / 6)}" y2="${60 - 28 * Math.cos((h % 12 + m / 60) * Math.PI / 6)}" stroke="#1d130b" stroke-width="7" stroke-linecap="round"/>
      <line x1="60" y1="60" x2="${60 + 42 * Math.sin(m * Math.PI / 30)}" y2="${60 - 42 * Math.cos(m * Math.PI / 30)}" stroke="#1d130b" stroke-width="4" stroke-linecap="round"/></svg>
      <div><span class="time">${s.clock}</span><span class="lamps">${['druckabfall', 'sturmspitze', 'richtung'].map(k => `<i class="lamp ${s.answers[k] ? 'on' : ''}" title="${k}"></i>`).join('')}</span></div>`;
    $('#hud-clock').setAttribute('aria-label', `Stationsuhr ${s.clock}, Sturmwarnung ${Object.keys(s.answers).length} von 3 Angaben`);
    // Inventar-Tablett
    const tray = $('#hud-tray');
    tray.innerHTML = s.inventory.map(id => `<button class="item ${s.selected === id ? 'sel' : ''}" data-id="${id}" aria-pressed="${s.selected === id}" aria-label="${ITEMS[id].name}">${icon(ITEMS[id].icon)}<span>${ITEMS[id].name}</span></button>`).join('') || '<span class="empty">leer</span>';
    tray.querySelectorAll('.item').forEach(b => b.addEventListener('click', () => this.tapItem(b.dataset.id)));
    // Funk-Handapparat leuchtet, wenn ein Hinweis bereitsteht
    const pid = this.hintTarget();
    const st = pid ? hintStatus(s, pid) : null;
    $('#hud-radio').classList.toggle('ready', !!(st && st.next && st.ready));
    $('#hud-notebook').classList.toggle('pulse', CARD_ORDER.some(([id, when]) => when(s) && !s.cards[id]));
  },

  tapItem(id) {
    if (id === 'W4') { // Logbuch lesen = Zeitschloss-Ansicht mit Logbuch
      if (store.s.solved.R2) return this.showInfo('Stationslogbuch', `${T.R2.logbuch_notiz}\n\nDie Generalprobe ist ausgewertet: Tiefster Druck um 04:00 Uhr.`);
      return this.showPuzzle('R2');
    }
    store.set(s => { s.selected = s.selected === id ? null : id; });
    this.sfx('select');
    if (store.s.selected && !this.openPuzzle) this.toast(`${ITEMS[id].name} ausgewählt – tippe auf das Ziel.`);
  },

  hintTarget() {
    if (this.openPuzzle && T[this.openPuzzle] && T[this.openPuzzle].hints) return this.openPuzzle;
    if (this.openPuzzle === 'WARN') return null;
    if (store.s.room === 'wachstube' && !store.s.solved.R1) return 'R1';
    if (store.s.room === 'wachstube' && !store.s.solved.R2) return 'R2';
    if (store.s.room === 'instrumentenkammer' && !store.s.solved.R3) return 'R3';
    if (store.s.room === 'instrumentenkammer' && !store.s.solved.R4) return 'R4';
    if (store.s.room === 'funkraum' && !store.s.solved.R5) return 'R5';
    if (store.s.room === 'funkraum' && !store.s.solved.R6) return 'R6';
    if (store.s.room === 'plattform' && !store.s.solved.R7) return 'R7';
    if (store.s.room === 'turm' && !store.s.solved.FIN) return 'FIN';
    return null;
  },

  openRadio() {
    const pid = this.hintTarget();
    if (!pid) return this.toast(T.hinweis_keiner);
    const box = $('#radio');
    const render = () => {
      const s = store.s, st = hintStatus(s, pid), H = T[pid].hints;
      const taken = H.slice(0, st.level).map((h, i) => `<li><b>Stufe ${i + 1} · ${h.quelle}:</b> ${h.text}</li>`).join('');
      let action = '';
      if (st.next) action = st.ready
        ? `<button class="brass" id="take-hint">Hinweis ${st.next} anfordern</button>`
        : `<p class="wait">${T.hinweis_warten(fmt(st.wait))}</p>`;
      box.innerHTML = `<div class="radio-card paper"><h3>Funkgerät · ${T[pid].titel}</h3><ol>${taken || '<li class="none">Noch kein Hinweis angefordert.</li>'}</ol>${action}<button class="linklike" id="radio-close">Schließen</button></div>`;
      $('#take-hint', box)?.addEventListener('click', () => {
        store.set(s => takeHint(s, pid)); AUDIO.sfx('radio');
        if (store.s.hints[pid].level === 1 && /^R[1-7]$/.test(pid)) { const v = AUDIO.voice(`V${8 + Number(pid.slice(1))}`); v?.play().catch(() => {}); }
        render();
      });
      $('#radio-close', box).addEventListener('click', () => { box.hidden = true; this.refreshHintPanel = null; });
    };
    box.hidden = false; render();
    this.refreshHintPanel = () => { if (!box.hidden) { const w = $('.wait', box); if (w) render(); } };
  },

  // ---------------------------------------------------------------- Notizbuch
  openNotebook(tab = 'karten', focus) {
    $('#hud-notebook').classList.remove('pulse');
    this.panel('Notizbuch', el => this.renderNotebook(el, tab, focus), 'notebook');
  },

  renderNotebook(el, tab, focus) {
    const s = store.s;
    el.innerHTML = `<div class="nb"><nav class="nb-tabs">${[['karten', 'Merkkarten'], ['warnung', 'Sturmwarnung'], ['plan', 'Grundriss'], ['einst', 'Einstellungen']]
      .map(([k, l]) => `<button class="tab ${k === tab ? 'on' : ''}" data-t="${k}">${l}</button>`).join('')}</nav><div class="nb-page paper"></div></div>`;
    el.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => this.renderNotebook(el, b.dataset.t)));
    const page = $('.nb-page', el);
    if (tab === 'karten') this.renderCards(page, focus);
    if (tab === 'warnung') page.innerHTML = `<h3>Sturmwarnung</h3><p class="typewriter">Wird im Sturmlicht-Turm ausgefüllt.</p>
      <table class="warnform"><tr><th>STÄRKSTER DRUCKABFALL</th><td>${s.answers.druckabfall || '–'}</td></tr><tr><th>STURMSPITZE</th><td>${s.answers.sturmspitze || '–'}</td></tr><tr><th>RICHTUNG</th><td>${s.answers.richtung || '–'}</td></tr></table>`;
    if (tab === 'plan') {
      const rooms = [['wachstube', 'Wachstube', true], ['instrumentenkammer', 'Instrumentenkammer', !!s.flags.kammer], ['funkraum', 'Funkraum', !!s.flags.funkraum], ['plattform', 'Messplattform', !!s.flags.plattform], ['turm', 'Sturmlicht-Turm', !!s.flags.turm]];
      page.innerHTML = `<h3>Grundriss der Station</h3><div class="plan">${rooms.map(([id, n, ok]) => `<button class="room ${ok ? 'lit' : ''} ${s.room === id ? 'here' : ''}" ${ok ? '' : 'disabled'} data-r="${id}">${n}</button>`).join('<span class="conn"></span>')}</div><p class="tiny">Erreichte Räume sind beleuchtet. Antippen führt hin.</p>`;
      page.querySelectorAll('.room.lit').forEach(b => b.addEventListener('click', () => { this.closePanel(); if (b.dataset.r !== s.room) this.goRoom(b.dataset.r); }));
    }
    if (tab === 'einst') {
      page.innerHTML = `<h3>Einstellungen</h3>
        ${['music', 'sfx', 'voice'].map(k => `<label class="vol">${{ music: 'Musik und Sturm', sfx: 'Geräusche', voice: 'Funk und Sprache' }[k]} <input type="range" min="0" max="1" step="0.1" value="${s.settings[k]}" data-k="${k}"></label>`).join('')}
        <h3>Spielstand-Code</h3><p>Mit diesem Code kannst du auf einem anderen Gerät weiterspielen:</p><p class="code">${SAVE.encode(s)}</p>
        <button class="brass" id="restart">Neu beginnen</button>`;
      page.querySelectorAll('input[type=range]').forEach(r => r.addEventListener('input', () => { store.set(st => { st.settings[r.dataset.k] = +r.value; }); AUDIO.setVolumes(store.s.settings); }));
      $('#restart', page).addEventListener('click', async () => {
        if (!(await this.ask(T.neustart_frage, 'Neu beginnen', 'Abbrechen'))) return;
        SAVE.clear(); this.running = false; this.closePanel(); $('#subtitle').hidden = true; this.startScreen();
      });
    }
  },

  renderCards(page, focus) {
    const s = store.s;
    const available = CARD_ORDER.filter(([, when]) => when(s)).map(([id]) => id);
    if (!available.length) { page.innerHTML = '<h3>Merkkarten</h3><p class="hand">Noch keine Erkenntnisse notiert.</p>'; return; }
    // offene Karte zuerst, sonst die gewünschte, sonst die letzte
    const id = focus && available.includes(focus) ? focus : (available.find(k => !s.cards[k]) || available[available.length - 1]);
    const card = CARDS[id], nr = id.slice(1);
    const tabs = `<div class="cardtabs">${available.map(k => `<button class="ctab ${k === id ? 'on' : ''}" data-k="${k}">Merkkarte ${k.slice(1)} ${s.cards[k] ? '✓' : '✎'}</button>`).join('')}</div>`;
    const bindTabs = () => page.querySelectorAll('.ctab').forEach(b => b.addEventListener('click', () => this.renderCards(page, b.dataset.k)));
    if (s.cards[id]) {
      page.innerHTML = `${tabs}<h3>Merkkarte ${nr} · ${card.title}</h3><p class="cardtext done">${card.parts.map(p => typeof p === 'number' ? `<b class="filled">${card.gaps[p]}</b>` : p).join('')}</p>${card.nachtrag ? `<p class="hand nachtrag">${card.nachtrag}</p>` : ''}<p class="tiny">✓ eingeheftet</p>`;
      bindTabs(); return;
    }
    const draft = s.cardDraft[id] || Array(card.gaps.length).fill(null);
    let picked = null;
    const draw = () => {
      const used = draft.filter(Boolean);
      const pool = card.words.filter(w => used.filter(u => u === w).length < card.words.filter(x => x === w).length);
      page.innerHTML = `${tabs}<h3>Merkkarte ${nr} · ${card.title}</h3>
        <p class="cardtext">${card.parts.map(p => typeof p === 'number' ? `<button class="gap ${draft[p] ? 'filled' : ''}" data-g="${p}" aria-label="Lücke ${p + 1}">${draft[p] || '……'}</button>` : p).join('')}</p>
        <div class="pool">${pool.map(w => `<button class="word ${picked === w ? 'sel' : ''}" data-w="${w}">${w}</button>`).join('')}</div>
        <p class="tiny">Wort antippen, dann die Lücke antippen. Ein belegtes Feld antippen leert es.</p>
        <button class="brass" id="card-check" ${draft.every(Boolean) ? '' : 'disabled'}>Einheften</button><p class="feedback" role="status"></p>`;
      bindTabs();
      page.querySelectorAll('.word').forEach(b => b.addEventListener('click', () => { picked = picked === b.dataset.w ? null : b.dataset.w; draw(); }));
      page.querySelectorAll('.gap').forEach(b => b.addEventListener('click', () => {
        const g = +b.dataset.g;
        if (draft[g]) draft[g] = null; else if (picked) { draft[g] = picked; picked = null; }
        store.set(st => { st.cardDraft[id] = [...draft]; }); draw();
      }));
      $('#card-check', page).addEventListener('click', () => {
        const wrong = checkCard(card, draft);
        if (!wrong.length) { store.set(st => { st.cards[id] = true; delete st.cardDraft[id]; }); this.sfx('card'); this.toast(T.karte_richtig); this.renderCards(page, id); return; }
        wrong.forEach(i => { draft[i] = null; });
        store.set(st => { st.cardDraft[id] = [...draft]; st.attempts[id] = (st.attempts[id] || 0) + 1; });
        this.sfx('wrong'); draw(); $('.feedback', page).textContent = T.karte_falsch(wrong.length);
      });
    };
    draw();
  },

};

function fmt(sec) { const m = Math.floor(sec / 60), s = Math.round(sec % 60); return m ? `${m} min ${String(s).padStart(2, '0')} s` : `${s} s`; }

function icon(kind) {
  if (kind === 'logbook') return `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="12" y="8" width="40" height="50" rx="3" fill="#2f5a3a" stroke="#173322" stroke-width="3"/><rect x="18" y="14" width="28" height="10" fill="#efe6d2"/><path d="M12 14h-4M12 26h-4M12 38h-4M12 50h-4" stroke="#B08D57" stroke-width="3"/></svg>`;
  if (kind === 'key') return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="20" cy="22" r="11" fill="none" stroke="#B08D57" stroke-width="6"/><path d="M28 30 L50 52 M42 44 l6 -6 M48 50 l5 -5" stroke="#B08D57" stroke-width="6" stroke-linecap="round"/></svg>`;
  if (kind === 'keyRed') return icon('key').replace('</svg>', '<rect x="40" y="6" width="18" height="16" rx="3" fill="#C8382E"/></svg>');
  if (kind === 'gearBlue') return icon('gear').replace('#efe6d2', '#9cc6ff');
  if (kind === 'gear') return `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="14" width="44" height="36" rx="5" fill="#B08D57" stroke="#5f4727" stroke-width="3"/><circle cx="32" cy="32" r="11" fill="#efe6d2" stroke="#5f4727" stroke-width="3"/><circle cx="32" cy="32" r="4" fill="#5f4727"/>${[0, 60, 120, 180, 240, 300].map(a => `<rect x="30" y="18" width="4" height="6" fill="#5f4727" transform="rotate(${a} 32 32)"/>`).join('')}</svg>`;
  return '';
}
