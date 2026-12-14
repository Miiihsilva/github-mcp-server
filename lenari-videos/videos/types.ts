// Tipos do arquivo de dados de cada vídeo.
// Para criar um vídeo novo, copie um arquivo de videos/ e edite só os dados.

export type Bg = 'dark' | 'light';

/** Estilo do destaque das palavras entre *asteriscos*. */
export type HighlightStyle = 'box' | 'marker' | 'color';

export type IconName =
  | 'money' | 'trash' | 'image' | 'text' | 'video' | 'chat' | 'x' | 'check'
  | 'send' | 'store' | 'search' | 'clock' | 'stopwatch' | 'calendar' | 'user'
  | 'link' | 'linkBroken' | 'warning' | 'bolt' | 'eye' | 'heart' | 'pen'
  | 'megaphone' | 'cart' | 'target' | 'arrowRight' | 'sparkle' | 'bookmark'
  | 'share' | 'lightbulb' | 'mic' | 'pin';

/**
 * Elementos de interface. Os campos `atWord` usam o índice da palavra da
 * cena (0 = primeira palavra) para sincronizar a animação com a fala.
 */
export type ElementSpec =
  | { type: 'icons'; items: { icon: IconName; label?: string; atWord?: number; tone?: 'good' | 'bad' | 'brand' }[]; big?: boolean }
  | { type: 'phoneFeed'; caption?: string }
  | { type: 'notification'; title: string; body?: string; variant?: 'success' | 'empty' | 'info'; atWord?: number; inPhone?: boolean }
  | { type: 'chat'; messages: { from: 'client' | 'me'; text: string; atWord?: number }[]; header?: string }
  | { type: 'funnel'; steps: string[]; broken?: boolean }
  | { type: 'map'; label: string }
  | { type: 'checklist'; title?: string; items: { text: string; checked?: boolean; atWord?: number }[] }
  | { type: 'cta'; label: string; icon?: IconName; pressAtWord?: number; caption?: string }
  | { type: 'calendar'; month: number; year: number; mode: 'fill' | 'flip' | 'open' | 'empty'; marks?: number[]; flipToMonth?: number; flipAtWord?: number; badge?: string }
  | { type: 'week'; marks: number[]; crossAll?: boolean; label?: string }
  | { type: 'profile'; handle: string; lastPost: string; stale?: boolean }
  | { type: 'compare'; left: { title: string; sub: string; good?: boolean }; right: { title: string; sub: string; good?: boolean } }
  | { type: 'bio'; state: 'intro' | 'err1' | 'err2' | 'err3' | 'fixed' }
  | { type: 'stopwatch'; minutes: number; label: string }
  | { type: 'clock'; fast?: boolean }
  | { type: 'search'; query: string }
  | { type: 'postCards'; cards: { label: string; icon: IconName; atWord?: number }[] }
  | { type: 'closedSign' }
  | { type: 'approval'; label: string; pressAtWord?: number };

export interface SceneSpec {
  /** Texto falado e mostrado. Use *asteriscos* para a palavra de destaque. */
  text: string;
  bg?: Bg; // se omitido, alterna escuro/claro
  highlight?: HighlightStyle; // padrão: 'box' no escuro, 'marker' no claro
  /** Título de impacto: Anton, caixa alta, grande. */
  impact?: boolean;
  layout?: 'textTop' | 'textBottom' | 'center';
  element?: ElementSpec;
  /** Segundos extras além do tempo de leitura. */
  hold?: number;
}

export interface VideoSpec {
  id: string; // ex.: '01-postar-sem-estrategia' (vira o nome do arquivo)
  title: string;
  scenes: SceneSpec[];
  endCard: { cta: string; sub?: string; icon?: IconName };
  /** Batida da trilha sintetizada. */
  bpm?: number;
  musicKey?: number; // semitons de transposição
}
