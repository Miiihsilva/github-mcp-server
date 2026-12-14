// Prepara tudo o que a composição precisa antes de renderizar:
//  1. copia assets/logo-lenari.png para public/ (se existir);
//  2. lê as transcrições audio/<id>.timings.json (geradas por scripts/transcribe.py);
//  3. gera o áudio de cada vídeo em public/generated/:
//       <id>-mix.wav  = narração (se houver) + trilha + efeitos
//       <id>-sfx.wav  = narração (se houver) + efeitos (versão sem trilha)
//  4. escreve src/generated/*.ts.
// Uso: npx tsx scripts/build-assets.ts
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { videos } from '../videos';
import { buildTimeline, FPS, type SfxType, type WordTiming } from '../src/lib/timeline';

const SR = 48000;
const ROOT = path.resolve(__dirname, '..');
const P = (...a: string[]) => path.join(ROOT, ...a);
fs.mkdirSync(P('public/generated'), { recursive: true });

// ---------- utilidades ----------
const db = (d: number) => Math.pow(10, d / 20);
let seed = 12345;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const noise = () => rnd() * 2 - 1;

function writeWav(file: string, L: Float32Array, R: Float32Array) {
  const n = L.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 4, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), 46 + i * 4);
  }
  fs.writeFileSync(file, buf);
}

/** Decodifica qualquer áudio (m4a/mp3/wav) para mono float 48 kHz via ffmpeg. */
function decode(file: string): Float32Array {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  return new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
}

const rms = (x: Float32Array) => {
  let s = 0;
  for (let i = 0; i < x.length; i++) s += x[i] * x[i];
  return Math.sqrt(s / Math.max(1, x.length));
};

// ---------- efeitos sonoros sintetizados ----------
function sfx(type: SfxType): Float32Array {
  const len = { whoosh: 0.42, swoosh: 0.3, pop: 0.12, click: 0.05, notif: 0.7, tick: 0.06, ding: 1.0 }[type];
  const n = Math.round(len * SR);
  const out = new Float32Array(n);
  if (type === 'whoosh' || type === 'swoosh') {
    // ruído em filtro passa-banda varrendo (state-variable filter)
    let low = 0, band = 0;
    const q = 0.35;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const fc = type === 'whoosh' ? 300 + 3800 * Math.sin(Math.PI * t) ** 2 : 900 + 5000 * t;
      const f = 2 * Math.sin((Math.PI * fc) / SR);
      const x = noise();
      low += f * band;
      const high = x - low - q * band;
      band += f * high;
      const env = Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 1.6;
      out[i] = band * env * (type === 'whoosh' ? 0.55 : 0.35);
    }
  } else if (type === 'pop') {
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const fr = 220 + 650 * Math.exp(-t * 45);
      ph += (2 * Math.PI * fr) / SR;
      out[i] = Math.sin(ph) * Math.exp(-t * 32) * 0.6 + (i < 90 ? noise() * 0.15 * (1 - i / 90) : 0);
    }
  } else if (type === 'click') {
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      out[i] = (Math.sin(2 * Math.PI * 2600 * t) * 0.4 + noise() * 0.35) * Math.exp(-t * 160);
    }
  } else if (type === 'tick') {
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      out[i] = Math.sin(2 * Math.PI * 1760 * t) * Math.exp(-t * 70) * 0.4;
    }
  } else if (type === 'notif' || type === 'ding') {
    const notes = type === 'notif' ? [[0, 1318.5], [0.11, 1975.5]] : [[0, 1046.5]];
    for (const [start, fr] of notes) {
      const s0 = Math.round(start * SR);
      for (let i = s0; i < n; i++) {
        const t = (i - s0) / SR;
        const env = Math.min(1, t * 400) * Math.exp(-t * (type === 'ding' ? 4 : 7));
        out[i] += (Math.sin(2 * Math.PI * fr * t) + 0.35 * Math.sin(2 * Math.PI * fr * 2.01 * t) + 0.12 * Math.sin(2 * Math.PI * fr * 3.02 * t)) * env * 0.28;
      }
    }
  }
  return out;
}
const SFX_CACHE = new Map<SfxType, Float32Array>();
const getSfx = (t: SfxType) => SFX_CACHE.get(t) ?? (SFX_CACHE.set(t, sfx(t)), SFX_CACHE.get(t)!);
const SFX_GAIN: Record<SfxType, number> = { whoosh: db(-7), swoosh: db(-9), pop: db(-6), click: db(-6), notif: db(-8), tick: db(-10), ding: db(-9) };

