import type { VideoSpec } from './types';

const video: VideoSpec = {
  id: '04-planejamento-do-mes',
  title: 'Como eu planejo o mês de um cliente',
  bpm: 110,
  musicKey: 3,
  scenes: [
    { text: 'Como eu planejo o *mês* de um cliente', element: { type: 'calendar', month: 0, year: 2027, mode: 'fill', marks: [4, 6, 8, 11, 13, 15, 18, 20, 22, 25, 27, 29] } },
    { text: '*Análise*:', impact: true },
    { text: 'perfil, concorrência e o que o cliente mais pergunta.', element: { type: 'checklist', title: 'Análise', items: [{ text: 'Perfil', checked: true, atWord: 0 }, { text: 'Concorrência', checked: true, atWord: 1 }, { text: 'O que o cliente mais pergunta', checked: true, atWord: 6 }] } },
    { text: '*Temas*:', impact: true },
    { text: 'um post que *ensina*, um que *conecta*, um que *vende*.', element: { type: 'postCards', cards: [{ label: 'Ensina', icon: 'lightbulb', atWord: 3 }, { label: 'Conecta', icon: 'heart', atWord: 6 }, { label: 'Vende', icon: 'cart', atWord: 9 }] } },
    { text: '*Criação*:', impact: true },
    { text: 'arte, roteiro e legenda.', element: { type: 'icons', items: [{ icon: 'image', label: 'Arte', atWord: 0 }, { icon: 'pen', label: 'Roteiro', atWord: 1 }, { icon: 'text', label: 'Legenda', atWord: 3 }] }, hold: 0.3 },
    { text: '*Aprovação*:', impact: true },
    { text: 'nada vai pro ar *sem o cliente aprovar*.', element: { type: 'approval', label: 'Aprovado', pressAtWord: 7 } },
    { text: 'Quer que eu olhe o seu perfil?', element: { type: 'search', query: '@seunegocio' } },
    { text: '*Análise gratuita* no link do perfil.', element: { type: 'cta', label: 'Análise gratuita', icon: 'arrowRight', caption: 'Link do perfil' } },
  ],
  endCard: { cta: 'Análise gratuita', sub: 'no link do perfil', icon: 'search' },
};
export default video;
