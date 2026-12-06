'use strict';
/* Wavr — générateur de vidéos visualizer.
   Tout le rendu se fait ici (canvas 2D). L'export MP4 utilise WebCodecs + mp4-muxer.
   Dans l'app Tauri, la vidéo est écrite sur le disque par le code Rust. */

const $ = s => document.querySelector(s);
const TAURI = window.__TAURI__ && window.__TAURI__.core ? window.__TAURI__.core : null;
const FONT = '-apple-system,BlinkMacSystemFont,"SF Pro Display","Inter","Segoe UI",Roboto,sans-serif';

/* ====================== RÉGLAGES ====================== */
const DEFAULTS = {
  mode: 'simple', aspect: '9:16',
  bgStyle: 'rings', bgBase: '#0b0a14', bg1: '#5b3fd6', bg2: '#2fbf5f', bg3: '#ffc457',
  ringCenter: 'c', ringCount: 5, ringWobble: 0.5, ringSquash: 0.35, ringBlur: 0.5,
  bgSpeed: 0.5, bgReact: true, bgReactAmt: 0.6, grain: 0.3, vignette: 0.35,
  wfStyle: 'mirror', wfColor: '#ffffff', wfGradient: false, wfColor2: '#ff3d7f',
  wfWidth: 0.8, wfHeight: 0.22, wfY: 0.5, wfThickness: 8, wfBars: 48, wfGlow: 0.3, wfSmooth: 0.55, wfPulse: true, wfRotate: 0, wfShapeFill: false,
  partOn: false, partMode: 'radial', partColor: '#ffffff', partCount: 90, partSize: 4, partSpeed: 0.5, partReact: true,
  textOn: true, title: '', artist: '', textColor: '#ffffff', textPos: 'bl',
  fps: 30, res: 1080, clipStart: 0, clipLen: 0, activePreset: '',
};
let S = Object.assign({}, DEFAULTS);
try { Object.assign(S, JSON.parse(localStorage.getItem('wavr3') || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem('wavr3', JSON.stringify(S)); } catch (e) {} };

const PRESETS = {
  Wrapped: { bgStyle: 'rings', bgBase: '#0b0a14', bg1: '#5b3fd6', bg2: '#2fbf5f', bg3: '#ffc457', ringCenter: 'c', ringWobble: 0.5, ringSquash: 0.35, ringCount: 5, wfStyle: 'mirror', wfColor: '#ffffff', wfGradient: false, wfGlow: 0.3, partOn: false, grain: 0.3 },
  Ondes: { bgStyle: 'rings', bgBase: '#07050c', bg1: '#7a2cff', bg2: '#1ed760', bg3: '#1ed760', ringCenter: 'c', ringWobble: 0, ringSquash: 0, ringCount: 5, wfStyle: 'circle', wfColor: '#ffffff', wfGradient: false, wfGlow: 0.4, wfWidth: 0.6, partOn: false, grain: 0.4 },
  Aurora: { bgStyle: 'mesh', bgBase: '#121212', bg1: '#1ed760', bg2: '#2d46b9', bg3: '#f037a5', wfStyle: 'mirror', wfColor: '#ffffff', wfGradient: false, wfGlow: 0.3, partOn: false, grain: 0.35 },
  Minimal: { bgStyle: 'solid', bgBase: '#0c0c0c', wfStyle: 'line', wfColor: '#ffffff', wfGradient: false, wfGlow: 0, wfThickness: 5, partOn: false, grain: 0.2, vignette: 0.2 },
  Néon: { bgStyle: 'mesh', bgBase: '#05010d', bg1: '#ff00c8', bg2: '#00e5ff', bg3: '#7a00ff', wfStyle: 'circle', wfColor: '#00e5ff', wfGradient: true, wfColor2: '#ff00c8', wfGlow: 0.8, wfWidth: 0.7, partOn: true, partColor: '#9ff6ff', grain: 0.25 },
  Sunset: { bgStyle: 'mesh', bgBase: '#2a0a12', bg1: '#ff7a18', bg2: '#ff3d77', bg3: '#ffd200', wfStyle: 'wave', wfColor: '#ffffff', wfGradient: false, wfGlow: 0.2, partOn: false, grain: 0.4 },
  Océan: { bgStyle: 'mesh', bgBase: '#001018', bg1: '#00c6ff', bg2: '#0047ff', bg3: '#00ffa3', wfStyle: 'bars', wfColor: '#ffffff', wfGradient: true, wfColor2: '#9be7ff', wfGlow: 0.4, partOn: true, partColor: '#ffffff', grain: 0.3 },
  Rouge: { bgStyle: 'mesh', bgBase: '#000000', bg1: '#ff1a1a', bg2: '#3a0000', bg3: '#ffffff', wfStyle: 'mirror', wfColor: '#ffffff', wfGradient: false, wfGlow: 0.5, partOn: true, partColor: '#ff3b3b', grain: 0.45 },
};

/* Description du panneau : type, clé, libellé, options. adv = visible seulement en mode Avancé */
const SCHEMA = [
  ['Préréglages', [{ t: 'presets' }]],
  ['Mes presets', [{ t: 'mypresets' }, { t: 'mpactions' }]],
  ['Format', [{ t: 'chips', k: 'aspect', opts: [['9:16', '9:16 Story'], ['1:1', '1:1 Carré'], ['16:9', '16:9 YouTube']] }]],
  ['Fond', [
    { t: 'chips', k: 'bgStyle', opts: [['rings', 'Ondes'], ['mesh', 'Gradient flou'], ['solid', 'Couleur unie']] },
    { t: 'colors', l: 'Couleurs', ks: ['bg1', 'bg2', 'bg3'], show: () => S.bgStyle !== 'solid' },
    { t: 'color', k: 'bgBase', l: 'Couleur de base' },
    { t: 'range', k: 'bgSpeed', l: 'Vitesse', min: 0, max: 2, step: 0.05, show: () => S.bgStyle !== 'solid' },
    { t: 'chips', k: 'ringCenter', show: () => S.bgStyle === 'rings', opts: [['c', 'Depuis le centre'], ['b', 'Depuis le bas'], ['t', 'Depuis le haut']] },
    { t: 'range', k: 'ringCount', l: 'Nombre d\'ondes', min: 2, max: 12, step: 1, show: () => S.bgStyle === 'rings' },
    { t: 'range', k: 'ringWobble', l: 'Déformation', min: 0, max: 1, step: 0.05, show: () => S.bgStyle === 'rings' },
    { t: 'range', k: 'ringSquash', l: 'Écrasement', min: 0, max: 0.9, step: 0.05, adv: 1, show: () => S.bgStyle === 'rings' },
    { t: 'range', k: 'ringBlur', l: 'Flou', min: 0, max: 1, step: 0.05, adv: 1, show: () => S.bgStyle === 'rings' },
    { t: 'toggle', k: 'bgReact', l: 'Bouge avec le son' },
    { t: 'range', k: 'bgReactAmt', l: 'Intensité réaction', min: 0, max: 1, step: 0.05, adv: 1, show: () => S.bgReact },
    { t: 'range', k: 'grain', l: 'Grain', min: 0, max: 1, step: 0.05, adv: 1 },
    { t: 'range', k: 'vignette', l: 'Vignette', min: 0, max: 1, step: 0.05, adv: 1 },
  ]],
  ['Waveform', [
    { t: 'chips', k: 'wfStyle', opts: [['mirror', 'Miroir'], ['bars', 'Barres'], ['line', 'Ligne'], ['wave', 'Vague'], ['mountain', 'Montagne'], ['led', 'LED'], ['circle', 'Cercle'], ['ring', 'Onde ronde'], ['blob', 'Blob'], ['diamond', 'Diamant'], ['hexagon', 'Hexagone'], ['triangle', 'Triangle'], ['star', 'Étoile'], ['none', 'Aucune']] },
    { t: 'color', k: 'wfColor', l: 'Couleur' },
    { t: 'toggle', k: 'wfGradient', l: 'Dégradé', adv: 1 },
    { t: 'color', k: 'wfColor2', l: 'Couleur 2', adv: 1, show: () => S.wfGradient },
    { t: 'range', k: 'wfWidth', l: 'Largeur / taille', min: 0.2, max: 1, step: 0.01, pct: 1 },
    { t: 'range', k: 'wfHeight', l: 'Hauteur', min: 0.05, max: 0.6, step: 0.01, pct: 1 },
    { t: 'range', k: 'wfY', l: 'Position verticale', min: 0.1, max: 0.9, step: 0.01, pct: 1, adv: 1 },
    { t: 'range', k: 'wfThickness', l: 'Épaisseur', min: 1, max: 24, step: 1, adv: 1 },
    { t: 'range', k: 'wfBars', l: 'Nombre de barres', min: 12, max: 128, step: 2, adv: 1 },
    { t: 'range', k: 'wfGlow', l: 'Lueur', min: 0, max: 1, step: 0.05, adv: 1 },
    { t: 'range', k: 'wfSmooth', l: 'Fluidité', min: 0, max: 1, step: 0.05, adv: 1 },
    { t: 'toggle', k: 'wfPulse', l: 'Pulse sur les basses', adv: 1 },
    { t: 'range', k: 'wfRotate', l: 'Rotation', min: -1, max: 1, step: 0.05, show: () => RADIAL.includes(S.wfStyle) },
    { t: 'toggle', k: 'wfShapeFill', l: 'Forme remplie', adv: 1, show: () => SHAPES[S.wfStyle] },
  ]],
  ['Particules', [
    { t: 'toggle', k: 'partOn', l: 'Particules' },
    { t: 'chips', k: 'partMode', show: () => S.partOn, opts: [['radial', 'Depuis le centre'], ['rise', 'Montent']] },
    { t: 'color', k: 'partColor', l: 'Couleur', show: () => S.partOn },
    { t: 'range', k: 'partCount', l: 'Nombre', min: 10, max: 300, step: 5, adv: 1, show: () => S.partOn },
    { t: 'range', k: 'partSize', l: 'Taille', min: 1, max: 14, step: 0.5, adv: 1, show: () => S.partOn },
    { t: 'range', k: 'partSpeed', l: 'Vitesse', min: 0, max: 2, step: 0.05, adv: 1, show: () => S.partOn },
    { t: 'toggle', k: 'partReact', l: 'Réagissent au son', adv: 1, show: () => S.partOn },
  ]],
  ['Texte', [
    { t: 'toggle', k: 'textOn', l: 'Afficher titre' },
    { t: 'text', k: 'title', l: 'Titre', show: () => S.textOn },
    { t: 'text', k: 'artist', l: 'Artiste', show: () => S.textOn },
    { t: 'color', k: 'textColor', l: 'Couleur', adv: 1, show: () => S.textOn },
    { t: 'chips', k: 'textPos', adv: 1, show: () => S.textOn, opts: [['bl', 'Bas gauche'], ['bc', 'Bas centré'], ['tl', 'Haut gauche']] },
  ]],
  ['Export', [
    { t: 'chips', k: 'fps', opts: [[30, '30 fps'], [60, '60 fps']] },
    { t: 'chips', k: 'res', opts: [[720, '720p'], [1080, '1080p']] },
  ]],
];

/* ====================== PANNEAU ====================== */
const rowsWithCond = [];
function setRangeFill(inp) {
  const p = (inp.value - inp.min) / (inp.max - inp.min) * 100;
  inp.style.setProperty('--p', p + '%');
}
function fmtVal(it, v) { return it.pct ? Math.round(v * 100) + ' %' : (Number.isInteger(it.step) ? v : (+v).toFixed(2)); }

function buildPanel() {
  const root = $('#settings'); root.innerHTML = ''; rowsWithCond.length = 0;
  for (const [title, items] of SCHEMA) {
    const t = document.createElement('div'); t.className = 'g-title'; t.textContent = title;
    const g = document.createElement('div'); g.className = 'group';
    for (const it of items) {
      const r = document.createElement('div'); r.className = 'row';
      if (it.t === 'presets' || it.t === 'chips' || it.t === 'mypresets') { r.style.padding = '0'; }
      const changed = (k, v) => { S[k] = v; if (S.activePreset) { S.activePreset = ''; document.querySelectorAll('.chip.mine.on').forEach(x => x.classList.remove('on')); } save(); onSettingChange(k); };
      if (it.t === 'presets') {
        const c = document.createElement('div'); c.className = 'chips';
        for (const name in PRESETS) {
          const b = document.createElement('button'); b.className = 'chip';
          const p = PRESETS[name];
          b.innerHTML = `<span class="dot" style="background:linear-gradient(135deg,${p.bg1 || p.bgBase},${p.bg3 || p.wfColor})"></span>${name}`;
          b.onclick = () => { Object.assign(S, p); save(); buildPanel(); onSettingChange('preset'); };
          c.appendChild(b);
        }
        r.appendChild(c);
      } else if (it.t === 'mypresets') {
        const c = document.createElement('div'); c.className = 'chips';
        const names = Object.keys(MY);
        if (!names.length) { c.innerHTML = '<span class="empty">Aucun preset. Règle ton visuel puis appuie sur « Sauver ».</span>'; }
        for (const name of names) {
          const p = MY[name], b = document.createElement('button');
          b.className = 'chip mine' + (S.activePreset === name ? ' on' : '') + (editPresets ? ' editing' : '');
          b.innerHTML = `<span class="dot" style="background:linear-gradient(135deg,${p.bg1 || p.bgBase},${p.bg3 || p.wfColor})"></span>`;
          b.appendChild(document.createTextNode(name));
          if (editPresets) { const x = document.createElement('span'); x.className = 'del'; x.textContent = '✕'; b.appendChild(x); }
          b.onclick = () => {
            if (editPresets) { askDialog(`Supprimer « ${name} » ?`, null, 'Supprimer', () => { delete MY[name]; saveMy(); buildPanel(); }); return; }
            loadPreset(p); S.activePreset = name; save(); buildPanel();
          };
          c.appendChild(b);
        }
        r.appendChild(c);
      } else if (it.t === 'mpactions') {
        r.classList.add('actions');
        r.innerHTML = `<button data-a="save">Sauver</button><button data-a="edit">${editPresets ? 'Terminé' : 'Supprimer'}</button><button data-a="exp">Exporter</button><button data-a="imp">Importer</button>`;
        r.querySelector('[data-a=save]').onclick = () => askDialog('Nom du preset', S.activePreset || '', 'Enregistrer', name => {
          name = (name || '').trim().slice(0, 40); if (!name) return;
          MY[name] = presetFromState(); S.activePreset = name; saveMy(); save(); buildPanel();
        });
        r.querySelector('[data-a=edit]').onclick = () => { editPresets = !editPresets; buildPanel(); };
        r.querySelector('[data-a=exp]').onclick = exportPresets;
        r.querySelector('[data-a=imp]').onclick = () => $('#presetFile').click();
      } else if (it.t === 'chips') {
        const c = document.createElement('div'); c.className = 'chips';
        for (const [v, lab] of it.opts) {
          const b = document.createElement('button'); b.className = 'chip' + (S[it.k] === v ? ' on' : ''); b.textContent = lab;
          b.onclick = () => { c.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); changed(it.k, v); };
          c.appendChild(b);
        }
        r.appendChild(c);
      } else if (it.t === 'range') {
        r.classList.add('col');
        r.innerHTML = `<div class="lab"><span>${it.l}</span><span class="val"></span></div>`;
        const inp = document.createElement('input'); inp.type = 'range'; inp.className = 'rng';
        inp.min = it.min; inp.max = it.max; inp.step = it.step; inp.value = S[it.k];
        const val = r.querySelector('.val'); val.textContent = fmtVal(it, S[it.k]); setRangeFill(inp);
        inp.oninput = () => { setRangeFill(inp); val.textContent = fmtVal(it, +inp.value); changed(it.k, +inp.value); };
        r.appendChild(inp);
      } else if (it.t === 'toggle') {
        r.innerHTML = `<span>${it.l}</span><label class="sw"><input type="checkbox"><span></span></label>`;
        const inp = r.querySelector('input'); inp.checked = !!S[it.k];
        inp.onchange = () => changed(it.k, inp.checked);
      } else if (it.t === 'color') {
        r.innerHTML = `<span>${it.l}</span><input type="color">`;
        const inp = r.querySelector('input'); inp.value = S[it.k];
        inp.oninput = () => changed(it.k, inp.value);
      } else if (it.t === 'colors') {
        r.innerHTML = `<span>${it.l}</span><div class="swatches"></div>`;
        for (const k of it.ks) {
          const inp = document.createElement('input'); inp.type = 'color'; inp.value = S[k];
          inp.oninput = () => changed(k, inp.value);
          r.querySelector('.swatches').appendChild(inp);
        }
      } else if (it.t === 'text' || it.t === 'num') {
        r.innerHTML = `<span>${it.l}</span><input type="${it.t === 'num' ? 'number' : 'text'}" placeholder="—">`;
        const inp = r.querySelector('input'); inp.value = S[it.k];
        if (it.t === 'num') { inp.min = 0; inp.step = 0.5; }
        inp.oninput = () => changed(it.k, it.t === 'num' ? Math.max(0, +inp.value || 0) : inp.value);
      }
      r._it = it; rowsWithCond.push(r);
      g.appendChild(r);
    }
    root.appendChild(t); root.appendChild(g);
  }
  document.querySelectorAll('#modeSeg button').forEach(b => b.classList.toggle('on', b.dataset.mode === S.mode));
  updateVisibility();
}
/* ====================== MES PRESETS ====================== */
const NOT_IN_PRESET = ['mode', 'title', 'artist', 'clipStart', 'clipLen', 'activePreset'];
let MY = {}, editPresets = false;
try { MY = JSON.parse(localStorage.getItem('wavr-presets') || '{}') || {}; } catch (e) {}
function saveMy() { try { localStorage.setItem('wavr-presets', JSON.stringify(MY)); } catch (e) {} }
function presetFromState() { const o = {}; for (const k in DEFAULTS) if (!NOT_IN_PRESET.includes(k)) o[k] = S[k]; return o; }
function loadPreset(p) { for (const k in p) if (k in DEFAULTS && !NOT_IN_PRESET.includes(k)) S[k] = p[k]; onSettingChange('preset'); }

