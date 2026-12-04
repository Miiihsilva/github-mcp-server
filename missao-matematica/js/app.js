/**
 * MISSÃO MATEMÁTICA — aplicação: navegação entre telas e renderização de
 * jogadores, faixas etárias, mapa de missões, conquistas, hangar, ranking e
 * configurações.
 */
(function (root) {
  'use strict';
  const MM = (root.MM = root.MM || {});
  const { $, $$, esc, icon } = MM.U;
  const S = MM.Store, R = MM.Rewards, A = MM.Art, Q = MM.Q;

  const groupById = id => Q.GROUPS.find(g => g.id === id);

  /* ---------- barra superior ---------- */
  function refreshChip() {
    const p = S.current(), c = $('#chipPlayer');
    c.hidden = !p;
    if (p) c.innerHTML = A.avatar(p.avatar, 'mini') + '<span class="chip-name">' + esc(p.name) + '</span><span class="chip-coins">' + icon('coin') + p.coins + '</span>';
  }
  function refreshSoundBtn() {
    const on = S.settings().sound, b = $('#btnSound');
    b.innerHTML = icon(on ? 'sound' : 'mute');
    b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Som ligado' : 'Som desligado');
  }
  function applyCalm() { document.body.classList.toggle('calm', !!S.settings().calm); }

  /* ---------- navegação ---------- */
  function go(target) {
    MM.Sound.play('click');
    if (target === 'play') return S.current() ? openGroups() : openPlayers();
    if (target === 'howto') { MM.Sound.speak('Eu sou o Pandu e vou com você em cada missão. Escolha sua idade, viaje pelo mapa e responda os desafios. Se precisar, toque na lâmpada que eu te dou uma dica!'); return MM.UI.show('howto'); }
    if (target === 'achievements') return openAchievements();
    if (target === 'hangar') return openHangar();
    if (target === 'ranking') return openRanking();
    if (target === 'home') return openHome();
  }
  function openHome() { delete document.body.dataset.group; MM.UI.show('home', { resetHistory: true }); }
  function back() {
    MM.Sound.play('click');
    if (MM.UI.current === 'game') return MM.Game.quit();
    if (MM.UI.current === 'result' || MM.UI.current === 'groups') {
      const p = S.current();
      if (MM.UI.current === 'result' && p && p.group) return openMap(p.group);
      return openHome();
    }
    if (MM.UI.current === 'map') return openGroups();
    const prev = MM.UI.prev();
    if (prev === 'game' || prev === 'result') return openHome();
    rerender(prev);
    MM.UI.show(prev, { noHistory: true });
  }
  function rerender(name) {
    if (name === 'players') renderPlayers();
    if (name === 'groups') renderGroups();
    if (name === 'map') { const p = S.current(); if (p && p.group) renderMap(p.group); }
    if (name === 'achievements') renderAchievements();
    if (name === 'hangar') renderHangar();
    if (name === 'ranking') renderRanking();
  }

  /* ---------- jogadores ---------- */
  const freeAvatars = () => A.AVATARS.filter(a => a.price === 0 && !a.medals && !a.trophy);
  let pickAvatar = 'robo-azul';
  function openPlayers() { renderPlayers(); MM.UI.show('players'); }
  function renderPlayers() {
    const list = S.players().sort((a, b) => b.points - a.points);
    const cur = S.current();
    $('#playerList').innerHTML = list.length ? list.map(p =>
      '<button class="pcard ' + (cur && cur.id === p.id ? 'current' : '') + '" data-id="' + p.id + '">' + A.avatar(p.avatar) +
      '<span class="pc-name">' + esc(p.name) + '</span><span class="pc-meta">' + icon('star') + p.points + ' pontos' +
      (p.group ? ' · ' + esc(groupById(p.group).name) : '') + '</span></button>').join('')
      : '<p class="empty">Ainda não há jogadores neste aparelho. Crie o primeiro aqui ao lado!</p>';
    $$('#playerList .pcard').forEach(b => b.addEventListener('click', () => { MM.Sound.play('click'); S.select(b.dataset.id); refreshChip(); openGroups(); }));
    $('#npAvatars').innerHTML = freeAvatars().map(a =>
      '<button type="button" role="radio" class="av-opt ' + (a.id === pickAvatar ? 'sel' : '') + '" aria-checked="' + (a.id === pickAvatar) + '" data-id="' + a.id + '" aria-label="' + esc(a.name) + '">' + A.avatar(a.id) + '<span>' + esc(a.name) + '</span></button>').join('');
    $$('#npAvatars .av-opt').forEach(b => b.addEventListener('click', () => {
      pickAvatar = b.dataset.id; MM.Sound.play('click');
      $$('#npAvatars .av-opt').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-checked', x === b); });
    }));
    $('#npErr').hidden = true;
  }
  $('#newPlayerForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#npName').value.trim().replace(/\s+/g, ' ');
    const err = msg => { $('#npErr').textContent = msg; $('#npErr').hidden = false; $('#npName').focus(); };
    if (name.length < 2) return err('O apelido precisa ter pelo menos 2 letras.');
    if (S.players().some(p => p.name.toLowerCase() === name.toLowerCase())) return err('Já existe um jogador com esse apelido. Que tal outro?');
    S.create(name, pickAvatar);
    $('#npName').value = '';
    MM.Sound.play('coin');
    refreshChip();
    MM.UI.toast(A.avatar(pickAvatar, 'mini') + '<div><small>Bem-vindo(a) à tripulação!</small><b>' + esc(name) + '</b></div>');
    openGroups();
  });
  $('#npName').addEventListener('input', () => { $('#npErr').hidden = true; });

  /* ---------- faixas etárias ---------- */
  function openGroups() { renderGroups(); delete document.body.dataset.group; MM.UI.show('groups'); MM.Sound.speak('Quantos anos você tem? Escolha sua tripulação!'); }
  function renderGroups() {
    const p = S.current();
    $('#groupList').innerHTML = Q.GROUPS.map((g, i) => {
      const st = p ? R.totalStars(p, g.id) : 0, max = g.missions.length * 3;
      const tier = p && R.trophyTier(p, g);
      const m0 = g.missions[Math.min(i + 1, g.missions.length - 1)];
      return '<button class="gcard ' + (p && p.group === g.id ? 'current' : '') + '" data-id="' + g.id + '" style="--acc:' + g.color + '">' +
        '<span class="g-art">' + A.planet(m0.c[0], m0.c[1], i % 2 === 1, '', 'grp' + i) + '</span>' +
        '<span class="g-ages">' + g.ages + '</span><span class="g-name">' + g.name + '</span><span class="g-blurb">' + g.blurb + '</span>' +
        '<span class="g-prog">' + icon('star') + st + ' / ' + max + (tier ? '<span class="g-tro">' + A.trophy(tier) + '</span>' : '') + '</span></button>';
    }).join('');
    $$('#groupList .gcard').forEach(b => ['mouseenter', 'focus'].forEach(ev => b.addEventListener(ev, () => {
      const g = groupById(b.dataset.id);
      $('#grpSay').textContent = g.name + ' (' + g.ages + '): ' + g.blurb;
    })));
    $$('#groupList .gcard').forEach(b => b.addEventListener('click', () => {
      MM.Sound.play('click');
      const pl = S.current(); pl.group = b.dataset.id; S.save();
      openMap(b.dataset.id);
    }));
  }

  /* ---------- mapa ---------- */
  function openMap(gid) {
    renderMap(gid);
    setTimeout(() => { const t = $('#mapHead .pd-say'); if (t && MM.UI.current === 'map') MM.Sound.speak(t.textContent); }, 300);
    MM.UI.show('map', { title: groupById(gid).name, replace: MM.UI.current === 'result' || MM.UI.current === 'game' });
  }
  function renderMap(gid) {
    const p = S.current(), g = groupById(gid);
    document.body.dataset.group = gid;
    const st = R.totalStars(p, gid), max = g.missions.length * 3, tier = R.trophyTier(p, g);
    const nextIdx = g.missions.findIndex(m => !(p.missions[m.id] && p.missions[m.id].done));
    const say = nextIdx === -1 ? 'Você concluiu todas as missões! ' + MM.Pandu.say('finish') + ' Que tal buscar 3 estrelas em cada uma?'
      : 'Próxima missão: ' + g.missions[nextIdx].name + ', sobre ' + g.missions[nextIdx].topic.toLowerCase() + '. Toque no planeta brilhante para começar!';
    $('#mapHead').innerHTML = '<div class="pd-host"><div class="pd-mini">' + A.mascot(nextIdx === -1 ? 'cheer' : 'happy') + '</div><div><p class="mh-ages">' + g.ages + '</p><h2 class="h2">' + g.name + '</h2>' +
      '<p class="bubble pd-say">' + esc(say) + '</p></div></div>' +
      '<div class="mh-side"><span class="pill">' + icon('star') + st + ' / ' + max + '</span>' + A.trophy(tier || 'none', 'mh-tro') +
      '<button class="btn btn-small btn-ghost" id="mapSwitch">' + icon('user') + 'Trocar idade</button></div>';
    $('#mapSwitch').onclick = () => { MM.Sound.play('click'); openGroups(); };
    $('#mapList').innerHTML = g.missions.map((m, i) => {
      const rec = p.missions[m.id] || {};
      const unlocked = i === 0 || (p.missions[g.missions[i - 1].id] || {}).done;
      const isNext = i === nextIdx;
      const stars = [1, 2, 3].map(k => '<svg class="ms ' + (k <= (rec.stars || 0) ? 'on' : '') + '"><use href="#i-star"/></svg>').join('');
      return '<li class="mnode ' + (unlocked ? '' : 'locked ') + (isNext ? 'next ' : '') + (rec.done ? 'done ' : '') + (m.boss ? 'boss' : '') + '">' +
        '<button class="mbtn" data-i="' + i + '" ' + (unlocked ? '' : 'aria-disabled="true"') + ' aria-label="Missão ' + (i + 1) + ': ' + esc(m.name) + (unlocked ? '' : ' (bloqueada)') + '">' +
        '<span class="m-planet">' + A.planet(m.c[0], m.c[1], m.ring, '', m.id) + (unlocked ? '' : '<span class="m-lock">' + icon('lock') + '</span>') +
        (isNext ? '<span class="m-rocket">' + A.rocket(p.rocket) + '</span>' : '') + '</span>' +
        '<span class="m-info"><span class="m-num">Missão ' + (i + 1) + (m.boss ? ' · final' : '') + '</span><span class="m-name">' + esc(m.name) + '</span>' +
        '<span class="m-topic">' + esc(m.topic) + '</span><span class="m-stars">' + stars + '</span></span></button></li>';
    }).join('');
    $$('#mapList .mbtn').forEach(b => b.addEventListener('click', () => {
      const i = Number(b.dataset.i);
      if (b.getAttribute('aria-disabled')) {
        MM.Sound.play('wrong');
        MM.UI.toast(icon('lock') + '<div>Conclua a missão <b>' + esc(g.missions[i - 1].name) + '</b> para liberar esta.</div>');
        return;
      }
      MM.Sound.play('click');
      MM.Game.start(gid, i);
    }));
  }

  /* ---------- conquistas ---------- */
  function needPlayer(box, what) {
    $(box).innerHTML = '<div class="empty-state">' + A.mascot('think') + '<h2 class="h2">Ainda não tem ' + what + ' aqui</h2>' +
      '<p>Crie um jogador para começar a colecionar.</p><button class="btn btn-go" id="np-' + box.slice(1) + '">' + icon('plus') + 'Criar jogador</button></div>';
    $('#np-' + box.slice(1)).onclick = () => { MM.Sound.play('click'); openPlayers(); };
  }
  function openAchievements() { renderAchievements(); MM.UI.show('achievements'); }
  function renderAchievements() {
    const p = S.current();
    if (!p) return needPlayer('#achBox', 'conquistas');
    const total = p.correct + p.wrong;
    const acc = total ? Math.round((p.correct / total) * 100) : 0;
    const allM = Q.GROUPS.reduce((s, g) => s + g.missions.length, 0);
    const stats = [
      ['star', p.points, 'pontos'], ['coin', p.coins, 'moedas'], ['check', p.correct, 'acertos'], ['redo', p.wrong, 'erros (fazem parte!)'],
      ['bolt', acc + '%', 'precisão'], ['map', R.missionsDone(p) + ' / ' + allM, 'missões concluídas'], ['flame', p.bestStreak, 'maior sequência'], ['medal', p.medals.length + ' / ' + R.MEDALS.length, 'medalhas'],
    ];
    $('#achBox').innerHTML =
      '<div class="pd-host"><div class="pd-mini">' + A.mascot(p.medals.length ? 'cheer' : 'encourage') + '</div><p class="bubble pd-say">' +
      esc(p.medals.length ? 'Uau, ' + p.name + '! Você já tem ' + p.medals.length + (p.medals.length === 1 ? ' medalha' : ' medalhas') + ' e ' + R.totalStars(p) + ' estrelas. Estou muito orgulhoso!' : 'Ainda sem medalhas? Sem problemas! Cada missão te deixa mais perto da primeira.') + '</p></div>' +
      '<div class="ach-head">' + A.avatar(p.avatar) + '<div><h2 class="h2">' + esc(p.name) + '</h2><p class="sub">' +
      (p.group ? 'Tripulação: ' + esc(groupById(p.group).name) + ' (' + groupById(p.group).ages + ')' : 'Escolha uma faixa de idade para começar') + '</p></div></div>' +
      '<div class="stat-grid">' + stats.map(s => '<div class="rs">' + icon(s[0]) + '<b>' + s[1] + '</b><span>' + s[2] + '</span></div>').join('') + '</div>' +
      '<h3 class="h3">Troféus</h3><div class="trophies">' + Q.GROUPS.map(g => {
        const t = R.trophyTier(p, g);
        return '<div class="tro ' + (t ? 'got' : '') + '">' + A.trophy(t || 'none') + '<b>' + esc(g.name) + '</b><span>' +
          (t ? 'Troféu de ' + t : R.totalStars(p, g.id) + ' / ' + g.missions.length * 3 + ' estrelas') + '</span></div>';
      }).join('') + '</div><p class="help">Conclua todas as missões de uma faixa para ganhar o troféu. Bronze: concluiu tudo · Prata: 2/3 das estrelas · Ouro: todas as estrelas.</p>' +
      '<h3 class="h3">Medalhas</h3><div class="medals">' + R.MEDALS.map(m => {
        const got = p.medals.includes(m.id);
        return '<div class="medal-card ' + (got ? 'got' : '') + '">' + A.medal(got ? m.color : '#3a4580', m.glyph) +
          '<b>' + esc(m.name) + '</b><span>' + esc(m.desc) + '</span>' + (got ? '' : '<i class="lk">' + icon('lock') + '</i>') + '</div>';
      }).join('') + '</div>';
  }

  /* ---------- hangar ---------- */
  let hangarTab = 'avatars';
  function openHangar() { renderHangar(); MM.UI.show('hangar'); }
  function renderHangar() {
    const p = S.current();
    if (!p) return needPlayer('#hangarBox', 'itens');
    const isAv = hangarTab === 'avatars';
    const items = isAv ? A.AVATARS : A.ROCKETS;
    const owned = isAv ? p.owned.avatars : p.owned.rockets;
    const using = isAv ? p.avatar : p.rocket;
    $('#hangarBox').innerHTML =
      '<div class="hangar-head"><div><h2 class="h2">Hangar</h2><p class="sub">Troque moedas por personagens e foguetes. Alguns itens especiais são liberados por conquistas!</p></div>' +
      '<span class="pill big">' + icon('coin') + p.coins + ' moedas</span></div>' +
      '<div class="tabs" role="tablist"><button role="tab" class="tab ' + (isAv ? 'on' : '') + '" aria-selected="' + isAv + '" data-t="avatars">' + icon('user') + 'Personagens</button>' +
      '<button role="tab" class="tab ' + (!isAv ? 'on' : '') + '" aria-selected="' + !isAv + '" data-t="rockets">' + icon('rocket') + 'Foguetes</button></div>' +
      '<div class="shop">' + items.map(it => {
        const has = owned.includes(it.id), inUse = using === it.id, li = R.lockInfo(p, it);
        let btn;
        if (inUse) btn = '<button class="btn btn-small btn-ghost" disabled>' + icon('check') + 'Em uso</button>';
        else if (has) btn = '<button class="btn btn-small btn-blue" data-act="use" data-id="' + it.id + '">Usar</button>';
        else if (li.free && li.ok) btn = '<button class="btn btn-small btn-go" data-act="get" data-id="' + it.id + '">' + icon('gift') + 'Liberar</button>';
        else if (li.free) btn = '<button class="btn btn-small btn-ghost" disabled>' + icon('lock') + esc(li.how) + '</button>';
        else btn = '<button class="btn btn-small ' + (li.ok ? 'btn-go' : 'btn-ghost') + '" data-act="buy" data-id="' + it.id + '"' + (li.ok ? '' : ' disabled') + '>' + icon('coin') + it.price + '</button>';
        return '<div class="item ' + (inUse ? 'using' : '') + '">' + (isAv ? A.avatar(it.id) : A.rocket(it.id)) + '<b>' + esc(it.name) + '</b>' + btn + '</div>';
      }).join('') + '</div>';
    $$('#hangarBox .tab').forEach(t => t.onclick = () => { MM.Sound.play('click'); hangarTab = t.dataset.t; renderHangar(); });
    $$('#hangarBox [data-act]').forEach(b => b.onclick = () => {
      const it = items.find(x => x.id === b.dataset.id);
      if (b.dataset.act === 'buy') { if (p.coins < it.price) return; p.coins -= it.price; }
      if (b.dataset.act !== 'use') {
        owned.push(it.id); p.purchases++;
        MM.Sound.play('coin');
        MM.UI.toast((isAv ? A.avatar(it.id, 'mini') : A.rocket(it.id, 'mini')) + '<div><small>Desbloqueado!</small><b>' + esc(it.name) + '</b></div>');
        R.checkMedals(p).forEach(MM.UI.medalToast);
      } else MM.Sound.play('click');
      if (isAv) p.avatar = it.id; else p.rocket = it.id;
      S.save(); refreshChip(); renderHangar();
    });
  }

  /* ---------- ranking ---------- */
  function openRanking() { renderRanking(); MM.UI.show('ranking'); }
  function renderRanking() {
    const list = S.players().sort((a, b) => b.points - a.points || R.totalStars(b) - R.totalStars(a));
    const cur = S.current();
    if (!list.length) return needPlayer('#rankBox', 'jogadores no ranking');
    $('#rankBox').innerHTML = '<h2 class="h2">Ranking da nave</h2><p class="sub">Jogadores deste aparelho, por pontos.</p><ol class="rank">' +
      list.map((p, i) => '<li class="' + (cur && cur.id === p.id ? 'me' : '') + (i < 3 ? ' top top' + (i + 1) : '') + '"><span class="pos">' + (i + 1) + '</span>' + A.avatar(p.avatar) +
        '<span class="r-name">' + esc(p.name) + '<small>' + (p.group ? esc(groupById(p.group).name) : 'sem tripulação') + '</small></span>' +
        '<span class="r-vals"><span>' + icon('star') + p.points + '</span><small>' + R.totalStars(p) + ' estrelas · ' + p.medals.length + ' medalhas</small></span></li>').join('') + '</ol>';
  }

  /* ---------- configurações ---------- */
  const TOGGLES = [
    ['sound', 'Sons', 'Efeitos de acerto, moedas e conquistas.'],
    ['voice', 'Narração do Pandu', 'O Pandu narra perguntas, dicas e reações em português.'],
    ['timer', 'Cronômetro', 'Tempo para cada desafio, com bônus de rapidez. Desligado = sem limite de tempo.'],
    ['autoNext', 'Avançar sozinho', 'Passa para o próximo desafio depois do feedback.'],
    ['calm', 'Modo calmo', 'Menos animações e movimentos na tela.'],
  ];
  function openSettings() {
    const s = S.settings(), p = S.current();
    MM.UI.modal({
      title: 'Configurações',
      body: '<div class="toggles">' + TOGGLES.map(([k, l, d]) =>
        '<button class="toggle" role="switch" aria-checked="' + !!s[k] + '" data-k="' + k + '"><span class="t-text"><b>' + l + '</b><small>' + d + '</small></span><span class="sw" aria-hidden="true"></span></button>').join('') + '</div>' +
        (MM.Game.active && s.timer !== undefined ? '<p class="help">Mudanças no cronômetro valem a partir da próxima missão.</p>' : '') +
        (p ? '<div class="danger"><p class="lbl">Jogador: <b>' + esc(p.name) + '</b></p><div class="danger-row">' +
          '<button class="btn btn-small btn-ghost" id="setSwitch">' + icon('user') + 'Trocar jogador</button>' +
          '<button class="btn btn-small btn-ghost" id="setReset">' + icon('redo') + 'Recomeçar progresso</button>' +
          '<button class="btn btn-small btn-ghost" id="setDel">Excluir jogador</button></div></div>' : '') +
        (S.persistent ? '' : '<p class="help warn">Este navegador não permite salvar dados: o progresso vale só enquanto a página estiver aberta.</p>'),
      actions: [{ label: 'Pronto', cls: 'btn-go' }],
      onOpen: m => {
        $$('.toggle', m).forEach(t => t.addEventListener('click', () => {
          const k = t.dataset.k, v = !S.settings()[k];
          S.setSetting(k, v); t.setAttribute('aria-checked', v);
          if (k === 'sound') refreshSoundBtn();
          if (k === 'calm') applyCalm();
          MM.Sound.play('click');
        }));
        const sw = $('#setSwitch', m), rs = $('#setReset', m), dl = $('#setDel', m);
        if (sw) sw.onclick = () => { MM.UI.close(); const doIt = () => openPlayers(); MM.Game.active ? MM.Game.quit(doIt) : doIt(); };
        if (rs) rs.onclick = () => confirmDanger('Recomeçar o progresso de ' + p.name + '?', 'Pontos, moedas, estrelas, medalhas e itens voltam do zero. O apelido continua.', 'Sim, recomeçar', () => { S.reset(p.id); });
        if (dl) dl.onclick = () => confirmDanger('Excluir o jogador ' + p.name + '?', 'Todo o progresso deste jogador será apagado deste aparelho.', 'Sim, excluir ' + p.name, () => { S.remove(p.id); });
      },
    });
  }
  function confirmDanger(title, text, label, fn) {
    MM.UI.close();
    MM.UI.modal({
      title, body: '<p>' + esc(text) + '</p>',
      actions: [{ label: 'Cancelar', cls: 'btn-go' }, { label: esc(label), cls: 'btn-danger', onClick: () => { if (MM.Game.active) MM.Game.quit(() => {}); fn(); refreshChip(); setTimeout(openHome, 0); } }],
    });
  }

  /* ---------- inicialização ---------- */
  function init() {
    $('#grpPandu').innerHTML = A.mascot('happy');
    $('#howPandu').innerHTML = A.mascot('encourage');
    let greeted = false;
    $('#homePandu').addEventListener('click', () => {
      const line = greeted ? MM.Pandu.say('tap') : $('#homeBubble').textContent;
      greeted = true;
      $('#homeBubble').textContent = line; MM.Sound.speak(line); MM.Sound.play('click');
      const h = $('#homePandu'); h.classList.remove('poke'); void h.offsetWidth; h.classList.add('poke');
    });
    $('#decoA').innerHTML = A.planet('#ffb4a2', '#e5487c', true, '', 'decoA');
    $('#decoB').innerHTML = A.planet('#9be7ff', '#3a5bd9', false, '', 'decoB');
    $$('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
    $('#btnBack').addEventListener('click', back);
    $('#btnSettings').addEventListener('click', () => { MM.Sound.play('click'); openSettings(); });
    $('#btnSound').addEventListener('click', () => { S.setSetting('sound', !S.settings().sound); refreshSoundBtn(); MM.Sound.play('click'); if (!S.settings().sound) MM.Sound.stopSpeech(); });
    $('#chipPlayer').addEventListener('click', () => { MM.Sound.play('click'); const doIt = () => openPlayers(); MM.Game.active ? MM.Game.quit(doIt) : doIt(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented && !MM.UI.modalOpen() && MM.UI.current !== 'home') back(); });
    refreshSoundBtn(); refreshChip(); applyCalm();
    const p = S.current();
    if (p) $('#homeBubble').textContent = 'Olá, ' + p.name + '! Que bom te ver de novo. Vamos aprender matemática juntos?';
    MM.UI.show('home', { noHistory: true, noFocus: true });
  }

  MM.App = { openMap, openHome, openPlayers, openGroups, refreshChip, go };
  init();
})(typeof window !== 'undefined' ? window : globalThis);
