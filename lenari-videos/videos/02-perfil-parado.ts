import type { VideoSpec } from './types';

const video: VideoSpec = {
  id: '02-perfil-parado',
  title: 'Perfil parado',
  bpm: 108,
  musicKey: 2,
  scenes: [
    { text: 'Seu último post foi há *3 meses*?', element: { type: 'profile', handle: '@seunegocio', lastPost: 'há 3 meses', stale: true } },
    { text: 'Seu cliente acha que você *fechou*.', element: { type: 'closedSign' } },
    { text: 'Antes de comprar, ele *entra no seu perfil*.', element: { type: 'search', query: '@seunegocio' } },
    { text: 'Perfil parado?', impact: true },
    { text: 'Ele vai pro *concorrente* que postou ontem.', element: { type: 'compare', left: { title: 'Seu perfil', sub: 'Último post: há 3 meses' }, right: { title: 'Concorrente', sub: 'Último post: ontem', good: true } } },
    { text: 'Você não precisa postar todo dia.', element: { type: 'week', marks: [0, 1, 2, 3, 4, 5, 6], crossAll: true, label: 'Todo dia' } },
    { text: 'Precisa de *constância*: 3 posts por semana, sempre.', element: { type: 'week', marks: [0, 2, 4], label: '3 posts por semana' } },
    { text: 'Comenta *PLANO* e receba um plano de 30 dias.', element: { type: 'chat', header: 'Comentários', messages: [{ from: 'client', text: 'PLANO', atWord: 1 }, { from: 'me', text: 'Plano de 30 dias enviado!', atWord: 5 }] } },
  ],
  endCard: { cta: 'Comenta PLANO', sub: 'e receba um plano de 30 dias', icon: 'chat' },
};
export default video;
