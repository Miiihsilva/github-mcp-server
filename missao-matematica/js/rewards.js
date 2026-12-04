/**
 * MISSÃO MATEMÁTICA — gamificação: medalhas, troféus, estrelas, loja e
 * mensagens motivacionais (sempre gentis: errar faz parte de aprender).
 */
(function (root) {
  'use strict';
  const MM = (root.MM = root.MM || {});

  /* ---------- estrelas ---------- */
  const missionStars = (p, id) => (p.missions[id] && p.missions[id].stars) || 0;
  function totalStars(p, groupId) {
    return Object.keys(p.missions).filter(k => !groupId || k.startsWith(groupId + '-')).reduce((s, k) => s + (p.missions[k].stars || 0), 0);
  }
  const missionsDone = p => Object.values(p.missions).filter(m => m.done).length;
  const threeStarCount = p => Object.values(p.missions).filter(m => m.stars === 3).length;
  /** Estrelas da missão a partir da precisão (missão concluída garante 1). */
  function starsFor(acc) { return acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1; }

  /* ---------- troféus (um por faixa etária) ---------- */
  function trophyTier(p, g) {
    const all = g.missions.every(m => p.missions[m.id] && p.missions[m.id].done);
    if (!all) return null;
    const st = totalStars(p, g.id), max = g.missions.length * 3;
    return st === max ? 'ouro' : st >= max * 0.66 ? 'prata' : 'bronze';
  }
  const anyTrophy = p => MM.Q.GROUPS.some(g => trophyTier(p, g));

  /* ---------- medalhas ---------- */
  const MEDALS = [
    { id: 'decolagem', name: 'Primeira Decolagem', desc: 'Conclua sua primeira missão.', color: '#ef476f', glyph: 'rocket', test: p => missionsDone(p) >= 1 },
    { id: 'acertos10', name: 'Mente Brilhante', desc: 'Acerte 10 desafios.', color: '#ff9f1c', glyph: 'bulb', test: p => p.correct >= 10 },
    { id: 'acertos50', name: 'Cérebro Turbo', desc: 'Acerte 50 desafios.', color: '#f4a100', glyph: 'bolt', test: p => p.correct >= 50 },
    { id: 'acertos200', name: 'Supernova', desc: 'Acerte 200 desafios.', color: '#d62828', glyph: 'star', test: p => p.correct >= 200 },
    { id: 'seq5', name: 'Sequência de Foguete', desc: 'Acerte 5 seguidos.', color: '#3a86ff', glyph: 'flame', test: p => p.bestStreak >= 5 },
    { id: 'seq10', name: 'Velocidade da Luz', desc: 'Acerte 10 seguidos.', color: '#7b2cbf', glyph: 'flame', test: p => p.bestStreak >= 10 },
    { id: 'perfeito', name: 'Missão Perfeita', desc: 'Termine uma missão sem errar nada.', color: '#2a9d8f', glyph: 'check', test: p => p.perfects >= 1 },
    { id: 'semdica', name: 'Sem Ajuda', desc: 'Termine uma missão sem usar dicas.', color: '#118ab2', glyph: 'moon', test: p => p.noHintMissions >= 1 },
    { id: 'estrelas3x5', name: 'Constelação', desc: 'Ganhe 3 estrelas em 5 missões.', color: '#ffb703', glyph: 'star', test: p => threeStarCount(p) >= 5 },
    { id: 'cronometro', name: 'Relógio Cósmico', desc: 'Termine uma missão com o cronômetro ligado.', color: '#06d6a0', glyph: 'clock', test: p => p.timedMissions >= 1 },
    { id: 'persistente', name: 'Nunca Desista', desc: 'Conclua uma missão em que você tinha errado antes.', color: '#ff5d8f', glyph: 'heart', test: p => p.comebacks >= 1 },
    { id: 'viajante', name: 'Viajante Galáctico', desc: 'Jogue missões de 2 faixas diferentes.', color: '#8338ec', glyph: 'planet', test: p => p.groupsPlayed.length >= 2 },
    { id: 'moedas100', name: 'Cofre Espacial', desc: 'Junte 100 moedas.', color: '#e9c46a', glyph: 'coin', test: p => p.coins >= 100 || p.purchases >= 2 },
    { id: 'colecionador', name: 'Colecionador', desc: 'Desbloqueie 2 itens no Hangar.', color: '#43aa8b', glyph: 'gift', test: p => p.purchases >= 2 },
    { id: 'campeao', name: 'Campeão da Faixa', desc: 'Conquiste um troféu.', color: '#f77f00', glyph: 'trophy', test: anyTrophy },
  ];

  /** Verifica medalhas novas; devolve a lista das recém-conquistadas. */
  function checkMedals(p) {
    const fresh = [];
    MEDALS.forEach(m => { if (!p.medals.includes(m.id) && m.test(p)) { p.medals.push(m.id); fresh.push(m); } });
    return fresh;
  }

  /* ---------- loja / desbloqueáveis ---------- */
  /** Como um item se desbloqueia: por moedas, por medalhas, por estrelas ou por troféu. */
  function lockInfo(p, item) {
    if (item.medals) return { ok: p.medals.length >= item.medals, how: 'Ganhe ' + item.medals + ' medalhas', free: true };
    if (item.stars3) return { ok: threeStarCount(p) >= item.stars3 || totalStars(p) >= 45, how: 'Junte 45 estrelas', free: true };
    if (item.trophy) return { ok: anyTrophy(p), how: 'Conquiste um troféu', free: true };
    return { ok: p.coins >= item.price, how: item.price + ' moedas', free: item.price === 0 };
  }

  /* ---------- mensagens ---------- */
  const PRAISE = ['ISSO! Você conseguiu!', 'Incrível!', 'Mandou bem!', 'Você é fera!', 'Uau, que cérebro!', 'Isso aí!', 'Show de bola!', 'Acertou em cheio!', 'Brilhante como uma estrela!', 'Que orgulho!'];
  const STREAK = ['Sequência de foguete!', 'Ninguém te segura!', 'Você está voando!'];
  const KIND = ['Quase lá! Vamos ver juntos.', 'Tudo bem! Errar faz parte de aprender.', 'Boa tentativa! Olha só como se faz:', 'Sem problemas! Na próxima você consegue.', 'Respira e continua — você está aprendendo!'];
  const TIMEOUT = ['O tempo acabou, sem problemas! Veja a resposta:', 'Tudo bem ir com calma. Veja como se faz:'];
  const pick = a => a[Math.floor(Math.random() * a.length)];

  function resultMessage(done, acc) {
    if (!done) return 'As vidas acabaram, mas você aprendeu muito! Vamos tentar de novo? Você consegue!';
    if (acc >= 0.9) return 'Parabéns! Você é um verdadeiro mestre da matemática!';
    if (acc >= 0.7) return 'Missão cumprida! Você mandou muito bem!';
    return 'Missão cumprida! Cada desafio deixa você mais forte!';
  }

  MM.Rewards = {
    MEDALS, checkMedals, starsFor, missionStars, totalStars, missionsDone, trophyTier, lockInfo, resultMessage,
    praise: streak => (streak >= 3 && Math.random() < 0.5 ? pick(STREAK) : pick(PRAISE)),
    kind: () => pick(KIND), timeout: () => pick(TIMEOUT),
  };
})(typeof window !== 'undefined' ? window : globalThis);
