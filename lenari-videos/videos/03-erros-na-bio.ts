import type { VideoSpec } from './types';

const video: VideoSpec = {
  id: '03-erros-na-bio',
  title: '3 erros na bio',
  bpm: 114,
  musicKey: -2,
  scenes: [
    { text: '3 erros na bio que *espantam cliente*.', element: { type: 'bio', state: 'intro' }, hold: 0.5 },
    { text: 'Um: não dizer *o que você faz*.', element: { type: 'bio', state: 'err1' } },
    { text: 'Dois: não ter *chamada*.', element: { type: 'bio', state: 'err2' }, hold: 0.7 },
    { text: 'Três: link que leva a *lugar nenhum*.', element: { type: 'bio', state: 'err3' } },
    { text: 'Salva e arruma sua bio *hoje*.', element: { type: 'bio', state: 'fixed' }, hold: 1.0 },
  ],
  endCard: { cta: 'Salva e arruma sua bio hoje', icon: 'bookmark' },
};
export default video;