// ---------- trilha eletrônica leve sintetizada ----------
function music(seconds: number, bpm = 110, key = 0): [Float32Array, Float32Array] {
  const n = Math.round(seconds * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const beat = 60 / bpm;
  const midi = (m: number) => 440 * Math.pow(2, (m - 69 + key) / 12);
  // I – V – vi – IV (em Lá maior transposto por `key`)
  const prog = [
    [57, 61, 64, 69],
    [52, 56, 59, 64],
    [54, 57, 61, 66],
    [50, 54, 57, 62],
  ];
  const bassRoots = [45, 40, 42, 38];
  let lp = 0;
  let padLpL = 0, padLpR = 0;
  let hpS = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const b = t / beat; // posição em batidas
    const bar = Math.floor(b / 4);
    const chord = prog[bar % 4];
    const inBeat = b - Math.floor(b);
    const tb = inBeat * beat; // s desde a batida
    // kick
    const kf = 45 + 85 * Math.exp(-tb * 30);
    const kick = Math.sin(2 * Math.PI * kf * tb) * Math.exp(-tb * 9) * 0.9;
    // sidechain
    const duck = 0.45 + 0.55 * Math.min(1, tb / (beat * 0.45));
    // clap leve nas batidas 2 e 4
    const beatIdx = Math.floor(b) % 4;
    const nz = noise();
    hpS += 0.25 * (nz - hpS);
    const hp = nz - hpS; // ruído mais agudo
    const clap = beatIdx % 2 === 1 ? (nz * 0.5 + hp * 0.5) * Math.exp(-tb * 30) * 0.12 : 0;
    // chimbal nos contratempos (colcheias)
    const e = (b * 2) % 1;
    const te = e * (beat / 2);
    const hat = (Math.floor(b * 2) % 2 === 1 ? 1 : 0.45) * hp * Math.exp(-te * 110) * 0.09;
    // baixo em colcheias
    const bfreq = midi(bassRoots[bar % 4]);
    const saw = 2 * ((t * bfreq) % 1) - 1;
    lp += 0.06 * (saw - lp);
    const bass = lp * Math.exp(-te * 6) * 0.55;
    // pad (acorde) com leve desafinação estéreo
    let pl = 0, pr = 0;
    for (const m of chord) {
      const fr = midi(m + 12);
      const tri = (x: number) => 2 * Math.abs(2 * (x % 1) - 1) - 1;
      pl += tri(t * fr * 0.998);
      pr += tri(t * fr * 1.002);
    }
    padLpL += 0.03 * (pl - padLpL);
    padLpR += 0.03 * (pr - padLpR);
    const padEnv = 0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, (b % 4) / 4)) ;
    // pluck arpejado em semicolcheias
    const s16 = Math.floor(b * 4);
    const ts = ((b * 4) % 1) * (beat / 4);
    const arpNote = chord[(s16 * 3) % chord.length] + 24;
    const arp = s16 % 2 === 0 ? Math.sin(2 * Math.PI * midi(arpNote) * ts) * Math.exp(-ts * 18) * 0.12 : 0;

    const fadeIn = Math.min(1, t / 0.25);
    const fadeOut = Math.min(1, (seconds - t) / 1.8);
    const g = fadeIn * Math.max(0, fadeOut);
    const mono = kick + clap + hat * duck + bass * duck;
    L[i] = (mono + padLpL * 0.09 * padEnv * duck + arp * duck * 0.9) * g;
    R[i] = (mono + padLpR * 0.09 * padEnv * duck + arp * duck * 1.1) * g;
  }
  return [L, R];
}

