// Gera stills no momento mais "cheio" de cada cena (fim da entrada das palavras/elementos)
// e monta uma folha de contato por vídeo em stills/.
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { videos } from '../videos';
import { buildTimeline } from '../src/lib/timeline';

const BROWSER = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const only = process.argv[2];

(async () => {
  const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
  fs.mkdirSync('stills', { recursive: true });
  for (const v of videos) {
    if (only && !v.id.startsWith(only)) continue;
    const tl = buildTimeline(v);
    const comp = await selectComposition({ serveUrl, id: `v${v.id}`, browserExecutable: fs.existsSync(BROWSER) ? BROWSER : null });
    const frames = [...tl.scenes.map((s) => s.from + Math.max(s.dur - 10, Math.floor(s.dur * 0.8))), tl.end.from + tl.end.dur - 10];
    const files: string[] = [];
    for (const [i, fr] of frames.entries()) {
      const out = `stills/${v.id}-${String(i).padStart(2, '0')}.png`;
      await renderStill({ serveUrl, composition: comp, frame: fr, output: out, scale: 0.5, browserExecutable: fs.existsSync(BROWSER) ? BROWSER : null });
      files.push(out);
    }
    const cols = 6;
    execSync(`ffmpeg -y -loglevel error ${files.map((f) => `-i ${f}`).join(' ')} -filter_complex "${files.map((_, i) => `[${i}]`).join('')}xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % cols) * 540}_${Math.floor(i / cols) * 960}`).join('|')}:fill=gray[o]" -map "[o]" stills/${v.id}-sheet.jpg`);
    files.forEach((f) => fs.unlinkSync(f));
    console.log('ok', v.id);
  }
})();
