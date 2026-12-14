# Lenari Studio · vídeos motion (TikTok / Reels)

Seis vídeos verticais de texto cinético + ícones + mockups de interface, feitos em **Remotion** (React + TypeScript).
Formato: 1080x1920, 30 fps, H.264 + AAC, 20 a 40 s.

```
out/
  01-postar-sem-estrategia.mp4 … 06-agenda-de-janeiro.mp4      versão completa (efeitos + trilha)
  sem-trilha/01-…-sem-trilha.mp4                                só efeitos (e narração, se houver), pra usar um som em alta no app
```

## Começo rápido

```bash
npm install
npm run studio        # abre o editor visual do Remotion no navegador
npm run render        # gera o áudio e renderiza todos os vídeos em out/
npm run render -- 03  # renderiza só os vídeos cujo nome começa com "03"
npm run stills        # gera folhas de conferência em stills/ (momento mais cheio de cada cena)
npm run durations     # mostra a duração de cada vídeo (precisa ficar entre 20 e 40 s)
```

## Criar um vídeo novo (só editando dados)

1. Copie um arquivo de `videos/` (por exemplo `videos/03-erros-na-bio.ts`) para `videos/07-meu-video.ts`.
2. Troque o `id` (vira o nome do arquivo final) e edite as cenas:

```ts
const video: VideoSpec = {
  id: '07-meu-video',
  title: 'Meu vídeo',
  bpm: 112,            // batida da trilha
  musicKey: 0,         // tom da trilha (semitons)
  scenes: [
    // Título de impacto (Anton, caixa alta, centralizado)
    { text: 'Seu perfil *vende*?', impact: true },
    // Texto em cima + elemento de interface embaixo
    { text: 'Comece pela *bio*.', element: { type: 'bio', state: 'intro' } },
    // Ícones que aparecem no tempo de palavras específicas (atWord = índice da palavra, começando em 0)
    { text: 'Foto, texto e link.', element: { type: 'icons', items: [
      { icon: 'image', label: 'Foto', atWord: 0 },
      { icon: 'text', label: 'Texto', atWord: 1 },
      { icon: 'link', label: 'Link', atWord: 3 },
    ] } },
  ],
  endCard: { cta: 'Comenta BIO', sub: 'e receba um modelo', icon: 'chat' },
};
export default video;
```

3. Registre o arquivo em `videos/index.ts`.
4. Rode `npm run durations` (confira 20–40 s), `npm run stills` (confira o visual) e `npm run render -- 07`.

### Regras do texto

- **Destaque**: coloque a palavra (ou o trecho) entre `*asteriscos*`. Pode haver mais de um destaque por cena.
- **Estilo do destaque**: padrão automático (caixa gradiente no escuro, marca-texto no claro, cor gradiente nos títulos de impacto). Para forçar: `highlight: 'box' | 'marker' | 'color'`.
- **Fundo**: alterna escuro/claro sozinho. Para forçar: `bg: 'dark' | 'light'`.
- **Duração da cena**: tempo de leitura (0,35 s por palavra + 1 s, mínimo 2,2 s). Some tempo com `hold: 0.5` (segundos).
- **Posição**: com elemento, o texto fica em cima (`layout: 'textTop'`); sem elemento, centralizado. Também existe `textBottom`.
- Frase longa (mais de ~9 palavras)? Divida em duas cenas: o corte a cada 2–3 s prende mais.

### Elementos disponíveis (`element.type`)

| tipo | para quê | campos principais |
|---|---|---|
| `icons` | 1–3 ícones que surgem com pop | `items: [{ icon, label, atWord, tone: 'brand'/'good'/'bad' }]`, `big` |
| `phoneFeed` | celular com feed rolando | — |
| `notification` | card de notificação | `title`, `body`, `variant: 'success'/'empty'/'info'`, `inPhone`, `atWord` |
| `chat` | balões de mensagem | `messages: [{ from: 'client'/'me', text, atWord }]`, `header` |
| `funnel` | funil de etapas | `steps`, `broken` |
| `map` | mapa com pin | `label` |
| `checklist` | lista com checks | `title`, `items: [{ text, checked, atWord }]` |
| `cta` | botão com toque ("link do perfil") | `label`, `icon`, `caption`, `pressAtWord` |
| `approval` | post com botão Aprovar → Aprovado | `label`, `pressAtWord` |
| `calendar` | mês | `month` (0 = jan), `year`, `mode: 'fill'/'flip'/'open'/'empty'`, `marks`, `flipToMonth`, `badge` |
| `week` | semana com dias marcados | `marks` (0 = seg), `crossAll`, `label` |
| `profile` | perfil genérico com data do último post | `handle`, `lastPost`, `stale` |
| `compare` | dois perfis lado a lado | `left`, `right` (`{ title, sub, good }`) |
| `bio` | bio de exemplo | `state: 'intro'/'err1'/'err2'/'err3'/'fixed'` |
| `stopwatch` | cronômetro | `minutes`, `label` |
| `clock` | relógio girando | `fast` |
| `search` | barra de busca digitando | `query` |
| `postCards` | 3 cards de post | `cards: [{ label, icon, atWord }]` |
| `closedSign` | placa "FECHADO" | — |

