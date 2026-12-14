// Linha do tempo pura (sem React): usada pela composição e pelo gerador de áudio,
// então som e imagem sempre ficam no mesmo quadro.
import type { ElementSpec, SceneSpec, VideoSpec, Bg } from '../../videos/types';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const WORD_GAP = 0.15; // s entre palavras (sem narração)
export const WORD_LEAD = 0.22; // s até a 1ª palavra entrar
export const SEC_PER_WORD = 0.35;
export const SCENE_BASE = 1.0;
export const MIN_SCENE = 2.2;
export const END_CARD = 4.0;

export type SfxType = 'whoosh' | 'pop' | 'click' | 'notif' | 'tick' | 'ding' | 'swoosh';

export interface WordT {
  text: string;
  frame: number; // quadro local (dentro da cena)
  hl: number | null; // id do grupo de destaque
}

export interface Cue {
  frame: number;
  sfx?: SfxType;
}

export interface SceneT {
  index: number;
  from: number;
  dur: number;
  bg: Bg;
  spec: SceneSpec;
  words: WordT[];
  cues: Cue[];
}

export interface SfxEvent {
  frame: number;
  type: SfxType;
  gain?: number;
}

export interface Timeline {
  scenes: SceneT[];
  end: { from: number; dur: number };
  total: number;
  sfx: SfxEvent[];
  narrated: boolean;
}

/** Narração transcrita (Whisper): palavras com início/fim em segundos. */
export interface WordTiming {
  word: string;
  start: number;
  end: number;
}

export function tokenize(text: string): { text: string; hl: number | null }[] {
  const out: { text: string; hl: number | null }[] = [];
  let group = -1;
  let open = false;
  for (const raw of text.split(/\s+/).filter(Boolean)) {
    let t = raw;
    let closeAfter = false;
    // abre destaque: "*palavra" ou "\"*palavra"
    const openIdx = t.indexOf('*');
    if (!open && openIdx !== -1) {
      open = true;
      group++;
      t = t.slice(0, openIdx) + t.slice(openIdx + 1);
    }
    if (open && t.includes('*')) {
      t = t.replace('*', '');
      closeAfter = true;
    }
    out.push({ text: t, hl: open ? group : null });
    if (closeAfter) open = false;
  }
  return out;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '');

const sec = (s: number) => Math.round(s * FPS);

/** Quadro (local) em que a palavra `i` entra; se não existir, usa `fallback`. */
export function wordFrame(words: WordT[], i: number | undefined, fallback: number): number {
  if (i === undefined || !words[i]) return fallback;
  return words[i].frame;
}

/**
 * Pistas (cues) de cada elemento: quadros locais em que algo acontece.
 * O componente lê as mesmas pistas, na mesma ordem descrita aqui.
 */
export function elementCues(el: ElementSpec, words: WordT[], dur: number): Cue[] {
  const appear = 4;
  switch (el.type) {
    case 'icons':
      return el.items.map((it, i) => ({ frame: wordFrame(words, it.atWord, appear + i * 9), sfx: 'pop' }));
    case 'checklist': {
      const cues: Cue[] = [{ frame: appear, sfx: 'pop' }];
      el.items.forEach((it, i) => {
        const f = wordFrame(words, it.atWord, 12 + i * 14);
        cues.push({ frame: f }); // item entra
        cues.push({ frame: f + 9, sfx: it.checked ? 'tick' : undefined }); // check
      });
      return cues;
    }
    case 'notification': {
      const f = wordFrame(words, el.atWord, 10);
      return [{ frame: el.inPhone ? appear : f, sfx: el.inPhone ? 'pop' : undefined }, { frame: f, sfx: el.variant === 'empty' ? 'tick' : 'notif' }];
    }
    case 'chat':
      return el.messages.map((m, i) => ({ frame: wordFrame(words, m.atWord, 8 + i * 20), sfx: m.from === 'client' ? 'notif' : 'pop' }));
    case 'cta': {
      const press = el.pressAtWord !== undefined ? wordFrame(words, el.pressAtWord, dur - 26) : Math.max(appear + 24, dur - 26);
      return [{ frame: appear, sfx: 'pop' }, { frame: press, sfx: 'click' }];
    }
    case 'approval': {
      const press = el.pressAtWord !== undefined ? wordFrame(words, el.pressAtWord, dur - 30) : Math.max(appear + 24, dur - 30);
      return [{ frame: appear, sfx: 'pop' }, { frame: press, sfx: 'click' }, { frame: press + 8, sfx: 'notif' }];
    }
    case 'calendar': {
      const cues: Cue[] = [{ frame: appear, sfx: 'pop' }];
      if (el.mode === 'fill' || el.mode === 'open') (el.marks ?? []).forEach((_, i) => cues.push({ frame: 14 + i * 4, sfx: i % 2 === 0 ? 'tick' : undefined }));
      if (el.mode === 'flip') cues.push({ frame: wordFrame(words, el.flipAtWord, Math.round(dur * 0.45)), sfx: 'swoosh' });
      return cues;
    }
    case 'week': {
      const cues: Cue[] = [{ frame: appear, sfx: 'pop' }];
      el.marks.forEach((_, i) => cues.push({ frame: 16 + i * 10, sfx: 'tick' }));
      return cues;
    }
    case 'stopwatch':
      return [{ frame: appear, sfx: 'pop' }, { frame: Math.max(appear + 30, dur - 16), sfx: 'ding' }];
    case 'search':
      return [{ frame: appear, sfx: 'pop' }, { frame: dur - 22, sfx: 'click' }];
    case 'postCards':
      return el.cards.map((c, i) => ({ frame: wordFrame(words, c.atWord, appear + i * 10), sfx: 'pop' }));
    case 'compare':
      return [{ frame: appear, sfx: 'pop' }, { frame: appear + 14, sfx: 'pop' }];
    case 'bio':
      return [{ frame: appear, sfx: el.state === 'intro' ? 'pop' : undefined }, { frame: 18, sfx: el.state === 'fixed' ? 'tick' : el.state === 'intro' ? undefined : 'pop' }];
    case 'profile':
      return [{ frame: appear, sfx: 'pop' }, { frame: 22, sfx: 'tick' }];
    default:
      return [{ frame: appear, sfx: 'pop' }];
  }
}

