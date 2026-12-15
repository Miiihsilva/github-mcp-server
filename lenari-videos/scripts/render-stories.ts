// Renderiza os stories de um dia: stories/AAAA-MM-DD.json -> out/stories/AAAA-MM-DD/01.png ...
// Uso: npx tsx scripts/render-stories.ts 2026-12-15
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import type { StorySet } from '../stories/types';

const BROWSER = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browserExecutable = fs.existsSync(BROWSER) ? BROWSER : null;

(async () => {
  const date = process.argv[2];
  if (!date) throw new Error('Informe a data: AAAA-MM-DD');
  const set: StorySet = JSON.parse(fs.readFileSync(`stories/${date}.json`, 'utf8'));
  if (set.frames.length < 3 || set.frames.length > 5) throw new Error('Use de 3 a 5 telas');
  const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
  const dir = `out/stories/${date}`;
  fs.mkdirSync(dir, { recursive: true });
  for (const [i, frame] of set.frames.entries()) {
    const inputProps = { frame, index: i + 1, total: set.frames.length };
    const composition = await selectComposition({ serveUrl, id: 'story', inputProps, browserExecutable });
    const output = `${dir}/${String(i + 1).padStart(2, '0')}.png`;
    await renderStill({ serveUrl, composition, inputProps, output, imageFormat: 'png', browserExecutable });
    console.log('ok', output);
  }
})();
