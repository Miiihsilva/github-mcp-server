import type { VideoSpec } from './types';

const video: VideoSpec = {
  id: '01-postar-sem-estrategia',
  title: 'Postar sem estratégia',
  bpm: 112,
  scenes: [
    { text: 'Postar sem estratégia', impact: true },
    { text: 'é jogar *dinheiro fora*.', element: { type: 'icons', big: true, items: [{ icon: 'money', label: 'Dinheiro', atWord: 2, tone: 'bad' }, { icon: 'trash', label: 'Fora', atWord: 3, tone: 'bad' }] } },
    { text: 'Você gasta tempo com arte, legenda e vídeo…', element: { type: 'icons', items: [{ icon: 'image', label: 'Arte', atWord: 4 }, { icon: 'text', label: 'Legenda', atWord: 5 }, { icon: 'video', label: 'Vídeo', atWord: 7 }] } },
    { text: '…e *ninguém* chama no direct.', element: { type: 'notification', inPhone: true, variant: 'empty', title: 'Nenhuma mensagem nova', body: 'Caixa de entrada vazia', atWord: 1 } },
    { text: 'Cada post fala de uma coisa…', element: { type: 'phoneFeed' } },
    { text: '…e *nenhum* leva pra compra.', element: { type: 'funnel', steps: ['Post', 'Interesse', 'Compra'], broken: true } },
    { text: 'Antes de postar, responda:', impact: true },
    { text: '*pra quem* é esse post?', element: { type: 'checklist', title: 'Antes de postar', items: [{ text: 'Pra quem é esse post?', checked: true, atWord: 1 }] } },
    { text: 'E o que a pessoa *faz depois*?', element: { type: 'checklist', title: 'Antes de postar', items: [{ text: 'Pra quem é esse post?', checked: true, atWord: 0 }, { text: 'O que a pessoa faz depois?', checked: true, atWord: 5 }] } },
    { text: 'Não sabe responder? *Não posta.*', impact: true },
    { text: 'Manda pra um amigo que tem negócio.', element: { type: 'chat', header: 'Amigo', messages: [{ from: 'me', text: 'Olha isso, é pra você', atWord: 1 }, { from: 'client', text: 'Preciso ver isso!', atWord: 5 }] } },
  ],
  endCard: { cta: 'Manda pra um amigo que tem negócio', icon: 'share' },
};
export default video;
