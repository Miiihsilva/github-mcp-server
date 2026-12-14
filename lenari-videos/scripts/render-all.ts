// Renderiza todos os vídeos (ou os que começam com o prefixo passado):
//   out/<id>.mp4                       versão completa (narração/efeitos + trilha)
//   out/sem-trilha/<id>-sem-trilha.mp4 mesma imagem, sem a trilha
// Uso: npx tsx scripts/render-all.ts [prefixo]
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { videos } from '../videos';

const BROWSER = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browserExecutable = fs.existsSync(BROWSER) ? BROWSER : null;
const only = process.argv[2];

(async () => {
  const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
  fs.mkdirSync('out/sem-trilha', { recursive: true });
  for (const v of videos) {
    if (only && !v.id.startsWith(only)) continue;
    const composition = await selectComposition({ serveUrl, id: `v${v.id}`, browserExecutable });
    const out = `out/${v.id}.mp4`;
    const t0 = Date.now();
    let last = -1;
    await renderMedia({
      serveUrl,
      composition,
      codec: 'h264',
      audioCodec: 'aac',
      audioBitrate: '192k',
      crf: 18,
      pixelFormat: 'yuv420p',
      imageFormat: 'jpeg',
      jpegQuality: 92,
      outputLocation: out,
      browserExecutable,
      concurrency: 4,
      onProgress: ({ progress }) => {
        const p = Math.floor(progress * 10);
        if (p !== last) { last = p; process.stdout.write(`${v.id} ${p * 10}%\r`); }
      },
    });
    // versão sem trilha: mesma imagem, troca só o áudio
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', out, '-i', `public/generated/${v.id}-sfx.wav`, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', `out/sem-trilha/${v.id}-sem-trilha.mp4`]);
    console.log(`ok ${out} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
})();
