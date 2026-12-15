import type { IconName } from '../videos/types';

/**
 * Uma tela de story (1080x1920). Texto com *palavra* = destaque em gradiente.
 * Zonas seguras do story: nada importante acima de y=250 nem abaixo de y=1580.
 */
export type StoryFrame =
  | { type: 'cover'; kicker?: string; title: string; sub?: string; icon?: IconName; bg?: 'dark' | 'light' }
  | { type: 'tip'; n?: number; title: string; body: string; icon?: IconName; bg?: 'dark' | 'light' }
  | { type: 'list'; title: string; items: string[]; good?: boolean; bg?: 'dark' | 'light' }
  | { type: 'myth'; myth: string; truth: string; bg?: 'dark' | 'light' }
  /** Deixa espaço livre (y 1080–1480) para colar a figurinha de enquete do Instagram. */
  | { type: 'poll'; question: string; options: [string, string]; bg?: 'dark' | 'light' }
  /** Deixa espaço livre para a figurinha de caixinha de perguntas. */
  | { type: 'question'; title: string; prompt: string; bg?: 'dark' | 'light' }
  | { type: 'cta'; title: string; action: string; sub?: string; bg?: 'dark' | 'light' };

export interface StorySet {
  /** AAAA-MM-DD */
  date: string;
  /** Tema do dia (uma frase). */
  theme: string;
  /** Pilar: dica | erro-comum | bastidor | mito | pergunta | oferta */
  pillar: string;
  /** Texto do rascunho no Buffer (o que fazer com cada tela, figurinhas a colar). */
  notes: string;
  frames: StoryFrame[];
}
