/**
 * MISSÃO MATEMÁTICA — utilitários compartilhados.
 * Todos os módulos usam o namespace global `MM` (sem ES modules, para que o
 * jogo funcione abrindo o index.html direto do disco, via file://).
 */
(function (root) {
  'use strict';
  const MM = (root.MM = root.MM || {});

  const U = {
    /** Inteiro aleatório entre a e b (inclusive). */
    ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); },
    /** Elemento aleatório de uma lista. */
    pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
    /** Embaralha (Fisher–Yates) e devolve uma cópia. */
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    chance(p) { return Math.random() < p; },
    clamp(v, a, b) { return Math.max(a, Math.min(b, v)); },
    gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; },
    /** Simplifica uma fração; sinal sempre no numerador. */
    simp(n, d) {
      if (d < 0) { n = -n; d = -d; }
      const g = U.gcd(n, d);
      return [n / g, d / g];
    },
    /** Texto canônico de fração: "3/4" ou "2" quando o denominador é 1. */
    fstr(n, d) { const [a, b] = U.simp(n, d); return b === 1 ? String(a) : a + '/' + b; },
    /** Valor numérico de "3/4" ou "-2". */
    fval(s) {
      s = String(s).replace('−', '-');
      if (s.includes('/')) { const [a, b] = s.split('/').map(Number); return a / b; }
      return Number(s);
    },
    /** Formata número inteiro com sinal de menos tipográfico. */
    n(v) { return v < 0 ? '−' + Math.abs(v) : String(v); },
    /** Número negativo entre parênteses, como se escreve em expressões. */
    np(v) { return v < 0 ? '(−' + Math.abs(v) + ')' : String(v); },
    /** HTML de uma fração empilhada (aceita "n/d" ou inteiro). */
    fhtml(s) {
      s = String(s);
      if (!s.includes('/')) return '<span class="num">' + U.n(Number(s)) + '</span>';
      let [a, b] = s.split('/');
      let neg = '';
      if (a.startsWith('-')) { neg = '−'; a = a.slice(1); }
      return neg + '<span class="fr" aria-label="' + a + ' sobre ' + b + '"><span>' + a + '</span><span>' + b + '</span></span>';
    },
    /** Escapa texto para inserir em HTML. */
    esc(s) {
      return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    },
    $(sel, ctx) { return (ctx || document).querySelector(sel); },
    $$(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); },
    /** Ícone do sprite SVG definido no index.html. */
    icon(id, cls) { return '<svg class="ic ' + (cls || '') + '" aria-hidden="true"><use href="#i-' + id + '"/></svg>'; },
    uid() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); },
  };

  MM.U = U;
})(typeof window !== 'undefined' ? window : globalThis);