async function exportPresets() {
  if (!Object.keys(MY).length) { askDialog('Aucun preset à exporter', null, 'OK', () => {}); return; }
  const txt = JSON.stringify({ wavr: 1, presets: MY }, null, 2), name = 'presets-wavr.json';
  if (TAURI) {
    try {
      const path = await TAURI.invoke('pick_save_path', { suggested: name, kind: 'json' }); if (!path) return;
      await TAURI.invoke('begin_file', { path });
      await TAURI.invoke('write_chunk', { path, pos: 0, data: u8ToB64(new TextEncoder().encode(txt)) });
      await TAURI.invoke('finish_file', { path });
      askDialog('Presets exportés ✓', null, 'OK', () => {}, path);
    } catch (e) { askDialog('Erreur', null, 'OK', () => {}, String(e)); }
  } else {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
  }
}
async function importPresets(file) {
  try {
    const data = JSON.parse(await file.text()), list = data.presets || data;
    let n = 0;
    for (const name in list) if (list[name] && typeof list[name] === 'object') { MY[name] = list[name]; n++; }
    saveMy(); buildPanel();
    askDialog(`${n} preset${n > 1 ? 's' : ''} importé${n > 1 ? 's' : ''} ✓`, null, 'OK', () => {});
  } catch (e) { askDialog('Fichier invalide', null, 'OK', () => {}, 'Choisis un fichier .json exporté depuis WAVR'); }
}

