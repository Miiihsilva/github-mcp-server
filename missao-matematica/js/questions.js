/**
 * MISSÃO MATEMÁTICA — banco de desafios.
 *
 * As perguntas são GERADAS (não sorteadas de uma lista fixa), então cada
 * partida é diferente. Cada gerador recebe `lv` (0 → 1, dificuldade que sobe
 * ao longo da missão) e devolve um objeto-base:
 *
 *   { prompt, speak?, visual?, answer, distract[] | options[], kind,
 *     tip, explain, unit?, prefix?, input? }
 *
 * `finalize` transforma o objeto-base em uma pergunta jogável de múltipla
 * escolha ("choice") ou de resposta numérica digitada ("input").
 */
(function (root) {
  'use strict';
  const MM = (root.MM = root.MM || {});
  const U = MM.U;
  const { ri, pick, shuffle, chance } = U;

  /* ---------- vocabulário ---------- */
  const W = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez',
    'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove', 'vinte'];
  const OBJ = [
    { id: 'star', s: 'estrela', p: 'estrelas', f: true },
    { id: 'rocket', s: 'foguete', p: 'foguetes', f: false },
    { id: 'planet', s: 'planeta', p: 'planetas', f: false },
    { id: 'alien', s: 'alienzinho', p: 'alienzinhos', f: false },
    { id: 'moon', s: 'lua', p: 'luas', f: true },
    { id: 'ufo', s: 'disco voador', p: 'discos voadores', f: false },
  ];
  const KIDS = [['Luna', 'ela'], ['Theo', 'ele'], ['Bia', 'ela'], ['Davi', 'ele'], ['Maya', 'ela'],
    ['Leo', 'ele'], ['Iara', 'ela'], ['Caio', 'ele'], ['Nina', 'ela'], ['Rafa', 'ele'], ['Alice', 'ela'], ['Enzo', 'ele']];
  const qt = o => (o.f ? 'Quantas' : 'Quantos');
  const nm = (o, n) => (n === 1 ? o.s : o.p);

  /** Desenha n objetos ilustrados (agrupados de 5 em 5 para facilitar a contagem). */
  function pics(o, n, cls) {
    let h = '<span class="pics ' + (cls || '') + '" role="img" aria-label="' + n + ' ' + nm(o, n) + '">';
    for (let i = 0; i < n; i++) h += '<svg class="pic pic-' + o.id + '" aria-hidden="true"><use href="#i-' + o.id + '"/></svg>';
    return h + '</span>';
  }
  const big = t => '<div class="bigline">' + t + '</div>';
  const seqHtml = arr => '<div class="seq">' + arr.map(v => v === null
    ? '<span class="cell q">?</span>' : '<span class="cell">' + U.n(v) + '</span>').join('') + '</div>';

  /* ---------- distratores ---------- */
  /** Distratores numéricos únicos, próximos da resposta, dentro de [min, max]. */
  function near(ans, mistakes, min, max, spread) {
    min = min === undefined ? -Infinity : min;
    max = max === undefined ? Infinity : max;
    const s = spread || Math.max(2, Math.round(Math.abs(ans) * 0.15));
    const out = [];
    const ok = c => Number.isInteger(c) && c !== ans && c >= min && c <= max && !out.includes(c);
    (mistakes || []).forEach(c => { if (out.length < 3 && ok(c)) out.push(c); });
    const cands = shuffle([ans + 1, ans - 1, ans + 2, ans - 2, ans + s, ans - s, ans + 10, ans - 10]);
    for (const c of cands) { if (out.length >= 3) break; if (ok(c)) out.push(c); }
    for (let t = 0; out.length < 3 && t < 300; t++) { const c = ans + ri(-s - 4, s + 4); if (ok(c)) out.push(c); }
    for (let k = 1; out.length < 3 && k < 1000; k++) { if (ok(ans + k)) out.push(ans + k); else if (ok(ans - k)) out.push(ans - k); }
    return out;
  }
  /** Distratores de fração com VALOR diferente da resposta (e entre si). */
  function fracNear(ansStr, cands, noInt) {
    const av = U.fval(ansStr);
    const out = [], vals = [av];
    const tryAdd = (n, d) => {
      if (out.length >= 3 || !d || n <= 0 || d <= 0) return;
      const s = U.fstr(n, d), v = U.fval(s);
      if (noInt && !s.includes('/')) return;
      if (vals.some(x => Math.abs(x - v) < 1e-9)) return;
      out.push(s); vals.push(v);
    };
    (cands || []).forEach(([n, d]) => tryAdd(n, d));
    const [an, ad] = ansStr.includes('/') ? ansStr.split('/').map(Number) : [Number(ansStr), 1];
    const extra = shuffle([[an + 1, ad], [an - 1, ad], [an, ad + 1], [an + 2, ad], [an * 2, ad + 1], [an + ad, ad], [ad, an + 1]]);
    extra.forEach(([n, d]) => tryAdd(n, d));
    for (let t = 0; out.length < 3 && t < 200; t++) tryAdd(ri(1, 12), ri(2, 12));
    return out;
  }

  /* =====================================================================
   * FASE 1 — PEQUENOS GÊNIOS (4 a 6 anos)
   * ===================================================================*/
  function g1Recognize(lv) {
    const max = lv < 0.4 ? 5 : 10;
    const v = ri(0, 2);
    if (v === 0) {
      const n = ri(1, max);
      return {
        prompt: 'Encontre o número ' + W[n].toUpperCase(), speak: 'Encontre o número ' + W[n],
        answer: n, distract: near(n, [], 0, 10), bigOpts: true,
        tip: 'O número ' + W[n] + ' é esta quantidade:' + pics(OBJ[0], n, 'mini'),
        explain: 'Este é o número ' + n + ' — ' + W[n] + '!',
      };
    }
    if (v === 1) {
      const n = ri(0, max - 1);
      return {
        prompt: 'Que número vem DEPOIS do ' + n + '?', speak: 'Que número vem depois do ' + W[n] + '?',
        visual: seqHtml([n, null]), answer: n + 1, distract: near(n + 1, [n, n - 1], 0, 10), bigOpts: true,
        tip: 'Conte em voz alta: ' + n + '… e o próximo?',
        explain: 'Contando: ' + n + ', ' + (n + 1) + '. Depois do ' + n + ' vem o ' + (n + 1) + '!',
      };
    }
    const n = ri(1, max);
    return {
      prompt: 'Que número vem ANTES do ' + n + '?', speak: 'Que número vem antes do ' + W[n] + '?',
      visual: seqHtml([null, n]), answer: n - 1, distract: near(n - 1, [n + 1, n], 0, 10), bigOpts: true,
      tip: 'Conte desde o zero até chegar no ' + n + '.',
      explain: 'Contando: ' + (n - 1) + ', ' + n + '. Antes do ' + n + ' vem o ' + (n - 1) + '!',
    };
  }

  function g1Count(lv) {
    const n = ri(1, lv < 0.35 ? 5 : lv < 0.7 ? 8 : 10);
    const o = pick(OBJ);
    const seq = Array.from({ length: n }, (_, i) => i + 1).join(', ');
    return {
      prompt: qt(o) + ' ' + o.p + ' você vê?', speak: qt(o) + ' ' + o.p + ' você vê?',
      visual: pics(o, n), answer: n, distract: near(n, [n + 1, n - 1], 1, 10), bigOpts: true,
      tip: 'Toque em cada ' + o.s + ' com o dedo enquanto conta!',
      explain: n === 1 ? 'Só tem 1 ' + o.s + '!' : 'Contando um por um: ' + seq + '. São ' + n + ' ' + o.p + '!',
    };
  }

  function g1Assoc(lv) {
    const o = pick(OBJ);
    const v = ri(0, 2);
    const top = lv < 0.5 ? 6 : 9;
    if (v === 0) {
      const n = ri(1, top);
      const others = near(n, [n + 1, n - 1], 1, top + 1);
      return {
        prompt: 'Qual grupo tem ' + n + ' ' + nm(o, n) + '?', speak: 'Qual grupo tem ' + W[n] + ' ' + nm(o, n) + '?',
        visual: big('<span class="num huge">' + n + '</span>'),
        answer: n, options: shuffle([n].concat(others)).map(c => ({ v: String(c), h: pics(o, c, 'mini'), a: c + ' ' + nm(o, c) })),
        layout: 'pics', tip: 'Conte cada grupo. Qual deles chega até ' + n + '?',
        explain: 'O grupo certo tem ' + n + ' ' + nm(o, n) + ', igual ao número ' + n + '!',
      };
    }
    const counts = shuffle(Array.from({ length: top }, (_, i) => i + 1)).slice(0, 3);
    const more = v === 1;
    const ans = more ? Math.max(...counts) : Math.min(...counts);
    return {
      prompt: 'Qual grupo tem ' + (more ? 'MAIS' : 'MENOS') + ' ' + o.p + '?',
      speak: 'Qual grupo tem ' + (more ? 'mais' : 'menos') + ' ' + o.p + '?',
      answer: ans, options: counts.map(c => ({ v: String(c), h: pics(o, c, 'mini'), a: c + ' ' + nm(o, c) })),
      layout: 'pics', tip: 'Conte os três grupos e compare os números.',
      explain: 'Os grupos têm ' + counts.slice().sort((a, b) => a - b).join(', ') + '. O que tem ' + (more ? 'mais' : 'menos') + ' é o de ' + ans + '!',
    };
  }

  function g1Add(lv) {
    const lim = lv < 0.5 ? 3 : 5;
    const a = ri(1, lim), b = ri(1, lim), s = a + b;
    const o = pick(OBJ);
    if (lv > 0.6 && chance(0.4)) {
      return {
        prompt: 'Havia ' + a + ' ' + nm(o, a) + '. Chegaram mais ' + b + '. ' + qt(o) + ' ' + o.p + ' temos agora?',
        speak: 'Havia ' + W[a] + ' ' + nm(o, a) + '. Chegaram mais ' + W[b] + '. ' + qt(o) + ' ' + o.p + ' temos agora?',
        visual: '<div class="sum">' + pics(o, a) + '<b class="op">+</b>' + pics(o, b) + '</div>',
        answer: s, distract: near(s, [s - 1, s + 1, a], 1, 10), bigOpts: true,
        tip: 'Junte os dois grupos e conte todos.', explain: a + ' + ' + b + ' = ' + s + '. Agora temos ' + s + ' ' + o.p + '!',
      };
    }
    return {
      prompt: 'Quanto é ' + a + ' + ' + b + '?', speak: 'Quanto é ' + W[a] + ' mais ' + W[b] + '?',
      visual: '<div class="sum">' + pics(o, a) + '<b class="op">+</b>' + pics(o, b) + '</div>',
      answer: s, distract: near(s, [s - 1, s + 1], 1, 10), bigOpts: true,
      tip: 'Junte tudo e conte desde o começo!',
      explain: a + ' + ' + b + ' = ' + s + '. Juntando ' + a + ' e ' + b + ', ficamos com ' + s + ' ' + o.p + '!',
    };
  }

  /* =====================================================================
   * FASE 2 — EXPLORADORES (7 a 9 anos)
   * ===================================================================*/
  function g2Add(lv) {
    if (lv > 0.5 && chance(0.25)) {
      const a = ri(3, 9), b = ri(3, 9), c = ri(2, 9), s = a + b + c;
      return {
        prompt: 'Quanto é ' + a + ' + ' + b + ' + ' + c + '?', answer: s, distract: near(s, [s - 1, s + 1, s + 10], 0), input: true,
        tip: 'Some dois números primeiro, depois some o terceiro.', explain: a + ' + ' + b + ' = ' + (a + b) + ', e ' + (a + b) + ' + ' + c + ' = ' + s + '.',
      };
    }
    const top = lv < 0.35 ? 50 : lv < 0.7 ? 100 : 200;
    const a = ri(10, Math.floor(top * 0.7));
    const b = ri(lv < 0.35 ? 2 : 10, Math.max(lv < 0.35 ? 9 : 12, top - a));
    const s = a + b;
    const noCarry = Math.floor(a / 10) * 10 + Math.floor(b / 10) * 10 + ((a % 10) + (b % 10)) % 10;
    return {
      prompt: 'Quanto é ' + a + ' + ' + b + '?', answer: s, distract: near(s, [noCarry, s + 10, s - 10, s + 1], 0), input: true,
      tip: 'Some primeiro as unidades, depois as dezenas. Se passar de 9, “vai um”!',
      explain: a + ' + ' + b + ' = ' + s + '.',
    };
  }

  function g2Sub(lv) {
    const top = lv < 0.35 ? 30 : lv < 0.7 ? 100 : 200;
    const a = ri(lv < 0.35 ? 8 : 20, top);
    const b = ri(lv < 0.35 ? 1 : 5, a - 1);
    const d = a - b;
    const wrongBorrow = Math.abs(Math.floor(a / 10) - Math.floor(b / 10)) * 10 + Math.abs((a % 10) - (b % 10));
    if (lv > 0.4 && chance(0.25)) {
      return {
        prompt: 'Qual número está faltando?', visual: big(b + ' + <span class="cell q">?</span> = ' + a),
        answer: d, distract: near(d, [a + b, d + 1, d - 1], 0), input: true,
        tip: 'Faça a conta de menos: ' + a + ' − ' + b + '.', explain: a + ' − ' + b + ' = ' + d + ', então ' + b + ' + ' + d + ' = ' + a + '.',
      };
    }
    return {
      prompt: 'Quanto é ' + a + ' − ' + b + '?', answer: d, distract: near(d, [wrongBorrow, d + 10, d - 10, d + 1], 0), input: true,
      tip: 'Comece pelas unidades. Se não der para tirar, troque 1 dezena por 10 unidades.',
      explain: a + ' − ' + b + ' = ' + d + '. Confira: ' + d + ' + ' + b + ' = ' + a + '.',
    };
  }

  function g2Seq(lv) {
    const step = pick(lv < 0.4 ? [1, 2, 5, 10] : [2, 3, 4, 5, 10, 25].slice(0, lv < 0.7 ? 5 : 6));
    const desc = lv > 0.3 && chance(0.4);
    const len = 5;
    let start = step * ri(0, 6) + (step === 1 ? ri(0, 20) : ri(0, 1) * ri(1, step - 1 || 1));
    if (desc) start += step * (len - 1);
    const arr = Array.from({ length: len }, (_, i) => start + (desc ? -1 : 1) * i * step);
    const pos = ri(1, len - 1);
    const ans = arr[pos];
    const shown = arr.map((v, i) => (i === pos ? null : v));
    return {
      prompt: 'Qual número está faltando na sequência?', visual: seqHtml(shown),
      answer: ans, distract: near(ans, [ans + 1, ans - 1, ans + step, ans - step], 0), input: true,
      tip: 'Veja quanto ' + (desc ? 'diminui' : 'aumenta') + ' de um número para o outro.',
      explain: 'A sequência ' + (desc ? 'diminui' : 'aumenta') + ' de ' + step + ' em ' + step + '. O número que falta é ' + ans + '.',
    };
  }

  function g2Prob(lv) {
    const [name, pr] = pick(KIDS);
    const t = ri(0, lv < 0.4 ? 3 : 5);
    let a, b, ans, prompt, explain, tip;
    if (t === 0) {
      a = ri(8, 45); b = ri(5, 30); ans = a + b;
      prompt = name + ' tinha ' + a + ' figurinhas e ganhou mais ' + b + '. Quantas figurinhas ' + pr + ' tem agora?';
      tip = 'Ganhar é juntar: faça uma conta de mais.'; explain = a + ' + ' + b + ' = ' + ans + ' figurinhas.';
    } else if (t === 1) {
      a = ri(12, 50); b = ri(3, a - 2); ans = a - b;
      prompt = 'Na nave havia ' + a + ' astronautas. ' + b + ' desceram na Lua. Quantos ficaram na nave?';
      tip = 'Quem desce sai da nave: faça uma conta de menos.'; explain = a + ' − ' + b + ' = ' + ans + ' astronautas.';
    } else if (t === 2) {
      a = ri(20, 90); b = ri(5, a - 5); ans = a - b;
      prompt = name + ' tem R$ ' + a + ' e comprou um brinquedo de R$ ' + b + '. Quanto dinheiro sobrou?';
      tip = 'Gastar é tirar: conta de menos.'; explain = a + ' − ' + b + ' = ' + ans + ' reais.';
    } else if (t === 3) {
      a = ri(15, 60); b = ri(5, a - 3); ans = a - b;
      const [n2] = pick(KIDS.filter(k => k[0] !== name));
      prompt = name + ' leu ' + a + ' páginas e ' + n2 + ' leu ' + b + '. Quantas páginas ' + name + ' leu a mais?';
      tip = 'Para saber “quanto a mais”, faça o maior menos o menor.'; explain = a + ' − ' + b + ' = ' + ans + ' páginas a mais.';
    } else if (t === 4) {
      a = ri(2, 5); b = ri(2, 6); ans = a * b;
      prompt = 'Há ' + a + ' caixas com ' + b + ' estrelas em cada uma. Quantas estrelas há ao todo?';
      tip = 'Some ' + b + ' várias vezes: ' + Array(a).fill(b).join(' + ') + '.';
      explain = Array(a).fill(b).join(' + ') + ' = ' + ans + ' estrelas.';
    } else {
      a = ri(3, 6); b = ri(2, 5); ans = a * b;
      prompt = 'Um foguete tem ' + a + ' janelas de cada lado. São ' + b + ' foguetes. Quantas janelas de um lado há ao todo?';
      tip = 'São ' + b + ' grupos de ' + a + '.'; explain = Array(b).fill(a).join(' + ') + ' = ' + ans + ' janelas.';
    }
    return { prompt, answer: ans, distract: near(ans, [a + b, Math.abs(a - b), ans + 1, ans - 1], 0), input: true, tip, explain, story: true };
  }

  /* =====================================================================
   * FASE 3 — DESAFIADORES (10 a 12 anos)
   * ===================================================================*/
  function g3Mul(lv) {
    let a, b;
    if (lv < 0.45) { a = ri(2, 10); b = ri(2, 10); }
    else if (lv < 0.8) { a = ri(11, 49); b = ri(2, 9); }
    else { a = ri(12, 99); b = ri(3, 9); }
    const p = a * b;
    const tip = a <= 10 ? 'Pense em ' + b + ' grupos de ' + a + '. Use a tabuada do ' + b + '!'
      : 'Separe: ' + a + ' = ' + (a - (a % 10)) + ' + ' + (a % 10) + '. Multiplique cada parte por ' + b + ' e some.';
    const explain = a <= 10 ? a + ' × ' + b + ' = ' + p + '.'
      : (a - (a % 10)) + ' × ' + b + ' = ' + (a - (a % 10)) * b + ' e ' + (a % 10) + ' × ' + b + ' = ' + (a % 10) * b + '. Somando: ' + p + '.';
    return { prompt: 'Quanto é ' + a + ' × ' + b + '?', answer: p, distract: near(p, [a + b, p + b, p - b, p + 10], 0), input: true, tip, explain };
  }

  function g3Div(lv) {
    if (lv > 0.7 && chance(0.3)) {
      const d = ri(3, 9), q = ri(3, 12), r = ri(1, d - 1), n = d * q + r;
      return {
        prompt: 'Qual é o RESTO de ' + n + ' ÷ ' + d + '?', answer: r, distract: near(r, [q, r + 1, d - r], 0, d + 3), input: true,
        tip: 'Ache o maior múltiplo de ' + d + ' que cabe em ' + n + '.',
        explain: d + ' × ' + q + ' = ' + d * q + ' e ' + n + ' − ' + d * q + ' = ' + r + '. O resto é ' + r + '.',
      };
    }
    const d = lv < 0.5 ? ri(2, 10) : ri(2, 9);
    const q = lv < 0.5 ? ri(2, 10) : ri(11, 40);
    const n = d * q;
    return {
      prompt: 'Quanto é ' + n + ' ÷ ' + d + '?', answer: q, distract: near(q, [q + 1, q - 1, n - d, q + 10], 1), input: true,
      tip: 'Qual número multiplicado por ' + d + ' dá ' + n + '?',
      explain: n + ' ÷ ' + d + ' = ' + q + ', porque ' + q + ' × ' + d + ' = ' + n + '.',
    };
  }

  /** Pizza (ou barra) com d partes e n pintadas. */
  function fracPic(n, d, bar) {
    if (bar) {
      let h = '<svg class="fracpic bar" viewBox="0 0 ' + (d * 40) + ' 46" role="img" aria-label="barra com ' + d + ' partes, ' + n + ' pintadas">';
      for (let i = 0; i < d; i++) h += '<rect x="' + (i * 40 + 2) + '" y="3" width="36" height="40" rx="6" class="' + (i < n ? 'on' : 'off') + '"/>';
      return h + '</svg>';
    }
    const R = 60, C = 64;
    let h = '<svg class="fracpic" viewBox="0 0 128 128" role="img" aria-label="pizza com ' + d + ' fatias, ' + n + ' pintadas">';
    for (let i = 0; i < d; i++) {
      const a0 = (i / d) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / d) * 2 * Math.PI - Math.PI / 2;
      const x0 = C + R * Math.cos(a0), y0 = C + R * Math.sin(a0), x1 = C + R * Math.cos(a1), y1 = C + R * Math.sin(a1);
      h += '<path class="' + (i < n ? 'on' : 'off') + '" d="M' + C + ' ' + C + 'L' + x0.toFixed(2) + ' ' + y0.toFixed(2) +
        'A' + R + ' ' + R + ' 0 ' + (1 / d > 0.5 ? 1 : 0) + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + 'Z"/>';
    }
    return h + '</svg>';
  }
  const fopt = s => ({ v: s, h: U.fhtml(s), a: s.replace('/', ' sobre ') });

  function g3Frac(lv) {
    const v = lv < 0.3 ? 0 : ri(0, 3);
    if (v === 0) {
      const d = ri(2, lv < 0.3 ? 6 : 8), n = ri(1, d - 1);
      const ans = n + '/' + d;
      const ds = [];
      [[d - n, d], [n, d + 1], [n + 1 < d ? n + 1 : n - 1, d], [d, n + d]].forEach(([a, b]) => {
        const s = a + '/' + b;
        if (a > 0 && s !== ans && !ds.includes(s)) ds.push(s);
      });
      const bar = chance(0.4);
      return {
        prompt: 'Que fração ' + (bar ? 'da barra' : 'da pizza') + ' está pintada?', visual: big(fracPic(n, d, bar)),
        answer: ans, options: shuffle([ans].concat(ds.slice(0, 3))).map(fopt),
        tip: 'Embaixo vai o total de partes; em cima, as partes pintadas.',
        explain: 'São ' + d + ' partes iguais e ' + n + ' estão pintadas: ' + n + '/' + d + '.',
      };
    }
    if (v === 1) {
      const d = ri(2, 6), n = lv < 0.6 ? 1 : ri(1, d - 1), k = ri(2, 9), w = d * k, ans = n * k;
      return {
        prompt: 'Quanto é ' + n + '/' + d + ' de ' + w + '?', visual: big(U.fhtml(n + '/' + d) + ' de ' + w),
        answer: ans, distract: near(ans, [k, w - ans, ans + k], 0), input: true,
        tip: 'Divida ' + w + ' por ' + d + (n > 1 ? ' e depois multiplique por ' + n : '') + '.',
        explain: w + ' ÷ ' + d + ' = ' + k + (n > 1 ? ', e ' + k + ' × ' + n + ' = ' + ans : '') + '. Resposta: ' + ans + '.',
      };
    }
    if (v === 2) {
      const sameDen = chance(0.5);
      let fr;
      if (sameDen) { const d = ri(5, 12); fr = shuffle(Array.from({ length: d - 1 }, (_, i) => i + 1)).slice(0, 3).map(n => n + '/' + d); }
      else { fr = shuffle([2, 3, 4, 5, 6, 8, 10]).slice(0, 3).map(d => '1/' + d); }
      const ans = fr.reduce((m, s) => (U.fval(s) > U.fval(m) ? s : m));
      return {
        prompt: 'Qual destas frações é a MAIOR?', answer: ans, options: fr.map(fopt),
        tip: sameDen ? 'Mesmo denominador: ganha quem tem mais partes (numerador maior).'
          : 'Mesmo numerador: quanto MENOS partes o inteiro tem, MAIOR é cada parte.',
        explain: sameDen ? 'Com o mesmo denominador, a maior é ' + ans + '.' : 'Dividir em menos partes deixa cada pedaço maior: ' + ans + ' é a maior.',
      };
    }
    const base = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5]]);
    const k = ri(2, 4), ans = base[0] * k + '/' + base[1] * k;
    const ds = fracNear(base[0] + '/' + base[1], [[base[0] * k + 1, base[1] * k], [base[0] * k, base[1] * k + 1], [base[0] + 1, base[1]]], true);
    return {
      prompt: 'Qual fração é EQUIVALENTE a ' + base[0] + '/' + base[1] + '?', visual: big(U.fhtml(base[0] + '/' + base[1]) + ' = <span class="cell q">?</span>'),
      answer: ans, options: shuffle([ans].concat(ds)).map(fopt),
      tip: 'Multiplique o numerador E o denominador pelo mesmo número.',
      explain: base[0] + '/' + base[1] + ' = ' + ans + ' (multiplicamos em cima e embaixo por ' + k + ').',
    };
  }

  function g3Expr(lv) {
    const t = ri(0, lv < 0.4 ? 2 : lv < 0.75 ? 4 : 6);
    let txt, ans, steps, wrong;
    if (t === 0) { const a = ri(2, 20), b = ri(2, 9), c = ri(2, 9); ans = a + b * c; wrong = (a + b) * c; txt = a + ' + ' + b + ' × ' + c; steps = b + ' × ' + c + ' = ' + b * c + '; depois ' + a + ' + ' + b * c + ' = ' + ans; }
    else if (t === 1) { const a = ri(2, 9), b = ri(2, 9), c = ri(1, a * b - 1); ans = a * b - c; wrong = a * (b - c); txt = a + ' × ' + b + ' − ' + c; steps = a + ' × ' + b + ' = ' + a * b + '; depois ' + a * b + ' − ' + c + ' = ' + ans; }
    else if (t === 2) { const a = ri(2, 12), b = ri(2, 12), c = ri(2, 6); ans = (a + b) * c; wrong = a + b * c; txt = '(' + a + ' + ' + b + ') × ' + c; steps = a + ' + ' + b + ' = ' + (a + b) + '; depois ' + (a + b) + ' × ' + c + ' = ' + ans; }
    else if (t === 3) { const c = ri(2, 9), k = ri(2, 9), b = c * k, a = ri(k + 1, 40); ans = a - k; wrong = Math.floor((a - b) / c); txt = a + ' − ' + b + ' ÷ ' + c; steps = b + ' ÷ ' + c + ' = ' + k + '; depois ' + a + ' − ' + k + ' = ' + ans; }
    else if (t === 4) { const c = ri(2, 6), q = ri(2, 9), b = ri(1, 20), a = b + c * q; ans = q; wrong = a - Math.floor(b / c); txt = '(' + a + ' − ' + b + ') ÷ ' + c; steps = a + ' − ' + b + ' = ' + (a - b) + '; depois ' + (a - b) + ' ÷ ' + c + ' = ' + ans; }
    else if (t === 5) { const a = ri(2, 6), b = ri(2, 9), c = ri(2, 9), d = ri(1, Math.min(15, a * (b + c) - 1)); ans = a * (b + c) - d; wrong = a * b + c - d; txt = a + ' × (' + b + ' + ' + c + ') − ' + d; steps = b + ' + ' + c + ' = ' + (b + c) + '; ' + a + ' × ' + (b + c) + ' = ' + a * (b + c) + '; depois − ' + d + ' = ' + ans; }
    else { const a = ri(5, 30), b = ri(2, 9), c = ri(2, 9), d = ri(1, Math.min(10, a + b * c - 1)); ans = a + b * c - d; wrong = (a + b) * c - d; txt = a + ' + ' + b + ' × ' + c + ' − ' + d; steps = b + ' × ' + c + ' = ' + b * c + '; ' + a + ' + ' + b * c + ' = ' + (a + b * c) + '; depois − ' + d + ' = ' + ans; }
    return {
      prompt: 'Resolva a expressão:', visual: big('<span class="expr">' + txt + '</span>'), expr: txt,
      answer: ans, distract: near(ans, [wrong, ans + 1, ans - 1, ans + 10], 0), input: true,
      tip: 'Ordem: primeiro ( ), depois × e ÷, por último + e −.',
      explain: steps + '.',
    };
  }

  /* =====================================================================
   * FASE 4 — MESTRES DA MATEMÁTICA (13 a 14 anos)
   * ===================================================================*/
  function g4Int(lv) {
    const t = ri(0, lv < 0.4 ? 3 : 7);
    const a = ri(2, lv < 0.5 ? 12 : 25), b = ri(2, lv < 0.5 ? 12 : 25);
    let txt, ans, tip, wrong;
    switch (t) {
      case 0: txt = U.np(-a) + ' + ' + b; ans = -a + b; wrong = a + b; tip = 'Sinais diferentes: subtraia e fique com o sinal do número “maior” (sem sinal).'; break;
      case 1: txt = a + ' + ' + U.np(-b); ans = a - b; wrong = a + b; tip = 'Somar um negativo é o mesmo que subtrair.'; break;
      case 2: txt = U.np(-a) + ' − ' + b; ans = -a - b; wrong = -a + b; tip = 'Você já está no negativo e vai descer mais ' + b + '.'; break;
      case 3: txt = U.np(-a) + ' − ' + U.np(-b); ans = -a + b; wrong = -a - b; tip = 'Menos com menos vira mais: − (−' + b + ') = + ' + b + '.'; break;
      case 4: { const x = ri(2, 12), y = ri(2, 12); txt = U.np(-x) + ' × ' + y; ans = -x * y; wrong = x * y; tip = 'Sinais diferentes na multiplicação: o resultado é negativo.'; break; }
      case 5: { const x = ri(2, 12), y = ri(2, 12); txt = U.np(-x) + ' × ' + U.np(-y); ans = x * y; wrong = -x * y; tip = 'Sinais iguais na multiplicação: o resultado é positivo.'; break; }
      case 6: { const x = ri(2, 12), y = ri(2, 10); txt = U.np(-x * y) + ' ÷ ' + y; ans = -x; wrong = x; tip = 'Na divisão vale a mesma regra de sinais da multiplicação.'; break; }
      default: { const x = ri(2, 12), y = ri(2, 10); txt = U.np(-x * y) + ' ÷ ' + U.np(-y); ans = x; wrong = -x; tip = 'Negativo dividido por negativo dá positivo.'; }
    }
    return {
      prompt: 'Quanto é?', visual: big('<span class="expr">' + txt + '</span>'), expr: txt,
      answer: ans, distract: near(ans, [wrong, -ans, ans + 1, ans - 1]), input: true, tip,
      explain: txt + ' = ' + U.n(ans) + '.',
    };
  }

  function g4Pct(lv) {
    const P = pick(lv < 0.4 ? [10, 20, 25, 50] : [5, 10, 15, 20, 25, 30, 40, 50, 75]);
    const unit = 100 / U.gcd(P, 100);
    const N = unit * ri(1, Math.max(2, Math.floor(400 / unit)));
    const part = (P * N) / 100;
    const t = ri(0, lv < 0.4 ? 0 : 3);
    if (t === 0) {
      return {
        prompt: 'Quanto é ' + P + '% de ' + N + '?', visual: big(P + '% de ' + N),
        answer: part, distract: near(part, [N / P, part * 10, N - part], 0), input: true,
        tip: P + '% significa ' + P + ' em cada 100. Calcule ' + N + ' × ' + P + ' ÷ 100.',
        explain: N + ' × ' + P + ' ÷ 100 = ' + part + '.',
      };
    }
    if (t === 1) {
      const ans = N - part;
      return {
        prompt: 'Um jogo custa R$ ' + N + ' e está com ' + P + '% de desconto. Qual é o novo preço?', prefix: 'R$',
        answer: ans, distract: near(ans, [part, N + part, ans + 10], 0), input: true, story: true,
        tip: 'Calcule o desconto (' + P + '% de ' + N + ') e tire do preço.',
        explain: 'Desconto: ' + P + '% de ' + N + ' = ' + part + '. Novo preço: ' + N + ' − ' + part + ' = R$ ' + ans + '.',
      };
    }
    if (t === 2) {
      const ans = N + part;
      return {
        prompt: 'Uma mesada de R$ ' + N + ' teve aumento de ' + P + '%. Qual é o novo valor?', prefix: 'R$',
        answer: ans, distract: near(ans, [part, N - part, ans + 10], 0), input: true, story: true,
        tip: 'Calcule o aumento (' + P + '% de ' + N + ') e some ao valor.',
        explain: 'Aumento: ' + part + '. Novo valor: ' + N + ' + ' + part + ' = R$ ' + ans + '.',
      };
    }
    return {
      prompt: part + ' representa quantos por cento de ' + N + '?', unit: '%',
      answer: P, distract: near(P, [100 - P, P + 5, P * 2, P - 5], 1, 100, 10), input: true,
      tip: 'Divida ' + part + ' por ' + N + ' e multiplique por 100.',
      explain: part + ' ÷ ' + N + ' × 100 = ' + P + '%.',
    };
  }

  function g4Frac(lv) {
    const t = ri(0, lv < 0.35 ? 1 : 4);
    const d1 = ri(2, 6), d2 = ri(2, 6), n1 = ri(1, d1 - 1 || 1), n2 = ri(1, d2 - 1 || 1);
    let txt, ans, cands, tip, explain;
    if (t === 0) {
      txt = n1 + '/' + d1 + ' + ' + n2 + '/' + d2; ans = U.fstr(n1 * d2 + n2 * d1, d1 * d2);
      cands = [[n1 + n2, d1 + d2], [n1 + n2, d1 * d2], [n1 * n2, d1 * d2]];
      tip = 'Use o mesmo denominador (MMC) antes de somar os numeradores.';
      explain = n1 + '/' + d1 + ' + ' + n2 + '/' + d2 + ' = ' + (n1 * d2 + n2 * d1) + '/' + d1 * d2 + ' = ' + ans + '.';
    } else if (t === 1) {
      let a = [n1, d1], b = [n2, d2];
      if (n1 / d1 < n2 / d2) [a, b] = [b, a];
      if (a[0] / a[1] === b[0] / b[1]) a = [a[0] + a[1], a[1]];
      const num = a[0] * b[1] - b[0] * a[1], den = a[1] * b[1];
      txt = a[0] + '/' + a[1] + ' − ' + b[0] + '/' + b[1]; ans = U.fstr(num, den);
      cands = [[Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])], [Math.abs(a[0] - b[0]), den], [num + den, den]];
      tip = 'Iguale os denominadores e depois subtraia os numeradores.';
      explain = txt + ' = ' + num + '/' + den + ' = ' + ans + '.';
    } else if (t === 2) {
      txt = n1 + '/' + d1 + ' × ' + n2 + '/' + d2; ans = U.fstr(n1 * n2, d1 * d2);
      cands = [[n1 + n2, d1 + d2], [n1 * d2, d1 * n2], [n1 * n2 + 1, d1 * d2]];
      tip = 'Multiplique numerador com numerador e denominador com denominador.';
      explain = txt + ' = ' + n1 * n2 + '/' + d1 * d2 + ' = ' + ans + '.';
    } else if (t === 3) {
      txt = n1 + '/' + d1 + ' ÷ ' + n2 + '/' + d2; ans = U.fstr(n1 * d2, d1 * n2);
      cands = [[n1 * n2, d1 * d2], [d1 * n2, n1 * d2], [n1 * d2 + 1, d1 * n2]];
      tip = 'Mantenha a primeira e multiplique pelo INVERSO da segunda.';
      explain = n1 + '/' + d1 + ' × ' + d2 + '/' + n2 + ' = ' + n1 * d2 + '/' + d1 * n2 + ' = ' + ans + '.';
    } else {
      const b = pick([[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 7], [5, 8]]), k = ri(2, 6);
      txt = 'Simplifique ' + b[0] * k + '/' + b[1] * k; ans = b[0] + '/' + b[1];
      cands = [[b[1], b[0] + b[1]], [b[0] + 1, b[1]], [b[0], b[1] + 1]];
      tip = 'Divida numerador e denominador pelo mesmo número até não dar mais.';
      explain = b[0] * k + '/' + b[1] * k + ' ÷ ' + k + ' = ' + ans + ' (dividimos em cima e embaixo por ' + k + ').';
      return { prompt: 'Simplifique a fração:', visual: big(U.fhtml(b[0] * k + '/' + b[1] * k) + ' = <span class="cell q">?</span>'), answer: ans, options: shuffle([ans].concat(fracNear(ans, cands))).map(fopt), tip, explain };
    }
    const vis = txt.replace(/(\d+)\/(\d+)/g, (m) => U.fhtml(m));
    return {
      prompt: 'Calcule (resposta simplificada):', visual: big('<span class="expr">' + vis + '</span>'),
      answer: ans, options: shuffle([ans].concat(fracNear(ans, cands))).map(fopt), tip, explain,
    };
  }

  function g4Eq(lv) {
    const t = ri(0, lv < 0.35 ? 1 : lv < 0.7 ? 3 : 4);
    const neg = lv > 0.6 && chance(0.35);
    const x = neg ? -ri(1, 9) : ri(1, 12);
    let txt, steps;
    const a = ri(2, 9), b = ri(1, 20);
    if (t === 0) { const c = a * x + b; txt = a + 'x + ' + b + ' = ' + U.n(c); steps = a + 'x = ' + U.n(c) + ' − ' + b + ' = ' + U.n(c - b) + ' → x = ' + U.n(c - b) + ' ÷ ' + a + ' = ' + U.n(x); }
    else if (t === 1) { const c = a * x - b; txt = a + 'x − ' + b + ' = ' + U.n(c); steps = a + 'x = ' + U.n(c) + ' + ' + b + ' = ' + U.n(c + b) + ' → x = ' + U.n(x); }
    else if (t === 2) { const xx = a * (neg ? -ri(1, 6) : ri(1, 8)); const c = xx / a + b; txt = 'x/' + a + ' + ' + b + ' = ' + U.n(c); steps = 'x/' + a + ' = ' + U.n(c) + ' − ' + b + ' = ' + U.n(xx / a) + ' → x = ' + U.n(xx / a) + ' × ' + a + ' = ' + U.n(xx); return mk(xx); }
    else if (t === 3) { const bb = ri(1, 8), c = a * (x + bb); txt = a + '(x + ' + bb + ') = ' + U.n(c); steps = 'x + ' + bb + ' = ' + U.n(c) + ' ÷ ' + a + ' = ' + U.n(x + bb) + ' → x = ' + U.n(x); }
    else { const c = ri(1, a - 1), d = a * x + b - c * x; txt = a + 'x + ' + b + ' = ' + (c === 1 ? '' : c) + 'x ' + (d < 0 ? '− ' + -d : '+ ' + d); steps = (a - c) + 'x = ' + U.n(d - b) + ' → x = ' + U.n(x); }
    return mk(x);
    function mk(ans) {
      return {
        prompt: 'Descubra o valor de x:', visual: big('<span class="expr eq">' + txt + '</span>'), eq: txt,
        answer: ans, distract: near(ans, [-ans, ans + 1, ans - 1, ans * 2]), input: true, unitPre: 'x =',
        tip: 'Isole o x: faça a operação inversa dos dois lados da igualdade.',
        explain: steps + '.',
      };
    }
  }

  function g4Logic(lv) {
    const t = ri(0, 5);
    if (t <= 3) {
      let arr, rule;
      if (t === 0) { const r = pick([2, 3]), s = ri(1, 4); arr = Array.from({ length: 5 }, (_, i) => s * r ** i); rule = 'cada número é multiplicado por ' + r; }
      else if (t === 1) { const s = ri(1, 6); arr = Array.from({ length: 5 }, (_, i) => (s + i) ** 2); rule = 'são quadrados perfeitos: ' + s + '², ' + (s + 1) + '², …'; }
      else if (t === 2) { const a = ri(1, 4), b = ri(1, 5); arr = [a, b]; while (arr.length < 6) arr.push(arr[arr.length - 1] + arr[arr.length - 2]); rule = 'cada número é a soma dos dois anteriores'; }
      else { const s = ri(1, 5); arr = Array.from({ length: 5 }, (_, i) => s + (i * (i + 1)) / 2); rule = 'os saltos aumentam: +1, +2, +3, +4'; }
      const ans = arr[arr.length - 1];
      return {
        prompt: 'Descubra o próximo número da sequência:', visual: seqHtml(arr.slice(0, -1).concat([null])),
        answer: ans, distract: near(ans, [ans + 1, ans - 1, arr[arr.length - 2] * 2, ans + (arr[1] - arr[0])], 0), input: true,
        tip: 'Compare cada número com o anterior: soma? multiplica? os saltos mudam?',
        explain: 'Regra: ' + rule + '. O próximo é ' + ans + '.',
      };
    }
    if (t === 4) {
      const x = ri(2, 15), m = ri(2, 5), s = ri(1, 12), r = x * m + s;
      return {
        prompt: 'Pensei em um número, multipliquei por ' + m + ' e somei ' + s + '. Deu ' + r + '. Em que número pensei?',
        answer: x, distract: near(x, [r - s, Math.floor(r / m), x + 1], 0), input: true, story: true,
        tip: 'Volte de trás para frente: desfaça a soma e depois a multiplicação.',
        explain: r + ' − ' + s + ' = ' + (r - s) + ' e ' + (r - s) + ' ÷ ' + m + ' = ' + x + '.',
      };
    }
    const k = ri(2, 6), p = ri(2, 9), n = ri(k + 1, 12);
    return {
      prompt: 'Se ' + k + ' cadernos custam R$ ' + k * p + ', quanto custam ' + n + ' cadernos iguais?', prefix: 'R$',
      answer: n * p, distract: near(n * p, [k * p + n, n * k, n * p + p], 0), input: true, story: true,
      tip: 'Descubra primeiro o preço de UM caderno.',
      explain: 'Um caderno custa ' + k * p + ' ÷ ' + k + ' = R$ ' + p + '. Então ' + n + ' × ' + p + ' = R$ ' + n * p + '.',
    };
  }

  function g4Prob() {
    const t = ri(0, 5);
    const [name, pr] = pick(KIDS);
    let prompt, ans, tip, explain, mistakes, unit, prefix;
    if (t === 0) {
      const v = pick([40, 50, 60, 80, 90]), h = ri(2, 5); ans = v * h; unit = 'km';
      prompt = 'Um ônibus viaja a ' + v + ' km/h. Quantos quilômetros ele percorre em ' + h + ' horas?';
      tip = 'Distância = velocidade × tempo.'; explain = v + ' × ' + h + ' = ' + ans + ' km.'; mistakes = [v + h, v * (h + 1)];
    } else if (t === 1) {
      const w = ri(4, 15), l = ri(w + 1, 20); ans = w * l; unit = 'm²';
      prompt = 'Um terreno retangular mede ' + l + ' m por ' + w + ' m. Qual é a sua área?';
      tip = 'Área do retângulo = comprimento × largura.'; explain = l + ' × ' + w + ' = ' + ans + ' m².'; mistakes = [2 * (l + w), l + w];
    } else if (t === 2) {
      const m = ri(5, 9); const a = m + ri(-2, 2), b = m + ri(-1, 1); const c = 3 * m - a - b; ans = m;
      prompt = 'As notas de ' + name + ' foram ' + a + ', ' + b + ' e ' + c + '. Qual é a média?';
      tip = 'Some as notas e divida pela quantidade de notas.'; explain = '(' + a + ' + ' + b + ' + ' + c + ') ÷ 3 = ' + 3 * m + ' ÷ 3 = ' + m + '.'; mistakes = [3 * m, m + 1];
    } else if (t === 3) {
      const y = ri(4, 15), m = pick([2, 3]); const tot = y * (m + 1); ans = y; unit = 'anos';
      prompt = 'A idade de ' + name + ' é o ' + (m === 2 ? 'dobro' : 'triplo') + ' da idade do irmão. Juntos, eles têm ' + tot + ' anos. Quantos anos tem o irmão?';
      tip = 'Se o irmão tem x anos, ' + name + ' tem ' + m + 'x. Então x + ' + m + 'x = ' + tot + '.'; explain = (m + 1) + 'x = ' + tot + ' → x = ' + ans + ' anos.'; mistakes = [tot / m, y * m];
    } else if (t === 4) {
      const q = ri(2, 5), p = ri(4, 12), pay = Math.ceil((q * p + 1) / 10) * 10 + pick([0, 10, 20]); ans = pay - q * p; prefix = 'R$';
      prompt = name + ' comprou ' + q + ' livros de R$ ' + p + ' cada e pagou com R$ ' + pay + '. Quanto recebeu de troco?';
      tip = 'Calcule o total da compra e tire do valor pago.'; explain = q + ' × ' + p + ' = ' + q * p + '; ' + pay + ' − ' + q * p + ' = R$ ' + ans + '.'; mistakes = [pay - p, q * p];
    } else {
      const tot = ri(3, 9) * 4, frac = pick([[1, 2], [1, 4], [3, 4]]); ans = (tot * frac[0]) / frac[1];
      prompt = 'Numa turma de ' + tot + ' alunos, ' + frac[0] + '/' + frac[1] + ' gosta de futebol. Quantos alunos gostam de futebol?';
      tip = 'Divida ' + tot + ' por ' + frac[1] + (frac[0] > 1 ? ' e multiplique por ' + frac[0] : '') + '.'; explain = tot + ' ÷ ' + frac[1] + ' = ' + tot / frac[1] + (frac[0] > 1 ? '; ' + tot / frac[1] + ' × ' + frac[0] + ' = ' + ans : '') + '. São ' + ans + ' alunos.'; mistakes = [tot - ans, tot / frac[1] + 1];
    }
    void pr;
    return { prompt, answer: ans, distract: near(ans, mistakes, 0), input: true, tip, explain, unit, prefix, story: true };
  }

  /* =====================================================================
   * Faixas etárias e missões
   * ===================================================================*/
  const GROUPS = [
    {
      id: 'g1', name: 'Pequenos Gênios', ages: '4 a 6 anos', color: '#ffb703', lives: 5, time: 45, inputRate: 0, count: 8,
      blurb: 'Números, contagem e as primeiras somas com desenhos.',
      missions: [
        { name: 'Planeta dos Números', topic: 'Reconhecer números', gen: g1Recognize, c: ['#ffd166', '#f48c06'] },
        { name: 'Lua da Contagem', topic: 'Contar objetos', gen: g1Count, c: ['#9be7ff', '#3a86ff'] },
        { name: 'Cometa das Quantidades', topic: 'Associar quantidades', gen: g1Assoc, c: ['#ffadd2', '#e5487c'], ring: true },
        { name: 'Estação da Soma', topic: 'Somar com desenhos', gen: g1Add, c: ['#b8f2a6', '#2bb673'] },
        { name: 'Missão Final', topic: 'Um pouco de tudo', mix: [g1Recognize, g1Count, g1Assoc, g1Add], c: ['#ffe066', '#ff7b00'], ring: true, boss: true },
      ],
    },
    {
      id: 'g2', name: 'Exploradores', ages: '7 a 9 anos', color: '#2ec4b6', lives: 4, time: 40, inputRate: 0.35, count: 10,
      blurb: 'Adição, subtração, sequências e probleminhas.',
      missions: [
        { name: 'Planeta da Adição', topic: 'Adição', gen: g2Add, c: ['#8ef0e0', '#14a38b'] },
        { name: 'Cratera da Subtração', topic: 'Subtração', gen: g2Sub, c: ['#ffb4a2', '#e76f51'] },
        { name: 'Anéis da Sequência', topic: 'Sequências numéricas', gen: g2Seq, c: ['#cdb4ff', '#7b5cff'], ring: true },
        { name: 'Base dos Problemas', topic: 'Problemas simples', gen: g2Prob, c: ['#ffe29a', '#f4a259'] },
        { name: 'Missão Final', topic: 'Um pouco de tudo', mix: [g2Add, g2Sub, g2Seq, g2Prob], c: ['#a0f0ff', '#00a6c8'], ring: true, boss: true },
      ],
    },
    {
      id: 'g3', name: 'Desafiadores', ages: '10 a 12 anos', color: '#7b6cff', lives: 3, time: 40, inputRate: 0.4, count: 10,
      blurb: 'Multiplicação, divisão, frações e expressões.',
      missions: [
        { name: 'Galáxia da Multiplicação', topic: 'Multiplicação', gen: g3Mul, c: ['#ffc6ff', '#c03fd6'] },
        { name: 'Nebulosa da Divisão', topic: 'Divisão', gen: g3Div, c: ['#a8dadc', '#3d7ea6'] },
        { name: 'Planeta Pizza', topic: 'Frações básicas', gen: g3Frac, c: ['#ffd6a5', '#e85d04'], ring: true },
        { name: 'Torre das Expressões', topic: 'Expressões numéricas', gen: g3Expr, c: ['#caffbf', '#38a169'] },
        { name: 'Missão Final', topic: 'Um pouco de tudo', mix: [g3Mul, g3Div, g3Frac, g3Expr], c: ['#bdb2ff', '#5a4fcf'], ring: true, boss: true },
      ],
    },
    {
      id: 'g4', name: 'Mestres da Matemática', ages: '13 a 14 anos', color: '#ff5d8f', lives: 3, time: 50, inputRate: 0.45, count: 10,
      blurb: 'Inteiros, porcentagem, frações, equações e lógica.',
      missions: [
        { name: 'Zona dos Inteiros', topic: 'Números inteiros', gen: g4Int, c: ['#a0c4ff', '#3a5bd9'] },
        { name: 'Estação Porcentagem', topic: 'Porcentagem', gen: g4Pct, c: ['#fdffb6', '#e0b400'] },
        { name: 'Lua das Frações', topic: 'Operações com frações', gen: g4Frac, c: ['#ffc8dd', '#d6336c'], ring: true },
        { name: 'Portal das Equações', topic: 'Equações do 1º grau', gen: g4Eq, c: ['#b9fbc0', '#2a9d8f'] },
        { name: 'Labirinto Lógico', topic: 'Raciocínio lógico', gen: g4Logic, c: ['#e4c1f9', '#8e44ad'], ring: true },
        { name: 'Desafio dos Problemas', topic: 'Problemas e revisão', mix: [g4Prob, g4Prob, g4Prob, g4Int, g4Pct, g4Frac, g4Eq, g4Logic], c: ['#ffadad', '#d62828'], ring: true, boss: true },
      ],
    },
  ];
  GROUPS.forEach(g => g.missions.forEach((m, i) => { m.id = g.id + '-m' + (i + 1); m.index = i; m.group = g.id; }));

  /** Converte o objeto-base em pergunta jogável. */
  function finalize(base, group) {
    const q = Object.assign({}, base);
    q.answer = String(base.answer);
    const numeric = !q.answer.includes('/') && !base.options;
    q.type = numeric && base.input && group.inputRate > 0 && chance(group.inputRate) ? 'input' : 'choice';
    if (q.type === 'choice' && !q.options) {
      q.options = shuffle([base.answer].concat(base.distract.slice(0, 3))).map(v => ({ v: String(v), h: '<span class="num">' + U.n(v) + '</span>', a: String(v) }));
    }
    delete q.distract;
    q.key = (q.prompt || '') + '|' + (q.visual || '') + '|' + (q.expr || '');
    return q;
  }

  /** Gera as perguntas de uma missão (dificuldade crescente, sem repetição). */
  function buildMission(groupId, missionIndex) {
    const g = GROUPS.find(x => x.id === groupId);
    const m = g.missions[missionIndex];
    const out = [], keys = new Set();
    const gens = m.mix ? shuffle(m.mix.concat(m.mix)).slice(0, g.count) : null;
    for (let i = 0; i < g.count; i++) {
      const lv = g.count > 1 ? i / (g.count - 1) : 0;
      const gen = gens ? gens[i % gens.length] : m.gen;
      let q;
      for (let t = 0; t < 25; t++) {
        q = finalize(gen(m.mix ? Math.max(lv, 0.5) : lv), g);
        if (!keys.has(q.key)) break;
      }
      keys.add(q.key);
      out.push(q);
    }
    return out;
  }

  MM.Q = { GROUPS, buildMission, finalize, _gens: { g1Recognize, g1Count, g1Assoc, g1Add, g2Add, g2Sub, g2Seq, g2Prob, g3Mul, g3Div, g3Frac, g3Expr, g4Int, g4Pct, g4Frac, g4Eq, g4Logic, g4Prob } };
})(typeof window !== 'undefined' ? window : globalThis);
