/**
 * Teste de sanidade do banco de perguntas.
 * Executar: node tests/questions.test.js
 *
 * Para cada missão gera centenas de partidas e confere:
 *  - toda pergunta tem resposta, dica e explicação;
 *  - múltipla escolha: 2–4 opções, valores únicos, exatamente uma correta
 *    e nenhuma outra opção com o MESMO valor numérico da resposta;
 *  - a resposta é recalculada de forma independente sempre que possível
 *    (expressões, inteiros, equações, sequências, porcentagens...).
 */
'use strict';
const path = require('path');
require(path.join(__dirname, '../js/util.js'));
require(path.join(__dirname, '../js/questions.js'));
const { U, Q } = globalThis.MM;

let checked = 0, independent = 0;
const fail = (msg, q) => { console.error('FALHA:', msg, '\n', JSON.stringify(q, null, 1)); process.exit(1); };
const strip = h => String(h || '').replace(/<[^>]+>/g, ' ');

/** Avalia uma expressão escrita como no jogo (× ÷ − e negativos entre parênteses). */
function evalExpr(txt) {
  const js = txt.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  if (!/^[\d\s+\-*/().]+$/.test(js)) throw new Error('expressão inesperada: ' + txt);
  return Function('return (' + js + ')')();
}
/** Resolve uma equação linear em x testando inteiros de −300 a 300. */
function solveEq(txt) {
  const [l, r] = txt.replace(/−/g, '-').split('=');
  const f = (side, x) => Function('x', 'return ' + side.replace(/(\d)x/g, '$1*x').replace(/(\d)\(/g, '$1*(').replace(/\bx\/(\d+)/g, '(x/$1)'))(x);
  const sols = [];
  for (let x = -300; x <= 300; x++) if (Math.abs(f(l, x) - f(r, x)) < 1e-9) sols.push(x);
  return sols;
}

for (const g of Q.GROUPS) {
  g.missions.forEach((m, mi) => {
    for (let round = 0; round < 400; round++) {
      const qs = Q.buildMission(g.id, mi);
      if (qs.length !== g.count) fail('quantidade de perguntas', { g: g.id, mi });
      for (const q of qs) {
        checked++;
        if (q.answer === undefined || q.answer === '' || q.answer === 'NaN' || q.answer.includes('undefined')) fail('resposta inválida', q);
        if (!q.tip || !q.explain || !q.prompt) fail('faltando dica/explicação', q);
        if (/undefined|NaN/.test(q.prompt + q.explain + strip(q.visual) + strip(q.tip))) fail('texto com undefined/NaN', q);
        const av = U.fval(q.answer);
        if (!Number.isFinite(av)) fail('resposta não numérica', q);
        if (q.type === 'choice') {
          const vs = q.options.map(o => o.v);
          if (vs.length < 2 || vs.length > 4) fail('nº de opções', q);
          if (new Set(vs).size !== vs.length) fail('opções repetidas', q);
          if (vs.filter(v => v === q.answer).length !== 1) fail('resposta não está nas opções', q);
          if (vs.filter(v => Math.abs(U.fval(v) - av) < 1e-9).length !== 1) fail('duas opções com o mesmo valor', q);
          if (g.id !== 'g4' && vs.some(v => U.fval(v) < 0)) fail('opção negativa para crianças menores', q);
        } else if (!Number.isInteger(av)) fail('resposta digitada deve ser inteira', q);

        // verificações independentes
        if (q.expr) { independent++; if (Math.abs(evalExpr(q.expr) - av) > 1e-9) fail('expressão com resposta errada', q); }
        if (q.eq) { independent++; const s = solveEq(q.eq); if (s.length !== 1 || s[0] !== av) fail('equação com resposta errada ' + s, q); }
        let mm;
        if ((mm = q.prompt.match(/^Quanto é (\d+) ([+−×÷]) (\d+)\?$/))) {
          independent++; const a = +mm[1], b = +mm[3];
          const r = { '+': a + b, '−': a - b, '×': a * b, '÷': a / b }[mm[2]];
          if (r !== av) fail('conta direta errada', q);
        }
        if ((mm = q.prompt.match(/^Quanto é (\d+) \+ (\d+) \+ (\d+)\?$/))) { independent++; if (+mm[1] + +mm[2] + +mm[3] !== av) fail('soma tripla', q); }
        if ((mm = q.prompt.match(/^Quanto é (\d+)% de (\d+)\?$/))) { independent++; if (+mm[1] * +mm[2] / 100 !== av) fail('porcentagem', q); }
        if ((mm = q.prompt.match(/^Quanto é (\d+)\/(\d+) de (\d+)\?$/))) { independent++; if (+mm[1] * +mm[3] / +mm[2] !== av) fail('fração de quantidade', q); }
        if ((mm = q.prompt.match(/^Qual é o RESTO de (\d+) ÷ (\d+)\?$/))) { independent++; if (+mm[1] % +mm[2] !== av) fail('resto', q); }
        if ((mm = q.prompt.match(/vem DEPOIS do (\d+)/))) { independent++; if (+mm[1] + 1 !== av) fail('depois', q); }
        if ((mm = q.prompt.match(/vem ANTES do (\d+)/))) { independent++; if (+mm[1] - 1 !== av) fail('antes', q); }
        if (/^Quant[ao]s .* você vê\?$/.test(q.prompt)) { independent++; if ((q.visual.match(/<svg class="pic/g) || []).length !== av) fail('contagem', q); }
        if (q.prompt.startsWith('Qual número está faltando')) {
          if (q.visual.includes('class="seq"')) {
            independent++;
            const cells = q.visual.match(/<span class="cell( q)?">([^<]*)<\/span>/g).map(c => (c.includes(' q') ? null : Number(c.replace(/<[^>]+>/g, '').replace('−', '-'))));
            const i = cells.indexOf(null); const full = cells.slice(); full[i] = av;
            const d = full[1] - full[0]; if (!full.every((v, k) => k === 0 || v - full[k - 1] === d)) fail('sequência inconsistente', q);
          }
        }
        if (q.prompt.startsWith('Que fração')) {
          independent++;
          const on = (q.visual.match(/class="on"/g) || []).length, tot = on + (q.visual.match(/class="off"/g) || []).length;
          if (q.answer !== on + '/' + tot) fail('fração pintada', q);
        }
        if ((mm = q.prompt.match(/^Qual fração é EQUIVALENTE a (\d+)\/(\d+)\?$/))) { independent++; if (Math.abs(+mm[1] / +mm[2] - av) > 1e-9) fail('equivalente', q); }
        if ((mm = q.prompt.match(/^Simplifique/))) {
          independent++; const [a, b] = q.answer.split('/').map(Number);
          if (U.gcd(a, b) !== 1) fail('não simplificada', q);
        }
        if (q.prompt.startsWith('Calcule (resposta simplificada)')) {
          independent++; const ex = strip(q.visual).replace(/\s+/g, ' ').trim();
          const fr = q.visual.match(/<span>(\d+)<\/span><span>(\d+)<\/span>/g).map(s => s.match(/\d+/g).map(Number));
          const op = ex.match(/[+−×÷]/)[0];
          const [[a, b], [c, d]] = fr; const x = a / b, y = c / d;
          const r = { '+': x + y, '−': x - y, '×': x * y, '÷': x / y }[op];
          if (Math.abs(r - av) > 1e-9) fail('operação com frações', q);
          if (q.answer.includes('/')) { const [p, s] = q.answer.split('/').map(Number); if (U.gcd(p, s) !== 1) fail('resultado não simplificado', q); }
        }
        if (q.prompt.startsWith('Qual grupo tem MAIS')) { independent++; if (av !== Math.max(...q.options.map(o => +o.v))) fail('mais', q); }
        if (q.prompt.startsWith('Qual grupo tem MENOS')) { independent++; if (av !== Math.min(...q.options.map(o => +o.v))) fail('menos', q); }
        if (q.options && q.layout === 'pics') {
          q.options.forEach(o => { if ((o.h.match(/<svg class="pic/g) || []).length !== +o.v) fail('desenho da opção não bate com o valor', q); });
        }
      }
    }
  });
}
console.log('OK —', checked, 'perguntas verificadas;', independent, 'com recálculo independente da resposta.');
