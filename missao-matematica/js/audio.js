/**
 * MISSÃO MATEMÁTICA — efeitos sonoros sintetizados (Web Audio API) e leitura
 * em voz alta (Speech Synthesis do próprio navegador). Nenhum arquivo de áudio
 * nem serviço externo é necessário.
 */
(function (root) {
  'use strict';
  const MM = (root.MM = root.MM || {});
  let ctx = null;

  function ac() {
    if (!ctx) {
      const C = root.AudioContext || root.webkitAudioContext;
      if (!C) return null;
      try { ctx = new C(); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  /** Toca uma nota curta e suave. */
  function tone(freq, start, dur, type, vol) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + start;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.18, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }

  const SFX = {
    click: () => tone(660, 0, 0.08, 'triangle', 0.08),
    correct: () => { tone(523, 0, 0.14, 'triangle'); tone(659, 0.09, 0.14, 'triangle'); tone(784, 0.18, 0.28, 'triangle'); },
    wrong: () => { tone(392, 0, 0.18, 'sine', 0.12); tone(330, 0.14, 0.3, 'sine', 0.1); },
    coin: () => { tone(988, 0, 0.08, 'square', 0.05); tone(1319, 0.07, 0.18, 'square', 0.05); },
    medal: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.3, 'triangle', 0.14)); },
    win: () => { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.32, 'triangle', 0.14)); },
    tick: () => tone(880, 0, 0.05, 'sine', 0.05),
    hint: () => { tone(740, 0, 0.12, 'sine', 0.1); tone(988, 0.08, 0.2, 'sine', 0.1); },
  };

  /** Prepara o texto para ser lido em português (símbolos matemáticos por extenso). */
  function forSpeech(t) {
    return String(t).replace(/<[^>]+>/g, ' ')
      .replace(/R\$\s*(-?\d+)/g, '$1 reais').replace(/(\d+)\s*%/g, '$1 por cento')
      .replace(/(\d+)\/(\d+)/g, '$1 sobre $2').replace(/x\/(\d+)/g, 'x sobre $1')
      .replace(/(\d)x\b/g, '$1 xis').replace(/\bx\b/g, 'xis').replace(/m²/g, ' metros quadrados').replace(/²/g, ' ao quadrado')
      .replace(/\(−/g, '(menos ').replace(/−/g, ' menos ').replace(/×/g, ' vezes ').replace(/÷/g, ' dividido por ')
      .replace(/\+/g, ' mais ').replace(/=/g, ' igual a ').replace(/\?(?=[^?]*$)/, '?').replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  MM.Sound = {
    forSpeech,
    play(name) {
      if (!MM.Store.settings().sound) return;
      try { SFX[name] && SFX[name](); } catch (e) { /* som é opcional */ }
    },
    /** Lê um texto em português, se o navegador oferecer voz. */
    speak(text) {
      const s = MM.Store.settings();
      if (!s.sound || !s.voice || !root.speechSynthesis) return;
      try {
        root.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(forSpeech(text));
        u.lang = 'pt-BR'; u.rate = 0.92; u.pitch = 1.1;
        const v = root.speechSynthesis.getVoices().find(x => /pt(-|_)BR/i.test(x.lang)) || root.speechSynthesis.getVoices().find(x => /^pt/i.test(x.lang));
        if (v) u.voice = v;
        root.speechSynthesis.speak(u);
      } catch (e) { /* voz é opcional */ }
    },
    stopSpeech() { try { root.speechSynthesis && root.speechSynthesis.cancel(); } catch (e) {} },
    canSpeak() { return !!root.speechSynthesis; },
  };
})(typeof window !== 'undefined' ? window : globalThis);
