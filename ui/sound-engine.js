// Mesin Audio Web Audio API Sederhana (Tanpa file eksternal, 100% lokal)
// Menyediakan efek suara kertas/stempel/pilihan + musik latar lembut pentatonis Nusantara.

import { loadSettings } from '../engine/settings-engine.js?v=v15';

let audioCtx = null;
let musicTimer = null;
let musicStep = 0;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    try { audioCtx.resume(); } catch { /* ignore */ }
  }
  return audioCtx;
}

function getVol(kind) {
  const s = loadSettings();
  if (kind === 'sfx') return s.sfxEnabled ? s.sfxVolume : 0;
  return s.musicEnabled ? s.musicVolume : 0;
}

function playTone(freq, duration, { type = 'sine', gain = 0.14, delay = 0, freqEnd = null } = {}) {
  const vol = getVol('sfx');
  if (vol <= 0) return;
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(Math.max(0.001, gain * vol), now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch { /* ignore */ }
}

function playNoise(duration, { gain = 0.08, filterFreq = 1200, delay = 0 } = {}) {
  const vol = getVol('sfx');
  if (vol <= 0) return;
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.001, gain * vol), now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(now);
  } catch { /* ignore */ }
}

export function playClick() {
  playTone(520, 0.055, { type: 'triangle', gain: 0.11, freqEnd: 360 });
}

export function playTabSlide() {
  playNoise(0.09, { gain: 0.07, filterFreq: 1800 });
  playTone(440, 0.06, { type: 'sine', gain: 0.06, freqEnd: 540 });
}

export function playPageFlip() {
  playNoise(0.18, { gain: 0.12, filterFreq: 1400 });
  playTone(210, 0.09, { type: 'triangle', gain: 0.1, delay: 0.07, freqEnd: 130 });
}

export function playStamp() {
  playTone(150, 0.12, { type: 'square', gain: 0.14, freqEnd: 70 });
  playNoise(0.07, { gain: 0.11, filterFreq: 650 });
}

export function playGood() {
  playTone(523.25, 0.14, { type: 'triangle', gain: 0.13, delay: 0 });
  playTone(659.25, 0.18, { type: 'triangle', gain: 0.13, delay: 0.08 });
}

export function playBad() {
  playTone(311.13, 0.14, { type: 'triangle', gain: 0.12, delay: 0, freqEnd: 240 });
  playTone(233.08, 0.2, { type: 'triangle', gain: 0.12, delay: 0.09, freqEnd: 185 });
}

// Melodi latar lembut bernuansa pentatonis slendro (C D E G A)
const MELODY_NOTES = [261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 392.0, 523.25, 440.0, 392.0, 329.63];

function tickMusicNote() {
  const vol = getVol('music');
  if (vol <= 0) {
    stopMusic();
    return;
  }
  const ctx = getCtx();
  if (!ctx || ctx.state !== 'running') return;
  try {
    const freq = MELODY_NOTES[musicStep % MELODY_NOTES.length];
    musicStep += 1;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.075 * vol, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.82);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.88);
  } catch { /* ignore */ }
}

export function syncMusicPlayback() {
  const s = loadSettings();
  if (s.musicEnabled && s.musicVolume > 0) {
    if (!musicTimer) {
      getCtx();
      tickMusicNote();
      musicTimer = setInterval(tickMusicNote, 920);
    }
  } else {
    stopMusic();
  }
}

export function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}