export function sceneSeconds(nWords: number, hold = 0) {
  return Math.max(MIN_SCENE, SEC_PER_WORD * nWords + SCENE_BASE) + hold;
}

export function buildTimeline(spec: VideoSpec, timings?: WordTiming[] | null): Timeline {
  const tokenized = spec.scenes.map((s) => tokenize(s.text));
  const scenes: SceneT[] = [];

  // Tempos absolutos (em s) de cada palavra, quando há narração.
  let absWordTimes: number[][] | null = null;
  if (timings && timings.length) {
    absWordTimes = [];
    let p = 0;
    for (const toks of tokenized) {
      const row: number[] = [];
      for (const tk of toks) {
        const target = norm(tk.text);
        let found = -1;
        for (let k = p; k < Math.min(p + 4, timings.length); k++) {
          if (norm(timings[k].word) === target) {
            found = k;
            break;
          }
        }
        const k = found !== -1 ? found : Math.min(p, timings.length - 1);
        row.push(timings[k].start);
        p = Math.min(k + 1, timings.length - 1);
      }
      // O Whisper costuma adiantar palavras curtas depois de pausa ("…e ninguém"):
      // a 1ª palavra nunca começa mais de 0,3 s antes da 2ª.
      if (row.length > 1) row[0] = Math.max(row[0], row[1] - 0.3);
      absWordTimes.push(row);
    }
  }

  let cursor = 0;
  spec.scenes.forEach((s, i) => {
    const toks = tokenized[i];
    let from: number;
    let dur: number;
    let words: WordT[];
    if (absWordTimes) {
      const start = i === 0 ? 0 : sec(absWordTimes[i][0] - 0.12);
      const next = i + 1 < spec.scenes.length ? sec(absWordTimes[i + 1][0] - 0.12) : sec(timings![timings!.length - 1].end + 0.8 + (s.hold ?? 0));
      from = start;
      dur = Math.max(next - start, 12);
      words = toks.map((tk, w) => ({ ...tk, frame: Math.max(0, sec(absWordTimes![i][w]) - start - 2) }));
    } else {
      from = cursor;
      dur = sec(sceneSeconds(toks.length, s.hold));
      words = toks.map((tk, w) => ({ ...tk, frame: sec(WORD_LEAD + w * WORD_GAP) }));
    }
    cursor = from + dur;
    const bg: Bg = s.bg ?? (i % 2 === 0 ? 'dark' : 'light');
    const cues = s.element ? elementCues(s.element, words, dur) : [];
    scenes.push({ index: i, from, dur, bg, spec: s, words, cues });
  });

  const endFrom = cursor;
  // Cartão final de pelo menos END_CARD s; estica se o vídeo ficaria com menos de 20,5 s.
  const endDur = Math.max(sec(END_CARD), sec(20.5) - endFrom);
  const total = endFrom + endDur;

  const sfx: SfxEvent[] = [];
  scenes.forEach((sc) => {
    if (sc.index > 0) sfx.push({ frame: sc.from - 3, type: 'whoosh' });
    sc.cues.forEach((c) => c.sfx && c.frame < sc.dur - 2 && sfx.push({ frame: sc.from + c.frame, type: c.sfx }));
  });
  sfx.push({ frame: endFrom - 3, type: 'whoosh' });
  sfx.push({ frame: endFrom + 8, type: 'pop', gain: 1.2 });
  sfx.push({ frame: endFrom + 30, type: 'pop', gain: 0.8 });
  sfx.push({ frame: endFrom + 42, type: 'click', gain: 0.9 });

  return { scenes, end: { from: endFrom, dur: endDur }, total, sfx, narrated: !!absWordTimes };
}
