import type { VideoSpec } from './types';

const video: VideoSpec = {
  id: '06-agenda-de-janeiro',
  title: 'Agenda de janeiro aberta',
  bpm: 110,
  musicKey: 1,
  scenes: [
    { text: 'Todo ano a mesma promessa:', impact: true },
    { text: '"em janeiro eu *organizo* meu Instagram".', element: { type: 'calendar', month: 0, year: 2027, mode: 'empty' } },
    { text: 'E fevereiro chega com o perfil *igual*.', element: { type: 'calendar', month: 0, year: 2027, mode: 'flip', flipToMonth: 1, flipAtWord: 1 } },
    { text: 'Esse ano pode ser *diferente*.', impact: true },
    { text: 'Eu planejo, crio e acompanho', element: { type: 'icons', items: [{ icon: 'calendar', label: 'Planejo', atWord: 1 }, { icon: 'pen', label: 'Crio', atWord: 2 }, { icon: 'eye', label: 'Acompanho', atWord: 4 }] } },
    { text: 'o Instagram do seu negócio.', element: { type: 'phoneFeed' } },
    { text: 'E você *aprova* tudo antes.', element: { type: 'approval', label: 'Aprovado', pressAtWord: 2 } },
    { text: 'Agenda de janeiro *aberta*.', element: { type: 'calendar', month: 0, year: 2027, mode: 'open', marks: [11, 12, 13, 14, 15, 18, 19, 20], badge: 'Agenda aberta' } },
    { text: 'Análise gratuita no link do perfil.', element: { type: 'cta', label: 'Agendar análise', icon: 'calendar', caption: 'Link do perfil' } },
  ],
  endCard: { cta: 'Agendar análise', sub: 'Análise gratuita no link do perfil', icon: 'calendar' },
};
export default video;
