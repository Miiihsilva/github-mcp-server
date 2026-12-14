import type { VideoSpec } from './types';

const video: VideoSpec = {
  id: '05-constancia-1-hora',
  title: 'Constância em 1 hora por semana',
  bpm: 116,
  musicKey: 5,
  scenes: [
    { text: 'Constância em *1 hora por semana*', impact: true },
    { text: 'Você não precisa de *horas por dia*.', element: { type: 'clock', fast: true } },
    { text: '*20 min*: escolha 3 temas.', element: { type: 'stopwatch', minutes: 20, label: 'Escolher 3 temas' }, hold: 0.4 },
    { text: '*30 min*: grave os 3 vídeos.', element: { type: 'stopwatch', minutes: 30, label: 'Gravar 3 vídeos' }, hold: 0.4 },
    { text: '*10 min*: legendas e agenda.', element: { type: 'stopwatch', minutes: 10, label: 'Legendas e agenda' }, hold: 0.4 },
    { text: 'Salva pra fazer no *domingo*.', element: { type: 'checklist', title: 'Domingo', items: [{ text: '20 min: 3 temas', checked: true }, { text: '30 min: 3 vídeos', checked: true }, { text: '10 min: legendas e agenda', checked: true }] }, hold: 0.6 },
  ],
  endCard: { cta: 'Salva pra fazer no domingo', icon: 'bookmark' },
};
export default video;
