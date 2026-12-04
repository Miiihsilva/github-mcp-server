/**
 * MISSÃO MATEMÁTICA — armazenamento local (localStorage).
 * Guarda apenas apelido, faixa etária e progresso de jogo, só neste aparelho.
 * Se o navegador bloquear o localStorage, o jogo continua com memória temporária.
 */
(function (root) {
  'use strict';
  const MM = (root.MM = root.MM || {});
  const KEY = 'missaoMatematica.v1';

  const defaults = () => ({
    players: {},
    currentId: null,
    settings: { sound: true, voice: true, timer: false, autoNext: true, calm: false },
  });

  let mem = null;
  let persistent = true;

  function load() {
    if (mem) return mem;
    try {
      const raw = root.localStorage.getItem(KEY);
      mem = raw ? Object.assign(defaults(), JSON.parse(raw)) : defaults();
      mem.settings = Object.assign(defaults().settings, mem.settings);
    } catch (e) {
      persistent = false;
      mem = defaults();
    }
    return mem;
  }
  function save() {
    if (!persistent) return;
    try { root.localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { persistent = false; }
  }

  /** Cria o perfil de um jogador (somente apelido + personagem). */
  function newPlayer(name, avatarId) {
    return {
      id: MM.U.uid(), name, avatar: avatarId, rocket: 'classico', group: null, createdAt: Date.now(),
      points: 0, coins: 0, correct: 0, wrong: 0, bestStreak: 0, hintsUsed: 0, played: 0,
      missions: {}, medals: [], owned: { avatars: [avatarId], rockets: ['classico'] },
      groupsPlayed: [], noHintMissions: 0, perfects: 0, timedMissions: 0, comebacks: 0, purchases: 0,
    };
  }

  const S = {
    get data() { return load(); },
    get persistent() { load(); return persistent; },
    save,
    settings() { return load().settings; },
    setSetting(k, v) { load().settings[k] = v; save(); },
    players() { return Object.values(load().players); },
    current() { const d = load(); return d.currentId ? d.players[d.currentId] || null : null; },
    select(id) { load().currentId = id; save(); },
    create(name, avatarId) {
      const p = newPlayer(name, avatarId);
      load().players[p.id] = p; mem.currentId = p.id; save();
      return p;
    },
    remove(id) {
      const d = load(); delete d.players[id];
      if (d.currentId === id) d.currentId = null;
      save();
    },
    /** Zera o progresso mantendo apelido e personagem. */
    reset(id) {
      const d = load(), old = d.players[id];
      if (!old) return;
      const p = newPlayer(old.name, old.avatar); p.id = old.id;
      d.players[id] = p; save();
    },
  };

  MM.Store = S;
})(typeof window !== 'undefined' ? window : globalThis);
