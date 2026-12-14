// Imprime o texto de narração de cada vídeo (as cenas em ordem, sem os asteriscos).
import { videos } from '../videos';
for (const v of videos) console.log(`${v.id}\t${v.scenes.map((s) => s.text.replace(/\*/g, '')).join(' ')}`);