Ícones (todos próprios, em linha): `money trash image text video chat x check send store search clock stopwatch calendar user link linkBroken warning bolt eye heart pen megaphone cart target arrowRight sparkle bookmark share lightbulb mic pin`.

## Logo, narração e trilha

- **Logo**: coloque `assets/logo-lenari.png` (PNG transparente). Sem ele, os vídeos usam uma marca provisória em texto. O `npm run render` copia o logo automaticamente.
- **Narração atual**: os 6 vídeos estão narrados com a voz *Celina* (ElevenLabs, modelo eleven_v4, pt-BR). Os arquivos estão em `audio/<id>.mp3` e os tempos por palavra em `audio/<id>.timings.json`. Para usar outra voz ou a sua, substitua o arquivo e rode `npm run transcribe` e `npm run render`. Se mudar o texto de uma cena, regrave a narração dela também.
- **Narração própria**: grave cada vídeo e salve como `audio/<id>.m4a` (ex.: `audio/01-postar-sem-estrategia.m4a`). Fale exatamente o texto das cenas, na ordem. Depois:
  ```bash
  pip install faster-whisper
  npm run transcribe   # gera audio/<id>.timings.json com o tempo de cada palavra (Whisper local, pt)
  npm run render
  ```
  Com a transcrição, cada palavra entra no momento em que é falada e cada cena dura o tempo da fala. A voz é normalizada e a trilha fica ~18 dB abaixo.
- **Trilha**: por padrão é uma batida eletrônica sintetizada no código (`scripts/build-assets.ts`, varia com `bpm` e `musicKey`). Para usar uma faixa livre de direitos, coloque `audio/trilha.mp3`.
- **Efeitos** (whoosh, pop, clique, notificação, tick, ding) são sintetizados e disparados no mesmo quadro da animação, pela linha do tempo em `src/lib/timeline.ts`.

## Estrutura

```
videos/                 dados de cada vídeo (o que você edita)
  types.ts              tipos das cenas e elementos
src/
  lib/timeline.ts       linha do tempo pura: tempo das palavras, cenas e efeitos sonoros
  VideoComposition.tsx  monta as cenas de um vídeo
  components/
    KineticText.tsx     texto cinético com destaque
    Scene.tsx           fundo, câmera, granulação, brilho, flare e Transition (whoosh visual)
    EndCard.tsx         cartão final
    PhoneMockup.tsx  NotificationCard.tsx  ChatBubble.tsx  ProgressFunnel.tsx  MapPin.tsx
    ChecklistCard.tsx  CtaButton.tsx  Extras.tsx (calendário, semana, perfil, bio, cronômetro…)
    ui.tsx              IconPop, Tilt (inclinação 3D), Cursor
    icons.tsx           ícones SVG próprios
  brand.ts              cores, fontes e zonas seguras
scripts/
  build-assets.ts       logo + transcrições + áudio (trilha e efeitos)
  render-all.ts         renderiza out/ e out/sem-trilha/
  stills.ts             folhas de conferência
  transcribe.py         Whisper local → tempos por palavra
  analisar-referencias.sh  folhas de contato e cortes dos vídeos de referência
```

## Regras que o layout já respeita

- Zona segura: conteúdo entre y=220 e y=1450 e fora dos 140 px da direita, já contando o zoom de câmera de 108 %.
- Texto principal de 64 px ou mais; texto de apoio de 44 px ou mais.
- Sem marcas de terceiros: celular, apps e ícones são genéricos. A bio e o perfil de exemplo usam "Seu Negócio" / `@seunegocio`.