/* Petite fenêtre de dialogue (remplace prompt/confirm, qui ne marchent pas partout) */
function askDialog(title, value, okLabel, onOk, sub) {
  const d = $('#dlg'), inp = $('#dlgInput');
  $('#dlgTitle').textContent = title; $('#dlgSub').textContent = sub || ''; $('#dlgSub').style.display = sub ? '' : 'none';
  inp.style.display = value === null ? 'none' : ''; inp.value = value || '';
  $('#dlgOk').textContent = okLabel; $('#dlgCancel').style.display = okLabel === 'OK' ? 'none' : '';
  d.classList.remove('hidden'); if (value !== null) setTimeout(() => inp.focus(), 50);
  const close = () => d.classList.add('hidden');
  $('#dlgOk').onclick = () => { close(); onOk(inp.value); };
  $('#dlgCancel').onclick = close;
  inp.onkeydown = e => { if (e.key === 'Enter') $('#dlgOk').click(); if (e.key === 'Escape') close(); };
  if (value !== null && MY[value] !== undefined) {}
}

function updateVisibility() {
  for (const r of rowsWithCond) {
    const it = r._it;
    const hide = (it.adv && S.mode !== 'adv') || (it.show && !it.show());
    r.classList.toggle('hide', !!hide);
  }
}
function onSettingChange(k) {
  updateVisibility();
  if (k === 'aspect' || k === 'preset') applyAspect();
  if (k === 'partColor' || k === 'preset') spriteCache.key = '';
}
document.querySelectorAll('#modeSeg button').forEach(b => b.onclick = () => { S.mode = b.dataset.mode; save(); buildPanel(); });

/* ====================== AUDIO ====================== */
const AU = { ctx: null, buf: null, mono: null, sr: 44100, dur: 0, src: null, gain: null, playing: false, startAt: 0, offset: 0 };
function ensureCtx() { if (!AU.ctx) { AU.ctx = new (window.AudioContext || window.webkitAudioContext)(); AU.gain = AU.ctx.createGain(); AU.gain.connect(AU.ctx.destination); } }
function curTime() { if (!AU.buf) return 0; return AU.playing ? Math.min(AU.ctx.currentTime - AU.startAt, AU.dur) : AU.offset; }

function mixMono(buf) {
  const n = buf.length, m = new Float32Array(n), ch = buf.numberOfChannels;
  for (let c = 0; c < ch; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) m[i] += d[i] / ch; }
  return m;
}
async function loadFile(file) {
  ensureCtx(); stop();
  $('#pTitle').textContent = 'Chargement…';
  try {
    const ab = await file.arrayBuffer();
    const buf = await AU.ctx.decodeAudioData(ab);
    AU.buf = buf; AU.mono = mixMono(buf); AU.sr = buf.sampleRate; AU.dur = buf.duration; AU.offset = 0;
    anPrev.reset();
    const base = file.name.replace(/\.[^.]+$/, '');
    let artist = '', title = base;
    const m = base.split(/\s+-\s+/); if (m.length >= 2) { artist = m[0]; title = m.slice(1).join(' - '); }
    S.title = title; S.artist = artist; computePeaks(); S.clipStart = bestStart(S.clipLen); save(); buildPanel();
    updateMeta(); buildClipChips(); $('#clip').classList.remove('hidden');
  } catch (e) {
    $('#pTitle').textContent = 'Fichier non lisible'; $('#pArtist').textContent = 'Essaie un MP3, WAV, M4A ou FLAC';
  }
}
function updateMeta() {
  $('#pTitle').textContent = S.title || (AU.buf ? 'Sans titre' : 'Aucun son');
  $('#pArtist').textContent = AU.buf ? (S.artist || '—') : 'Importe une musique pour commencer';
}
function play() {
  if (!AU.buf) { $('#file').click(); return; }
  ensureCtx(); AU.ctx.resume();
  if (AU.offset >= AU.dur - 0.05) AU.offset = 0;
  if (S.clipLen) { const [a, b] = clipRange(); if (AU.offset < a || AU.offset >= b - 0.05) AU.offset = a; }
  const src = AU.ctx.createBufferSource(); src.buffer = AU.buf; src.connect(AU.gain);
  src.start(0, AU.offset); AU.startAt = AU.ctx.currentTime - AU.offset; AU.src = src; AU.playing = true;
  src.onended = () => { if (AU.src === src && AU.playing) { AU.offset = AU.dur; AU.playing = false; setPlayIcon(); } };
  setPlayIcon();
}
function stop() { if (AU.src) { try { AU.src.onended = null; AU.src.stop(); } catch (e) {} AU.src = null; } if (AU.playing) AU.offset = curTime(); AU.playing = false; setPlayIcon(); }
function seek(t) { const was = AU.playing; stop(); AU.offset = Math.max(0, Math.min(AU.dur, t)); anPrev.reset(); if (was) play(); }
function setPlayIcon() { $('#icoPlay').style.display = AU.playing ? 'none' : ''; $('#icoPause').style.display = AU.playing ? '' : 'none'; }

