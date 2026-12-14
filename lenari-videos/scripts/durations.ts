import { videos } from '../videos';
import { buildTimeline, FPS } from '../src/lib/timeline';
import fs from 'node:fs';
for (const v of videos) {
  const tf = `audio/${v.id}.timings.json`;
  const timings = fs.existsSync(tf) ? JSON.parse(fs.readFileSync(tf, 'utf8')) : null;
  const t = buildTimeline(v, timings);
  const s = (t.total / FPS).toFixed(2);
  const long = t.scenes.filter((x) => x.dur / FPS > 3.6).map((x) => `${x.index}:${(x.dur / FPS).toFixed(1)}s`);
  const ok = t.total / FPS >= 20 && t.total / FPS <= 40 ? 'OK ' : 'FORA';
  console.log(`${ok} ${v.id.padEnd(28)} ${s}s  cenas=${t.scenes.length}  narrado=${t.narrated}  longas=[${long.join(' ')}]`);
}