function trackFromFile(file: string, seconds: number): [Float32Array, Float32Array] {
  const src = decode(file);
  const n = Math.round(seconds * SR);
  const L = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const g = Math.min(1, t / 0.3) * Math.max(0, Math.min(1, (seconds - t) / 1.8));
    L[i] = src[i % src.length] * g;
  }
  return [L, L.slice()];
}

// ---------- montagem ----------
const timings: Record<string, WordTiming[]> = {};
const audioReady: string[] = [];
const trilha = ['audio/trilha.mp3', 'audio/trilha.wav', 'audio/trilha.m4a'].map((f) => P(f)).find((f) => fs.existsSync(f));

for (const v of videos) {
  const tf = P('audio', `${v.id}.timings.json`);
  if (fs.existsSync(tf)) timings[v.id] = JSON.parse(fs.readFileSync(tf, 'utf8'));
  const tl = buildTimeline(v, timings[v.id] ?? null);
  const seconds = tl.total / FPS;
  const n = Math.round(seconds * SR);

  // narração
  const voiceFile = ['m4a', 'mp3', 'wav', 'aac'].map((e) => P('audio', `${v.id}.${e}`)).find((f) => fs.existsSync(f));
  let voice: Float32Array | null = null;
  if (voiceFile) {
    voice = decode(voiceFile);
    const g = db(-16) / Math.max(1e-6, rms(voice)); // normaliza a voz em ~-16 dBFS RMS
    voice = voice.map((x) => x * g);
  }

  // efeitos
  const fx = new Float32Array(n);
  for (const e of tl.sfx) {
    const s = getSfx(e.type);
    const start = Math.round((e.frame / FPS) * SR);
    const g = SFX_GAIN[e.type] * (e.gain ?? 1) * (voice ? db(-4) : 1);
    for (let i = 0; i < s.length; i++) {
      const k = start + i;
      if (k >= 0 && k < n) fx[k] += s[i] * g;
    }
  }

  // trilha: ~18 dB abaixo da voz quando há narração
  const [mL, mR] = trilha ? trackFromFile(trilha, seconds) : music(seconds, v.bpm, v.musicKey ?? 0);
  const musicTarget = voice ? db(-16 - 18) : db(-21);
  const mg = musicTarget / Math.max(1e-6, rms(mL));

  const soft = (x: number) => Math.tanh(x * 1.1) / Math.tanh(1.1);
  const mixL = new Float32Array(n), mixR = new Float32Array(n), dryL = new Float32Array(n), dryR = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const vo = voice && i < voice.length ? voice[i] : 0;
    const base = vo + fx[i];
    dryL[i] = soft(base);
    dryR[i] = soft(base);
    mixL[i] = soft(base + mL[i] * mg);
    mixR[i] = soft(base + mR[i] * mg);
  }
  writeWav(P('public/generated', `${v.id}-mix.wav`), mixL, mixR);
  writeWav(P('public/generated', `${v.id}-sfx.wav`), dryL, dryR);
  audioReady.push(v.id);
  console.log(`áudio ok: ${v.id} (${seconds.toFixed(1)} s${voice ? ', com narração' : ', sem narração'}${trilha ? ', trilha do arquivo' : ', trilha sintetizada'})`);
}

// logo
const logo = P('assets/logo-lenari.png');
const hasLogo = fs.existsSync(logo);
if (hasLogo) fs.copyFileSync(logo, P('public/logo-lenari.png'));

fs.writeFileSync(
  P('src/generated/assets.ts'),
  `// Gerado por scripts/build-assets.ts — não edite à mão.\nexport const HAS_LOGO = ${hasLogo};\nexport const AUDIO_MIX: string[] = ${JSON.stringify(audioReady)};\n`,
);
fs.writeFileSync(
  P('src/generated/timings.ts'),
  `// Gerado por scripts/build-assets.ts — não edite à mão.\nimport type { WordTiming } from '../lib/timeline';\nexport const TIMINGS: Record<string, WordTiming[]> = ${JSON.stringify(timings)};\n`,
);
console.log(`logo: ${hasLogo ? 'assets/logo-lenari.png' : 'marca provisória (coloque assets/logo-lenari.png)'}`);