/* ====================== ANALYSE (FFT) ====================== */
class Analyzer {
  constructor() {
    const N = this.N = 2048;
    this.re = new Float32Array(N); this.im = new Float32Array(N); this.mag = new Float32Array(N / 2);
    this.win = new Float32Array(N); for (let i = 0; i < N; i++) this.win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
    this.rev = new Uint32Array(N); const bits = Math.log2(N);
    for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b); this.rev[i] = r; }
    this.cos = new Float32Array(N / 2); this.sin = new Float32Array(N / 2);
    for (let i = 0; i < N / 2; i++) { this.cos[i] = Math.cos(-2 * Math.PI * i / N); this.sin[i] = Math.sin(-2 * Math.PI * i / N); }
    this.sm = new Float32Array(256); this.wave = new Float32Array(256);
    this.out = { bands: this.sm, wave: this.wave, bass: 0, kick: 0, energy: 0 };
    this.reset();
  }
  reset() { this.sm.fill(0); this.bass = 0; this.bassSlow = 0; this.kick = 0; this.energy = 0; }
  fft() {
    const { re, im, rev, cos, sin, N } = this;
    for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let size = 2; size <= N; size <<= 1) {
      const half = size >> 1, step = N / size;
      for (let i = 0; i < N; i += size) for (let j = 0; j < half; j++) {
        const k = j * step, a = i + j, b = a + half;
        const tr = re[b] * cos[k] - im[b] * sin[k], ti = re[b] * sin[k] + im[b] * cos[k];
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      }
    }
  }
  run(mono, sr, t, dt, nb, smooth) {
    const N = this.N, start = Math.floor(t * sr) - N / 2;
    let sq = 0;
    for (let i = 0; i < N; i++) { const idx = start + i; const v = (idx >= 0 && idx < mono.length) ? mono[idx] : 0; sq += v * v; this.re[i] = v * this.win[i]; this.im[i] = 0; }
    // forme d'onde (pour le style "Ligne")
    const w0 = Math.floor(t * sr) - 512;
    for (let i = 0; i < 256; i++) { const idx = w0 + i * 4; const v = (idx >= 0 && idx < mono.length) ? mono[idx] : 0; this.wave[i] += (Math.max(-1, Math.min(1, v * 1.8)) - this.wave[i]) * Math.min(1, 0.55 + (1 - smooth) * 0.45); }
    this.fft();
    for (let i = 0; i < N / 2; i++) this.mag[i] = Math.hypot(this.re[i], this.im[i]) / (N / 4);
    const fLo = 35, fHi = Math.min(16000, sr / 2), binHz = sr / N;
    const k60 = dt * 60, aAtk = 1 - Math.pow(smooth * 0.6, k60), aDec = 1 - Math.pow(0.62 + smooth * 0.33, k60);
    for (let b = 0; b < nb; b++) {
      const f0 = fLo * Math.pow(fHi / fLo, b / nb), f1 = fLo * Math.pow(fHi / fLo, (b + 1) / nb);
      const i0 = f0 / binHz, i1 = f1 / binHz; let m = 0;
      if (i1 - i0 < 1) { const c = (i0 + i1) / 2, lo = Math.floor(c), fr = c - lo; m = this.mag[lo] * (1 - fr) + this.mag[lo + 1] * fr; }
      else { for (let i = Math.floor(i0); i < Math.ceil(i1); i++) m = Math.max(m, this.mag[i]); }
      const fc = Math.sqrt(f0 * f1);
      const db = 20 * Math.log10(m + 1e-9) + 3 * Math.log2(fc / 1000);
      const v = Math.max(0, Math.min(1, (db + 62) / 52));
      this.sm[b] += (v - this.sm[b]) * (v > this.sm[b] ? aAtk : aDec);
    }
    // basses / kick / énergie
    let bm = 0, cnt = 0; for (let i = Math.max(1, Math.floor(30 / binHz)); i <= Math.ceil(140 / binHz); i++) { bm += this.mag[i]; cnt++; }
    const bassV = Math.max(0, Math.min(1, (20 * Math.log10(bm / cnt + 1e-9) + 42) / 34));
    this.bass += (bassV - this.bass) * (bassV > this.bass ? 1 - Math.pow(0.3, k60) : 1 - Math.pow(0.85, k60));
    this.bassSlow += (bassV - this.bassSlow) * (1 - Math.pow(0.97, k60));
    const kickV = Math.max(0, Math.min(1, (bassV - this.bassSlow) * 4));
    this.kick += (kickV - this.kick) * (kickV > this.kick ? 1 - Math.pow(0.2, k60) : 1 - Math.pow(0.84, k60));
    const e = Math.min(1, Math.sqrt(sq / N) * 3.2);
    this.energy += (e - this.energy) * (1 - Math.pow(0.85, k60));
    this.out.bass = this.bass; this.out.kick = this.kick; this.out.energy = this.energy;
    return this.out;
  }
  demo(time, nb) { // animation de démo quand aucun son n'est chargé
    const beat = Math.pow(Math.max(0, Math.sin(time * Math.PI * 2 * 1.0)), 8);
    for (let b = 0; b < nb; b++) {
      const x = b / nb;
      const v = (0.55 - x * 0.35) * (0.6 + 0.4 * Math.sin(time * 3 + b * 0.55) * Math.sin(time * 1.7 + b * 0.23)) + beat * 0.35 * (1 - x);
      this.sm[b] += (Math.max(0, v) - this.sm[b]) * 0.25;
    }
    for (let i = 0; i < 256; i++) this.wave[i] = Math.sin(i * 0.12 + time * 6) * 0.35 * Math.sin(i * 0.02 + time) + Math.sin(i * 0.41 - time * 9) * 0.1;
    this.out.bass = 0.3 + beat * 0.5; this.out.kick = beat * 0.8; this.out.energy = 0.35 + beat * 0.2;
    return this.out;
  }
}

/* ====================== RENDU ====================== */
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function newScene(seed) { return { phase: 0, time: 0, parts: [], rnd: rng(seed || 7) }; }

const noiseTile = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const d = x.createImageData(256, 256); const r = rng(99);
  for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); return c;
})();
const spriteCache = { key: '', c: null };
function partSprite() {
  if (spriteCache.key === S.partColor) return spriteCache.c;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, hexA(S.partColor, 1)); g.addColorStop(0.25, hexA(S.partColor, 0.85)); g.addColorStop(1, hexA(S.partColor, 0));
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); spriteCache.key = S.partColor; spriteCache.c = c; return c;
}

function render(ctx, W, H, A, P, dt) {
  const u = Math.min(W, H), s = u / 1080, react = S.bgReact ? S.bgReactAmt : 0;
  P.time += dt;
  ctx.save();
  ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  // ---- fond
  ctx.fillStyle = S.bgBase; ctx.fillRect(0, 0, W, H);
  if (S.bgStyle === 'mesh') {
    P.phase += dt * S.bgSpeed * (1 + react * (A.energy * 1.2 + A.kick * 2.5));
    const cols = [S.bg1, S.bg2, S.bg3, S.bg1], L = Math.max(W, H);
    for (let i = 0; i < 4; i++) {
      const ph = P.phase * (0.55 + 0.17 * i) + i * 2.1;
      const cx = W * (0.5 + 0.42 * Math.sin(ph + i * 1.3)), cy = H * (0.5 + 0.42 * Math.cos(ph * 0.83 + i * 1.7));
      const r = L * (0.5 + 0.12 * Math.sin(ph * 1.4 + i)) * (1 + react * 0.4 * (A.bass * 0.5 + A.kick));
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, hexA(cols[i], 0.95)); g.addColorStop(0.45, hexA(cols[i], 0.5)); g.addColorStop(1, hexA(cols[i], 0));
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
  } else if (S.bgStyle === 'rings') {
    P.phase += dt * S.bgSpeed * (1 + react * (A.energy * 1.2 + A.kick * 2.5));
    drawRings(ctx, W, H, u, A, P, react);
  } else if (react > 0) {
    const g = ctx.createRadialGradient(W / 2, H * S.wfY, 0, W / 2, H * S.wfY, u * 0.9);
    g.addColorStop(0, `rgba(255,255,255,${0.12 * react * A.kick})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  if (S.vignette > 0) {
    const g = ctx.createRadialGradient(W / 2, H / 2, u * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.6);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${S.vignette * 0.85})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  // ---- particules
  if (S.partOn) {
    const n = Math.round(S.partCount);
    if (P.partMode !== S.partMode) { P.parts.length = 0; P.partMode = S.partMode; }
    const spr = partSprite();
    if (S.partMode === 'radial') {
      // jaillissent du centre, poussées par les basses, opacité en dégradé
      const newP = (spread) => ({ a: P.rnd() * Math.PI * 2, d: spread ? P.rnd() : P.rnd() * 0.04, z: 0.35 + P.rnd() * 0.65, ph: P.rnd() * 6.28 });
      while (P.parts.length < n) P.parts.push(newP(true));
      P.parts.length = n;
      const drive = S.partReact ? 0.04 + A.bass * 0.35 + A.kick * 1.6 : 0.35;
      const cx = W / 2, cy = H / 2, maxR = Math.hypot(W, H) / 2;
      for (const p of P.parts) {
        p.d += S.partSpeed * drive * (0.4 + p.z * 0.8) * dt * (0.6 + p.d);
        p.a += Math.sin(P.time * 0.4 + p.ph) * 0.05 * dt;
        if (p.d > 1) Object.assign(p, newP(false));
        const op = Math.min(1, p.d / 0.15) * Math.pow(1 - p.d, 1.1);
        const r = S.partSize * s * 3 * p.z * (0.45 + p.d * 1.1) * (S.partReact ? 1 + A.kick * 0.5 : 1);
        ctx.globalAlpha = op * (0.45 + 0.55 * p.z);
        ctx.drawImage(spr, cx + Math.cos(p.a) * p.d * maxR - r, cy + Math.sin(p.a) * p.d * maxR - r, r * 2, r * 2);
      }
    } else {
      while (P.parts.length < n) P.parts.push({ x: P.rnd(), y: P.rnd(), z: 0.25 + P.rnd() * 0.75, ph: P.rnd() * 6.28 });
      P.parts.length = n;
      const boost = S.partReact ? 1 + A.kick * 5 + A.energy * 1.5 : 1;
      for (const p of P.parts) {
        p.y -= S.partSpeed * 0.09 * p.z * boost * dt;
        p.x += Math.sin(P.time * 0.6 + p.ph) * 0.012 * dt;
        if (p.y < -0.05) { p.y = 1.05; p.x = P.rnd(); }
        const r = S.partSize * s * p.z * (S.partReact ? 1 + A.bass * 0.7 : 1) * 3;
        ctx.globalAlpha = (0.3 + 0.7 * p.z) * Math.min(1, p.y * 3);
        ctx.drawImage(spr, p.x * W - r, p.y * H - r, r * 2, r * 2);
      }
    }
    ctx.globalAlpha = 1;
  }
  // ---- waveform
  if (S.wfStyle !== 'none') drawWave(ctx, W, H, u, s, A, P, dt);
  // ---- texte
  if (S.textOn && (S.title || S.artist)) {
    const ts = 58 * s, as = 40 * s, m = 84 * s;
    ctx.fillStyle = S.textColor; ctx.textBaseline = 'alphabetic';
    let x = m, y, align = 'left';
    if (S.textPos === 'bc') { align = 'center'; x = W / 2; }
    y = S.textPos === 'tl' ? m + ts : H - m - (S.artist ? as * 1.3 : 0);
    ctx.textAlign = align;
    ctx.font = `700 ${ts}px ${FONT}`; ctx.fillText(S.title, x, y, W - m * 2);
    if (S.artist) { ctx.globalAlpha = 0.7; ctx.font = `500 ${as}px ${FONT}`; ctx.fillText(S.artist, x, y + as * 1.3, W - m * 2); ctx.globalAlpha = 1; }
  }
  // ---- grain
  if (S.grain > 0) {
    ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = S.grain * 0.55;
    const pat = ctx.createPattern(noiseTile, 'repeat');
    ctx.translate(-P.rnd() * 256, -P.rnd() * 256); ctx.fillStyle = pat; ctx.fillRect(0, 0, W + 256, H + 256);
  }
  ctx.restore();
}

/* ---- Fond "Ondes" façon Wrapped : anneaux qui s'élargissent, flous, avec dégradé de couleurs ---- */
function mixHex(a, b, t) {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const c = (sh) => Math.round(((A >> sh) & 255) * (1 - t) + ((B >> sh) & 255) * t);
  return '#' + ((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1);
}
const ringBuf = { c: document.createElement('canvas') };
function drawRings(ctx, W, H, u, A, P, react) {
  const q = 4, w = Math.max(2, Math.round(W / q)), h = Math.max(2, Math.round(H / q));
  const c = ringBuf.c; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const x = c.getContext('2d');
  x.fillStyle = S.bgBase; x.fillRect(0, 0, w, h);
  const cx = w / 2, cy = S.ringCenter === 'b' ? h * 1.02 : S.ringCenter === 't' ? -h * 0.02 : h / 2;
  const maxR = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) * 1.05;
  const n = Math.round(S.ringCount), sp = maxR / n, f = (P.phase * 0.45) % 1;
  const layers = [[S.bg1, 1], [mixHex(S.bg1, S.bg2, 0.5), 0.74], [S.bg2, 0.5], [mixHex(S.bg2, S.bg3, 0.6), 0.3], [S.bg3, 0.16]];
  const squash = 1 - S.ringSquash * 0.65, wob = S.ringWobble, t = P.time;
  const pulse = 1 + react * (A.bass * 0.35 + A.kick * 0.6);
  x.lineJoin = 'round';
  for (let k = n; k >= 0; k--) {
    const r = (k + f) * sp; if (r <= 0) continue;
    const fadeIn = Math.min(1, r / sp), fadeOut = Math.max(0, 1 - r / maxR);
    const alpha = fadeIn * Math.pow(fadeOut, 0.3) * Math.min(1, 0.85 + react * A.kick * 0.5);
    if (alpha <= 0.01) continue;
    const bw = sp * 0.72 * pulse * (0.7 + 0.3 * fadeOut);
    x.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = i / 72 * Math.PI * 2;
      const rr = r * (1 + wob * (0.07 * Math.sin(3 * a + t * 0.7 + k * 1.3) + 0.045 * Math.sin(5 * a - t * 1.1 + k * 2.1)));
      const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr * squash;
      i ? x.lineTo(px, py) : x.moveTo(px, py);
    }
    x.closePath();
    for (const [col, lw] of layers) { x.globalAlpha = alpha; x.strokeStyle = col; x.lineWidth = bw * lw; x.stroke(); }
  }
  x.globalAlpha = 1;
  ctx.save();
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  const blur = S.ringBlur * u * 0.03;
  if (blur > 0.5) ctx.filter = `blur(${blur.toFixed(1)}px)`;
  const m = blur * 2; // déborde un peu pour éviter les bords flous
  ctx.drawImage(c, -m, -m, W + m * 2, H + m * 2);
  ctx.restore();
}

const SHAPES = { diamond: { n: 4, sy: 1.35 }, hexagon: { n: 6 }, triangle: { n: 3 }, star: { n: 5, inner: 0.5 } };
const RADIAL = ['circle', 'ring', 'blob', 'diamond', 'hexagon', 'triangle', 'star'];
// sommets d'une forme (pointe vers le haut), éventuellement en étoile
function shapeVerts(sh, cx, cy, R, rot) {
  const v = [], k = sh.inner ? sh.n * 2 : sh.n;
  for (let i = 0; i < k; i++) {
    const r = sh.inner && i % 2 ? R * sh.inner : R, a = -Math.PI / 2 + rot + i / k * Math.PI * 2;
    v.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * (sh.sy || 1)]);
  }
  return v;
}
// M points répartis régulièrement sur le contour
function samplePerimeter(v, M) {
  const seg = v.map((p, i) => { const q = v[(i + 1) % v.length]; return [p, q, Math.hypot(q[0] - p[0], q[1] - p[1])]; });
  const L = seg.reduce((a, s) => a + s[2], 0), out = []; let si = 0, acc = 0;
  for (let i = 0; i < M; i++) {
    const d = i / M * L; while (acc + seg[si][2] < d && si < seg.length - 1) { acc += seg[si][2]; si++; }
    const [p, q, l] = seg[si], t = l ? (d - acc) / l : 0; out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
  }
  return out;
}
const symBand = (bands, i, M) => bands[i < M / 2 ? i : M - 1 - i]; // symétrique gauche / droite

function drawWave(ctx, W, H, u, s, A, P, dt) {
  P.rot = (P.rot || 0) + (dt || 0) * S.wfRotate * 1.2 * (1 + (S.wfPulse ? A.kick * 3 : 0));
  const nb = Math.round(S.wfBars), bands = A.bands;
  const zoom = S.wfPulse ? 1 + A.kick * 0.12 + A.bass * 0.04 : 1;
  const cy = S.wfY * H, maxH = S.wfHeight * H * zoom, totW = S.wfWidth * W * (RADIAL.includes(S.wfStyle) ? 1 : zoom), x0 = (W - totW) / 2;
  let fill = S.wfColor;
  if (S.wfGradient) { const g = ctx.createLinearGradient(x0, 0, x0 + totW, 0); g.addColorStop(0, S.wfColor); g.addColorStop(1, S.wfColor2); fill = g; }
  ctx.fillStyle = fill; ctx.strokeStyle = fill;
  if (S.wfGlow > 0) { ctx.shadowColor = S.wfColor; ctx.shadowBlur = S.wfGlow * 45 * s; }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const st = S.wfStyle;
  if (st === 'bars' || st === 'mirror') {
    const vals = st === 'mirror' ? Array.from(bands.subarray(0, nb / 2)).reverse().concat(Array.from(bands.subarray(0, nb / 2))) : Array.from(bands.subarray(0, nb));
    const n = vals.length, gap = totW / n, bw = Math.max(1.5, gap * Math.min(0.92, 0.28 + S.wfThickness / 26));
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const h = Math.max(bw, vals[i] * maxH), x = x0 + i * gap + (gap - bw) / 2;
      const y = st === 'mirror' ? cy - h / 2 : cy - h;
      ctx.roundRect(x, y, bw, h, bw / 2);
    }
    ctx.fill();
  } else if (st === 'line') {
    const w = A.wave, n = w.length;
    ctx.lineWidth = Math.max(1, S.wfThickness * s * 0.8);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const env = Math.sin(Math.PI * i / (n - 1));
      const x = x0 + totW * i / (n - 1), y = cy + w[i] * maxH * 0.5 * env;
      if (i === 0) ctx.moveTo(x, y); else { const px = x0 + totW * (i - 0.5) / (n - 1); ctx.quadraticCurveTo(px, (y + (cy + w[i - 1] * maxH * 0.5 * Math.sin(Math.PI * (i - 1) / (n - 1)))) / 2, x, y); }
    }
    ctx.stroke();
  } else if (st === 'wave') {
    const half = Array.from(bands.subarray(0, Math.max(8, nb / 2)));
    const vals = half.slice().reverse().concat(half), n = vals.length;
    for (const [scale, alpha] of [[1.25, 0.35], [1, 0.95]]) {
      ctx.globalAlpha = alpha; ctx.beginPath();
      const pt = (i, sign) => [x0 + totW * i / (n - 1), cy + sign * vals[i] * maxH * 0.5 * scale * Math.sin(Math.PI * i / (n - 1)) ** 0.6];
      ctx.moveTo(x0, cy);
      for (let i = 0; i < n; i++) { const [x, y] = pt(i, -1); const [px, py] = i ? pt(i - 1, -1) : [x, y]; ctx.quadraticCurveTo(px, py, (x + px) / 2, (y + py) / 2); }
      ctx.lineTo(x0 + totW, cy);
      for (let i = n - 1; i >= 0; i--) { const [x, y] = pt(i, 1); const [px, py] = i < n - 1 ? pt(i + 1, 1) : [x, y]; ctx.quadraticCurveTo(px, py, (x + px) / 2, (y + py) / 2); }
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (st === 'circle') {
    const R = S.wfWidth * u * 0.28 * zoom, half = Math.round(nb / 2), n = half * 2;
    ctx.lineWidth = Math.max(1.5, S.wfThickness * s * 0.9);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const bi = i < half ? i : n - 1 - i, v = bands[bi];
      const a = -Math.PI / 2 + P.rot + (i + 0.5) / n * Math.PI * 2, len = 4 * s + v * S.wfHeight * u * 0.9;
      const c = Math.cos(a), sn = Math.sin(a);
      ctx.moveTo(W / 2 + c * R, cy + sn * R); ctx.lineTo(W / 2 + c * (R + len), cy + sn * (R + len));
    }
    ctx.stroke();
    ctx.shadowBlur = 0; ctx.globalAlpha = 0.9; ctx.lineWidth = Math.max(1, 2 * s);
    ctx.beginPath(); ctx.arc(W / 2, cy, R - 10 * s, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
  }
  else if (st === 'ring') { // forme d'onde enroulée en cercle
    const R = S.wfWidth * u * 0.28 * zoom, w = A.wave, n = w.length;
    ctx.lineWidth = Math.max(1.5, S.wfThickness * s * 0.7); ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const k = i % n, j = k < n / 2 ? k : n - 1 - k, a = -Math.PI / 2 + P.rot + i / n * Math.PI * 2;
      const r = R + w[j * 2 % n] * S.wfHeight * u * 0.8;
      i ? ctx.lineTo(W / 2 + Math.cos(a) * r, cy + Math.sin(a) * r) : ctx.moveTo(W / 2 + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    ctx.closePath(); ctx.stroke();
  } else if (st === 'blob') { // forme organique qui gonfle avec le son
    const R = S.wfWidth * u * 0.26 * zoom, half = Math.max(8, Math.round(nb / 2)), M = half * 2, pts = [];
    for (let i = 0; i < M; i++) {
      const a = -Math.PI / 2 + P.rot + i / M * Math.PI * 2, r = R + symBand(bands, i, M) * S.wfHeight * u * 0.7;
      pts.push([W / 2 + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    for (const [sc, al] of [[1.12, 0.3], [1, 0.95]]) {
      ctx.globalAlpha = al; ctx.beginPath();
      const P0 = pts.map(([x, y]) => [W / 2 + (x - W / 2) * sc, cy + (y - cy) * sc]);
      ctx.moveTo((P0[M - 1][0] + P0[0][0]) / 2, (P0[M - 1][1] + P0[0][1]) / 2);
      for (let i = 0; i < M; i++) { const a = P0[i], b = P0[(i + 1) % M]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (SHAPES[st]) { // diamant, hexagone, triangle, étoile : barres qui jaillissent du contour
    const sh = SHAPES[st], R = S.wfWidth * u * 0.3 * zoom, v = shapeVerts(sh, W / 2, cy, R, P.rot);
    const M = Math.max(24, Math.round(nb) * 2), pts = samplePerimeter(v, M);
    ctx.lineWidth = Math.max(1.5, S.wfThickness * s * 0.8);
    ctx.beginPath();
    for (let i = 0; i < M; i++) {
      const [x, y] = pts[i], dx = x - W / 2, dy = y - cy, d = Math.hypot(dx, dy) || 1;
      const len = 3 * s + symBand(bands, i, M) * S.wfHeight * u * 0.8;
      ctx.moveTo(x, y); ctx.lineTo(x + dx / d * len, y + dy / d * len);
    }
    ctx.stroke();
    ctx.beginPath(); v.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    if (S.wfShapeFill) { ctx.globalAlpha = 0.25 + A.kick * 0.4; ctx.fill(); ctx.globalAlpha = 1; }
    ctx.lineWidth = Math.max(1.5, 3 * s); ctx.stroke();
  } else if (st === 'mountain') { // spectre rempli en relief, fondu vers le bas
    const half = Array.from(bands.subarray(0, Math.max(8, nb / 2))), vals = half.slice().reverse().concat(half), n = vals.length;
    const g = ctx.createLinearGradient(0, cy - maxH, 0, cy);
    g.addColorStop(0, S.wfColor); g.addColorStop(1, hexA(S.wfGradient ? S.wfColor2 : S.wfColor, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, cy);
    let px = x0, py = cy;
    for (let i = 0; i < n; i++) { const x = x0 + totW * i / (n - 1), y = cy - vals[i] * maxH; ctx.quadraticCurveTo(px, py, (x + px) / 2, (y + py) / 2); px = x; py = y; }
    ctx.lineTo(x0 + totW, cy); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = S.wfColor; ctx.lineWidth = Math.max(1, S.wfThickness * s * 0.4); ctx.beginPath(); px = x0; py = cy - vals[0] * maxH; ctx.moveTo(px, py);
    for (let i = 1; i < n; i++) { const x = x0 + totW * i / (n - 1), y = cy - vals[i] * maxH; ctx.quadraticCurveTo(px, py, (x + px) / 2, (y + py) / 2); px = x; py = y; }
    ctx.stroke();
  } else if (st === 'led') { // colonnes de points façon égaliseur LED
    const cols = Math.max(8, Math.round(nb / 2)), rows = 14, gap = totW / cols, dot = Math.min(gap, maxH / rows) * 0.62;
    const vals = Array.from(bands.subarray(0, cols / 2 | 0)).reverse().concat(Array.from(bands.subarray(0, Math.ceil(cols / 2))));
    for (let c = 0; c < cols; c++) {
      const lit = vals[c] * rows;
      for (let r = 0; r < rows; r++) {
        const on = r < lit, y = cy + maxH / 2 - (r + 0.5) * (maxH / rows), x = x0 + (c + 0.5) * gap;
        ctx.globalAlpha = on ? 1 : 0.12; ctx.beginPath(); ctx.arc(x, y, dot / 2, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
  ctx.shadowBlur = 0;
}

/* ====================== APERÇU ====================== */
const pc = $('#preview'), pctx = pc.getContext('2d'), amb = $('#ambient'), actx = amb.getContext('2d');
const anPrev = new Analyzer(), scPrev = newScene(7);
function dims(res) {
  const [a, b] = S.aspect.split(':').map(Number);
  if (a >= b) return [Math.round(res * a / b / 2) * 2, res];
  return [res, Math.round(res * b / a / 2) * 2];
}
function applyAspect() {
  const [a, b] = S.aspect.split(':').map(Number);
  document.documentElement.style.setProperty('--ar', `${a}/${b}`);
  document.documentElement.style.setProperty('--arn', a / b);
}
function sizePreview() {
  const r = pc.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr));
  if (pc.width !== w || pc.height !== h) { pc.width = w; pc.height = h; }
}
const fmt = t => { t = Math.max(0, t); return Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'); };
let last = performance.now(), scrubbing = false, frameN = 0;
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (!exporting) {
    sizePreview();
    const t = curTime();
    const A = AU.buf ? anPrev.run(AU.mono, AU.sr, t, dt, Math.round(S.wfBars), S.wfSmooth) : anPrev.demo(now / 1000, Math.round(S.wfBars));
    render(pctx, pc.width, pc.height, A, scPrev, dt);
    if ((frameN++ & 3) === 0) actx.drawImage(pc, 0, 0, 48, 48);
    if (AU.buf && AU.playing && S.clipLen) { const [a, b] = clipRange(); if (t >= b - 0.02) seek(a); }
    if (AU.buf) drawClip(t);
    if (AU.buf && !scrubbing) {
      const sc = $('#scrub'); sc.value = Math.round(t / AU.dur * 1000); sc.style.setProperty('--p', (t / AU.dur * 100) + '%');
      $('#tCur').textContent = fmt(t); $('#tDur').textContent = '-' + fmt(AU.dur - t);
    }
  }
  requestAnimationFrame(loop);
}

/* ====================== PASSAGE (façon story Insta) ====================== */
const CLIP_OPTS = [[0, 'Tout'], [15, '15 s'], [30, '30 s'], [60, '60 s'], [90, '90 s']];
let peaks = null;
function computePeaks() {
  const n = 300, m = AU.mono, step = Math.max(1, Math.floor(m.length / n)); peaks = new Float32Array(n); let mx = 1e-6;
  for (let i = 0; i < n; i++) { let p = 0; for (let j = i * step; j < (i + 1) * step && j < m.length; j += 8) { const a = Math.abs(m[j]); if (a > p) p = a; } peaks[i] = p; if (p > mx) mx = p; }
  for (let i = 0; i < n; i++) peaks[i] /= mx;
}
function bestStart(len) { // choisit automatiquement le passage le plus intense
  if (!peaks || !len || len >= AU.dur) return 0;
  const n = peaks.length, w = Math.max(1, Math.round(len / AU.dur * n)); let sum = 0, best = 0, bi = 0;
  for (let i = 0; i < n; i++) { sum += peaks[i] * peaks[i]; if (i >= w) sum -= peaks[i - w] ** 2; if (i >= w - 1 && sum > best) { best = sum; bi = i - w + 1; } }
  return bi / n * AU.dur;
}
function clipRange() {
  if (!AU.buf || !S.clipLen || S.clipLen >= AU.dur) return [0, AU.dur];
  const a = Math.min(Math.max(0, S.clipStart || 0), AU.dur - S.clipLen); return [a, a + S.clipLen];
}
function buildClipChips() {
  const c = $('#clipChips'); c.innerHTML = '';
  for (const [v, lab] of CLIP_OPTS) {
    const b = document.createElement('button'); b.className = 'chip' + (S.clipLen === v ? ' on' : ''); b.textContent = lab;
    b.onclick = () => {
      const [a0, b0] = clipRange(), mid = (a0 + b0) / 2;
      S.clipLen = v; S.clipStart = v ? Math.max(0, mid - v / 2) : 0; save(); buildClipChips();
      if (AU.playing) seek(clipRange()[0]); else AU.offset = clipRange()[0];
    };
    c.appendChild(b);
  }
}
const clipCv = $('#clipCv'), clipX = clipCv.getContext('2d');
function drawClip(t) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), W = Math.round(clipCv.clientWidth * dpr), H = Math.round(clipCv.clientHeight * dpr);
  if (!W || !H) return;
  if (clipCv.width !== W || clipCv.height !== H) { clipCv.width = W; clipCv.height = H; }
  const x = clipX; x.clearRect(0, 0, W, H);
  const [a, b] = clipRange(), xa = a / AU.dur * W, xb = b / AU.dur * W, n = peaks.length, bw = W / n;
  for (let i = 0; i < n; i++) {
    const h = Math.max(2 * dpr, peaks[i] * (H - 14 * dpr)), px = i * bw, inSel = px + bw / 2 >= xa && px + bw / 2 <= xb;
    x.fillStyle = inSel ? '#fff' : 'rgba(255,255,255,.28)';
    x.fillRect(px + bw * 0.2, (H - h) / 2, Math.max(1, bw * 0.6), h);
  }
  if (S.clipLen) {
    x.strokeStyle = '#fff'; x.lineWidth = 2.5 * dpr; x.beginPath(); x.roundRect(xa + dpr, dpr * 1.5, xb - xa - 2 * dpr, H - 3 * dpr, 8 * dpr); x.stroke();
  }
  const ph = t / AU.dur * W; x.fillStyle = '#fa2d48'; x.fillRect(ph - dpr, 0, 2 * dpr, H);
  $('#clipT').textContent = S.clipLen ? `${fmt(a)} – ${fmt(b)}  ·  glisse pour choisir le passage` : `Chanson entière · ${fmt(AU.dur)}`;
}
(() => {
  let drag = null;
  const tAt = e => { const r = clipCv.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * AU.dur; };
  clipCv.addEventListener('pointerdown', e => {
    if (!AU.buf) return; clipCv.setPointerCapture(e.pointerId);
    const t = tAt(e), [a, b] = clipRange();
    if (!S.clipLen) { seek(t); return; }
    drag = { off: (t >= a && t <= b) ? t - a : S.clipLen / 2 };
    S.clipStart = Math.max(0, Math.min(AU.dur - S.clipLen, t - drag.off));
  });
  clipCv.addEventListener('pointermove', e => { if (drag) S.clipStart = Math.max(0, Math.min(AU.dur - S.clipLen, tAt(e) - drag.off)); });
  const end = () => { if (!drag) return; drag = null; save(); if (AU.playing) seek(clipRange()[0]); else AU.offset = clipRange()[0]; };
  clipCv.addEventListener('pointerup', end); clipCv.addEventListener('pointercancel', end);
})();

/* ====================== IMPORT PAR LIEN ====================== */
let importing = false;
async function importUrl(url) {
  const msg = t => { $('#impMsg').textContent = t; };
  if (!url) { msg('Colle un lien d\'abord.'); return; }
  if (/spotify\.com|spotify:/.test(url)) { msg('Spotify protège ses sons (DRM) : impossible de les récupérer. Colle plutôt le lien YouTube ou SoundCloud du même son.'); return; }
  if (!TAURI) { msg('L\'import par lien marche seulement dans l\'app PC.'); return; }
  importing = true; $('#impGo').disabled = true; msg('Téléchargement en cours… (la 1re fois, WAVR installe son outil : ~30 s)');
  try {
    const r = await TAURI.invoke('download_audio', { url });
    msg('Chargement…');
    const b64 = await TAURI.invoke('read_file_b64', { path: r.path });
    const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    $('#imp').classList.add('hidden'); $('#impUrl').value = '';
    await loadFile(new File([u8], r.name));
  } catch (e) { msg(String(e)); }
  finally { importing = false; $('#impGo').disabled = false; }
}

/* ====================== EXPORT MP4 ====================== */
let exporting = false, cancelExport = false;
function u8ToB64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
const sheet = { show(t) { $('#sheet').classList.remove('hidden'); $('#shTitle').textContent = t; $('#shBar').style.width = '0%'; $('#shSub').textContent = 'Préparation…'; $('#shBtn').textContent = 'Annuler'; },
  hide() { $('#sheet').classList.add('hidden'); } };

async function pickVideoCodec(W, H, fps) {
  const br = Math.round((H * W) / (1920 * 1080) * (fps === 60 ? 14e6 : 9e6));
  const tries = [['avc', 'avc1.640033'], ['avc', 'avc1.4d0033'], ['avc', 'avc1.42e033'], ['avc', 'avc1.42001f'], ['vp9', 'vp09.00.41.08']];
  for (const [mux, codec] of tries) {
    for (const hw of ['prefer-hardware', 'no-preference']) {
      const cfg = { codec, width: W, height: H, bitrate: br, framerate: fps, hardwareAcceleration: hw, latencyMode: 'quality' };
      if (mux === 'avc') cfg.avc = { format: 'avc' };
      try { const r = await VideoEncoder.isConfigSupported(cfg); if (r.supported) return { mux, cfg }; } catch (e) {}
    }
  }
  return null;
}
async function pickAudioCodec() {
  for (const [mux, codec] of [['aac', 'mp4a.40.2'], ['opus', 'opus']]) {
    const cfg = { codec, sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 };
    try { const r = await AudioEncoder.isConfigSupported(cfg); if (r.supported) return { mux, cfg }; } catch (e) {}
  }
  return null;
}

async function exportVideo() {
  if (exporting) return;
  if (!AU.buf) { alert('Importe d\'abord une musique.'); return; }
  if (!window.VideoEncoder) { alert('Cet appareil ne supporte pas l\'encodage vidéo (WebCodecs).'); return; }
  stop();
  const fps = S.fps, [W, H] = dims(S.res);
  const [t0, t1] = clipRange();
  const dur = t1 - t0, nFrames = Math.floor(dur * fps);

  const vc = await pickVideoCodec(W, H, fps);
  if (!vc) { alert('Aucun encodeur vidéo compatible trouvé sur cet appareil.'); return; }
  const ac = await pickAudioCodec();

  const fname = ((S.artist ? S.artist + ' - ' : '') + (S.title || 'visualizer')).replace(/[\\/:*?"<>|]/g, '') + '.mp4';
  let path = null, writeQ = Promise.resolve(), writeErr = null;
  if (TAURI) {
    try { path = await TAURI.invoke('pick_save_path', { suggested: fname }); } catch (e) { alert('Erreur : ' + e); return; }
    if (!path) return;
    await TAURI.invoke('begin_file', { path });
  }
  exporting = true; cancelExport = false; sheet.show('Export en cours');

  try {
    // audio rééchantillonné en 48 kHz stéréo
    let a48 = null;
    if (ac) {
      const off = new OfflineAudioContext(2, Math.ceil(dur * 48000), 48000);
      const src = off.createBufferSource(); src.buffer = AU.buf; src.connect(off.destination); src.start(0, t0, dur);
      a48 = await off.startRendering();
      if (S.clipLen) { // petit fondu au début et à la fin du passage
        const fl = Math.min(Math.floor(0.3 * 48000), a48.length >> 2);
        for (let c = 0; c < 2; c++) { const d = a48.getChannelData(c), n = d.length; for (let i = 0; i < fl; i++) { const g = i / fl; d[i] *= g; d[n - 1 - i] *= g; } }
      }
    }
    const target = TAURI
      ? new Mp4Muxer.StreamTarget({ chunked: true, chunkSize: 4 * 1024 * 1024, onData: (data, pos) => {
          const b64 = u8ToB64(data);
          writeQ = writeQ.then(() => TAURI.invoke('write_chunk', { path, pos, data: b64 })).catch(e => { writeErr = e; });
        } })
      : new Mp4Muxer.ArrayBufferTarget();
    const muxOpts = { target, video: { codec: vc.mux, width: W, height: H, frameRate: fps }, fastStart: TAURI ? false : 'in-memory', firstTimestampBehavior: 'offset' };
    if (ac) muxOpts.audio = { codec: ac.mux, numberOfChannels: 2, sampleRate: 48000 };
    const muxer = new Mp4Muxer.Muxer(muxOpts);

    let encErr = null;
    const venc = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: e => { encErr = e; } });
    venc.configure(vc.cfg);
    let aenc = null;
    if (ac) { aenc = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: e => { encErr = e; } }); aenc.configure(ac.cfg); }

    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const cx = cv.getContext('2d', { alpha: false });
    const an = new Analyzer(), sc = newScene(7), dt = 1 / fps;
    // pré-chauffe de l'analyse pour que la 1re image ne parte pas de zéro
    for (let i = 10; i > 0; i--) an.run(AU.mono, AU.sr, Math.max(0, t0 - i * dt), dt, Math.round(S.wfBars), S.wfSmooth);

    let aPos = 0; const AB = 4800, L = a48 ? a48.getChannelData(0) : null, R = a48 ? a48.getChannelData(1) : null;
    const startClock = performance.now();
    for (let i = 0; i < nFrames; i++) {
      if (cancelExport) throw new Error('cancel');
      if (encErr) throw encErr;
      if (writeErr) throw writeErr;
      const t = t0 + i * dt;
      const A = an.run(AU.mono, AU.sr, t, dt, Math.round(S.wfBars), S.wfSmooth);
      render(cx, W, H, A, sc, dt);
      const vf = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) });
      venc.encode(vf, { keyFrame: i % (fps * 2) === 0 }); vf.close();
      // audio jusqu'à t + 0.25 s
      if (aenc) {
        const lim = Math.min(a48.length, Math.ceil((i * dt + 0.25) * 48000));
        while (aPos < lim) {
          const n = Math.min(AB, a48.length - aPos), data = new Float32Array(n * 2);
          data.set(L.subarray(aPos, aPos + n), 0); data.set(R.subarray(aPos, aPos + n), n);
          const ad = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(aPos / 48000 * 1e6), data });
          aenc.encode(ad); ad.close(); aPos += n;
        }
      }
      while (venc.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 2));
      if (i % 10 === 0) {
        const el = (performance.now() - startClock) / 1000, p = (i + 1) / nFrames, eta = el / p - el;
        $('#shBar').style.width = (p * 100).toFixed(1) + '%';
        $('#shSub').textContent = `${Math.round(p * 100)} %  ·  ${i + 1}/${nFrames} images  ·  ~${fmt(eta)} restant`;
        await new Promise(r => setTimeout(r, 0));
      }
    }
    if (aenc) {
      while (aPos < a48.length) {
        const n = Math.min(AB, a48.length - aPos), data = new Float32Array(n * 2);
        data.set(L.subarray(aPos, aPos + n), 0); data.set(R.subarray(aPos, aPos + n), n);
        const ad = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(aPos / 48000 * 1e6), data });
        aenc.encode(ad); ad.close(); aPos += n;
      }
    }
    $('#shSub').textContent = 'Finalisation…';
    await venc.flush(); if (aenc) await aenc.flush();
    muxer.finalize();
    venc.close(); if (aenc) aenc.close();

    if (TAURI) {
      await writeQ; if (writeErr) throw writeErr;
      await TAURI.invoke('finish_file', { path });
      done('Vidéo enregistrée ✓', path);
    } else {
      const blob = new Blob([target.buffer], { type: 'video/mp4' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      done('Vidéo prête ✓', fname + (vc.mux !== 'avc' ? '  (codec VP9)' : '') + (!ac ? '  (sans son : encodeur audio absent)' : ''));
    }
    window.__lastExport = { ok: true, W, H, fps, nFrames, video: vc.cfg.codec, audio: ac && ac.cfg.codec, bytes: TAURI ? null : target.buffer.byteLength, buffer: TAURI ? null : target.buffer };
  } catch (e) {
    window.__lastExport = { ok: false, err: String(e) };
    if (String(e).includes('cancel')) { sheet.hide(); if (TAURI && path) TAURI.invoke('delete_file', { path }).catch(() => {}); }
    else { $('#shTitle').textContent = 'Échec de l\'export'; $('#shSub').textContent = String(e && e.message || e); $('#shBtn').textContent = 'Fermer'; }
  } finally {
    exporting = false;
  }
}
function done(title, sub) { $('#shTitle').textContent = title; $('#shBar').style.width = '100%'; $('#shSub').textContent = sub; $('#shBtn').textContent = 'OK'; }
$('#shBtn').onclick = () => { if (exporting) cancelExport = true; else sheet.hide(); };

/* ====================== ÉVÉNEMENTS ====================== */
$('#btnImport').onclick = () => { $('#imp').classList.remove('hidden'); $('#impMsg').textContent = TAURI ? '' : 'L\'import par lien marche dans l\'app PC (pas dans l\'aperçu web).'; };
$('#impFile').onclick = () => { $('#imp').classList.add('hidden'); $('#file').click(); };
$('#impCancel').onclick = () => { if (!importing) $('#imp').classList.add('hidden'); };
$('#impGo').onclick = () => importUrl($('#impUrl').value.trim());
$('#impUrl').onkeydown = e => { if (e.key === 'Enter') $('#impGo').click(); };
$('#presetFile').onchange = e => { const f = e.target.files[0]; if (f) importPresets(f); e.target.value = ''; };
$('#file').onchange = e => { const f = e.target.files[0]; if (f) loadFile(f); e.target.value = ''; };
$('#btnPlay').onclick = () => AU.playing ? stop() : play();
$('#btnBack').onclick = () => seek(curTime() - 10);
$('#btnFwd').onclick = () => seek(curTime() + 10);
$('#btnExport').onclick = exportVideo;
const scrub = $('#scrub');
scrub.oninput = () => { scrubbing = true; const t = scrub.value / 1000 * AU.dur; scrub.style.setProperty('--p', scrub.value / 10 + '%'); $('#tCur').textContent = fmt(t); $('#tDur').textContent = '-' + fmt(AU.dur - t); };
scrub.onchange = () => { scrubbing = false; if (AU.buf) seek(scrub.value / 1000 * AU.dur); };
document.addEventListener('keydown', e => { if (e.code === 'Space' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); $('#btnPlay').click(); } });
document.addEventListener('dragover', e => e.preventDefault());
document.addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) loadFile(f); });
window.addEventListener('input', e => { if (e.target.closest && e.target.closest('#settings') && (e.target.type === 'text')) updateMeta(); });

applyAspect(); buildPanel(); updateMeta(); requestAnimationFrame(loop);
window.__wavr = { S, AU, loadFile, exportVideo, buildPanel };
