/**
 * MISSÃO MATEMÁTICA — motor da partida.
 * Controla perguntas, respostas (toque, teclado numérico na tela ou teclado
 * físico), vidas, pontos, moedas, dicas, cronômetro opcional, feedback e o
 * resultado final da missão.
 */
(function (root) {
  'use strict';
  const MM = (root.MM = root.MM || {});
  const { $, $$, esc, icon } = MM.U;
  const R = MM.Rewards;

  let st = null;          // estado da missão em andamento
  let tTimer = null;      // cronômetro da pergunta
  let tAuto = null;       // avanço automático

  const player = () => MM.Store.current();
  const settings = () => MM.Store.settings();
  const save = () => MM.Store.save();

  let tIdle = null;
  /** Atualiza o Pandu (humor + fala) e narra a fala em português. */
  function setPi(mood, msg, speak) {
    if (mood === 'calm') mood = 'sad';
    const el = $('#gPi svg');
    if (speak && msg) MM.Sound.speak(msg);
    if (el) { el.dataset.mood = mood; el.classList.remove('bounce'); requestAnimationFrame(() => el.classList.add('bounce')); }
    if (msg !== undefined) $('#gBubble').textContent = msg;
  }

  /* ---------- início ---------- */
  function start(groupId, missionIndex) {
    const p = player();
    const g = MM.Q.GROUPS.find(x => x.id === groupId);
    const m = g.missions[missionIndex];
    clearTimers();
    st = {
      g, m, qs: MM.Q.buildMission(groupId, missionIndex), i: 0, lives: g.lives, points: 0, coins: 0,
      correct: 0, wrong: 0, streak: 0, hints: 3, hintsUsed: 0, answered: false, typed: '',
      timerOn: !!settings().timer, newMedals: [],
    };
    if (!p.groupsPlayed.includes(g.id)) p.groupsPlayed.push(g.id);
    p.played++;
    R.checkMedals(p).forEach(x => { st.newMedals.push(x); setTimeout(() => MM.UI.medalToast(x), 600); }); save();
    document.body.dataset.group = g.id;
    $('#gPi').innerHTML = MM.Art.mascot('happy');
    $('#gPi').onclick = () => { if (st && !st.answered) { setPi('encourage', 'Estou aqui com você! ' + st.qs[st.i].tip.replace(/<[^>]+>/g, ' '), false); armIdle(); } };
    $('#gMission').textContent = m.name;
    MM.UI.show('game', { title: m.name, noFocus: true });
    renderQuestion();
  }

  /* ---------- pergunta ---------- */
  function renderQuestion() {
    const q = st.qs[st.i];
    st.answered = false; st.typed = ''; st.qHints = 0;
    $('#gHint').classList.remove('nudge');
    $('#gFeedback').hidden = true;
    $('#gFeedback').classList.remove('on', 'ok', 'bad');
    $('#gPrompt').textContent = q.prompt;
    $('#gVisual').innerHTML = q.visual || '';
    $('#gVisual').hidden = !q.visual;
    $('#gTip').hidden = true;
    $('#gCard').classList.toggle('story', !!q.story);
    $('#gCard').classList.remove('enter'); void $('#gCard').offsetWidth; $('#gCard').classList.add('enter');

    const box = $('#gAnswers');
    if (q.type === 'choice') {
      box.className = 'answers ' + (q.layout === 'pics' ? 'pics-opts' : '') + (q.bigOpts ? ' big' : '') + (q.options.length === 3 ? ' three' : '');
      box.innerHTML = q.options.map((o, k) =>
        '<button class="opt" data-v="' + esc(o.v) + '" aria-label="Opção ' + (k + 1) + ': ' + esc(o.a || o.v) + '"><span class="key" aria-hidden="true">' + (k + 1) + '</span>' + o.h + '</button>').join('');
      $$('.opt', box).forEach(b => b.addEventListener('click', () => answer(b.dataset.v, b)));
    } else {
      box.className = 'answers typed';
      const neg = st.g.id === 'g4';
      box.innerHTML =
        '<div class="display" aria-live="polite">' + (q.unitPre ? '<span class="aff">' + esc(q.unitPre) + '</span>' : '') +
        (q.prefix ? '<span class="aff">' + esc(q.prefix) + '</span>' : '') +
        '<output id="gTyped" class="typed-val" aria-label="Sua resposta"></output>' +
        (q.unit ? '<span class="aff">' + esc(q.unit) + '</span>' : '') + '</div>' +
        '<div class="keypad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => '<button class="key-b" data-k="' + n + '">' + n + '</button>').join('') +
        (neg ? '<button class="key-b fn" data-k="-" aria-label="Trocar sinal">±</button>' : '<button class="key-b fn" data-k="c" aria-label="Limpar">C</button>') +
        '<button class="key-b" data-k="0">0</button><button class="key-b fn" data-k="b" aria-label="Apagar">' + icon('del') + '</button>' +
        '<button class="btn btn-go key-ok" data-k="ok">' + icon('check') + 'Confirmar</button></div>';
      $$('.key-b, .key-ok', box).forEach(b => b.addEventListener('click', () => press(b.dataset.k)));
      updateTyped();
    }

    // HUD
    const n = st.qs.length;
    $('#gProg').style.width = (st.i / n) * 100 + '%';
    $('#gProgWrap').setAttribute('aria-valuemax', n);
    $('#gProgWrap').setAttribute('aria-valuenow', st.i);
    $('#gCount').textContent = (st.i + 1) + ' de ' + n;
    updateHud();
    $('#gSpeak').hidden = !MM.Sound.canSpeak();
    const intro = st.i === 0 ? 'Missão ' + st.m.name + ': ' + st.m.topic.toLowerCase() + '. Vamos lá! São ' + n + ' desafios.' : pickLine();
    setPi('think', intro);
    setTimeout(() => { if (st && st.i === 0) MM.Sound.speak(intro + ' ' + qText()); else speakQ(); }, 350);
    armIdle();

    if (st.timerOn) startTimer(); else $('#gTimer').hidden = true;
    $('#gPrompt').focus({ preventScroll: true });
  }

  function pickLine() {
    const left = st.qs.length - st.i;
    if (left === 1) return 'Último desafio! Capricha!';
    if (st.streak >= 3) return 'Você está em sequência: ' + st.streak + ' acertos!';
    return MM.U.pick(['Pense com calma.', 'Você consegue!', 'Leia com atenção.', 'Mais um desafio!', 'Faltam ' + left + ' desafios.']);
  }
  function qText() {
    const q = st && st.qs[st.i];
    if (!q) return '';
    const vis = q.speak ? '' : (q.expr || q.eq || (q.visual && /seq|bigline/.test(q.visual) ? q.visual.replace(/<span class="cell q">\?<\/span>/g, ' quanto? ').replace(/<[^>]+>/g, ' ') : ''));
    return (q.speak || q.prompt) + ' ' + vis;
  }
  function speakQ() { const t = qText(); if (t) MM.Sound.speak(t); }
  /** Se a criança ficar parada: o Pandu incentiva (20 s) e depois cochila (50 s). */
  function armIdle() {
    clearTimeout(tIdle);
    if (!st || st.answered) return;
    tIdle = setTimeout(() => {
      if (!st || st.answered || MM.UI.current !== 'game') return;
      setPi('encourage', MM.Pandu.say('idle'), true);
      $('#gHint').classList.add('nudge');
      tIdle = setTimeout(() => { if (st && !st.answered && !st.timerOn) setPi('sleep', MM.Pandu.say('sleep')); }, 30000);
    }, 20000);
  }

  function updateHud() {
    $('#gLives').innerHTML = Array.from({ length: st.g.lives }, (_, k) => icon('heart', k < st.lives ? 'on' : 'off')).join('');
    $('#gLives').setAttribute('aria-label', st.lives + ' vidas');
    $('#gPoints').textContent = st.points;
    $('#gCoins').textContent = st.coins;
    $('#gHintN').textContent = st.hints;
    $('#gHint').disabled = st.hints === 0;
    const sk = $('#gStreak');
    sk.hidden = st.streak < 2;
    sk.querySelector('b').textContent = '×' + st.streak;
  }

  /* ---------- teclado numérico ---------- */
  function press(k) {
    if (st.answered) return;
    MM.Sound.play('click'); armIdle();
    if (k === 'ok') return confirmTyped();
    if (k === 'b') st.typed = st.typed.slice(0, -1);
    else if (k === 'c') st.typed = '';
    else if (k === '-') st.typed = st.typed.startsWith('-') ? st.typed.slice(1) : '-' + st.typed;
    else if (st.typed.replace('-', '').length < 6)  st.typed = (st.typed === '0' ? '' : st.typed === '-0' ? '-' : st.typed) + k;
    updateTyped();
  }
  function updateTyped() {
    const o = $('#gTyped');
    if (!o) return;
    o.textContent = st.typed ? st.typed.replace('-', '−') : '?';
    o.classList.toggle('empty', !st.typed);
  }
  function confirmTyped() {
    if (!st.typed || st.typed === '-') {
      setPi('think', 'Digite um número primeiro!', true);
      const d = $('.display'); d.classList.remove('shake'); void d.offsetWidth; d.classList.add('shake');
      return;
    }
    answer(String(Number(st.typed)));
  }

  /* ---------- resposta ---------- */
  function isRight(q, v) {
    if (v === null) return false;
    if (q.type === 'choice') return v === q.answer;
    return Number(v) === Number(q.answer);
  }

  function answer(v, btn) {
    if (!st || st.answered) return;
    st.answered = true;
    clearTimeout(tIdle); $('#gHint').classList.remove('nudge');
    stopTimer();
    MM.Sound.stopSpeech();
    const q = st.qs[st.i], p = player();
    const ok = isRight(q, v);
    $$('#gAnswers button').forEach(b => { b.disabled = true; });
    if (q.type === 'choice') {
      $$('#gAnswers .opt').forEach(b => {
        if (b.dataset.v === q.answer) b.classList.add('right');
        else if (b === btn) b.classList.add('wrong');
      });
    } else {
      $('.display').classList.add(ok ? 'right' : 'wrong');
    }

    let reward = '';
    if (ok) {
      st.correct++; st.streak++;
      const bonus = Math.min(st.streak - 1, 5) * 2;
      const speed = st.timerOn ? Math.ceil((st.left / st.total) * 5) : 0;
      const pts = 10 + bonus + speed;
      const coins = 1 + (st.streak % 5 === 0 ? 3 : 0);
      st.points += pts; st.coins += coins;
      p.points += pts; p.coins += coins; p.correct++;
      p.bestStreak = Math.max(p.bestStreak, st.streak);
      MM.Sound.play('correct'); setTimeout(() => MM.Sound.play('coin'), 260);
      const line = MM.Pandu.say('correct');
      setPi('cheer', line);
      setTimeout(() => MM.Sound.speak(line), 500);
      reward = '<span>' + icon('star') + '+' + pts + ' pontos</span><span>' + icon('coin') + '+' + coins + (coins > 1 ? ' moedas' : ' moeda') + '</span>' +
        (bonus ? '<span class="bonus">' + icon('flame') + 'bônus de sequência</span>' : '') + (speed ? '<span class="bonus">' + icon('clock') + 'rapidez</span>' : '');
    } else {
      st.wrong++; st.streak = 0; st.lives--;
      p.wrong++;
      MM.Sound.play('wrong');
      setPi('sad', st.lives > 0 ? MM.Pandu.say('wrong') : MM.Pandu.say('retry'));
      const shown = q.prefix === 'R$' ? q.answer + ' reais' : q.answer + (q.unit ? ' ' + q.unit : '');
      setTimeout(() => MM.Sound.speak($('#gBubble').textContent + ' A resposta certa é ' + (q.layout === 'pics' ? 'o grupo com ' + q.answer : shown) + '. ' + q.explain), 400);
    }
    updateHud();
    st.newMedals.push(...R.checkMedals(p).map(m => (MM.UI.medalToast(m), m)));
    save();
    showFeedback(ok, q, v === null, reward);
  }

  function showFeedback(ok, q, timedOut, reward) {
    const fb = $('#gFeedback');
    const ansHtml = q.type === 'choice' && q.options && q.layout === 'pics'
      ? '' : '<b class="ans">' + (q.prefix ? esc(q.prefix) + ' ' : '') + MM.U.fhtml(q.answer) + (q.unit ? ' ' + esc(q.unit) : '') + '</b>';
    $('#fbTitle').innerHTML = ok ? icon('check') + esc(R.praise(st.streak)) : esc(timedOut ? R.timeout() : R.kind());
    $('#fbExplain').innerHTML = (ok ? '' : '<span class="fb-ans">A resposta certa é ' + (ansHtml || 'o grupo destacado') + '.</span> ') + q.explain;
    $('#fbReward').innerHTML = reward;
    fb.classList.toggle('ok', ok); fb.classList.toggle('bad', !ok);
    fb.hidden = false;
    requestAnimationFrame(() => fb.classList.add('on'));
    const bar = $('#fbAuto i');
    bar.style.transition = 'none'; bar.style.width = '0%';
    if (settings().autoNext) {
      const ms = ok ? 2200 : 6500;
      $('#fbAuto').hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = 'width ' + ms + 'ms linear'; bar.style.width = '100%'; }));
      tAuto = setTimeout(next, ms);
    } else $('#fbAuto').hidden = true;
    setTimeout(() => $('#gNext').focus({ preventScroll: true }), 50);
  }

  function next() {
    if (!st || !st.answered) return;
    clearTimeout(tAuto); tAuto = null;
    if (st.lives <= 0) return finish(false);
    st.i++;
    if (st.i >= st.qs.length) return finish(true);
    renderQuestion();
  }

  /* ---------- dicas ---------- */
  function hint() {
    if (!st || st.answered) return;
    const q = st.qs[st.i];
    const tipOpen = !$('#gTip').hidden;
    const opts = $$('#gAnswers .opt:not(.gone)');
    if (tipOpen && (q.type !== 'choice' || opts.length <= 2)) { setPi('think', 'A dica já está aparecendo aqui embaixo!'); return; }
    if (st.hints <= 0) { setPi('think', 'As dicas desta missão acabaram, mas eu confio em você!'); return; }
    st.hints--; st.hintsUsed++; player().hintsUsed++; save();
    MM.Sound.play('hint');
    $('#gTip').innerHTML = icon('bulb') + '<div>' + q.tip + '</div>';
    $('#gTip').hidden = false;
    if (q.type === 'choice' && opts.length > 2 && (tipOpen || opts.length > 3)) {
      const wrongs = opts.filter(b => b.dataset.v !== q.answer);
      const b = MM.U.pick(wrongs);
      b.classList.add('gone'); b.disabled = true;
    }
    setPi('encourage', tipOpen ? 'Tirei mais uma opção errada!' : MM.Pandu.say('hint'));
    MM.Sound.speak((tipOpen ? 'Tirei mais uma opção errada! ' : MM.Pandu.say('hint') + ' ') + q.tip);
    armIdle();
    updateHud();
  }

  /* ---------- cronômetro (opcional) ---------- */
  function startTimer() {
    stopTimer();
    st.total = st.g.time; st.left = st.total;
    $('#gTimer').hidden = false;
    drawTimer();
    tTimer = setInterval(() => {
      st.left--;
      drawTimer();
      if (st.left <= 5 && st.left > 0) MM.Sound.play('tick');
      if (st.left <= 0) { stopTimer(); answer(null); }
    }, 1000);
  }
  function drawTimer() {
    const C = 94.25;
    $('#gTimerRing').style.strokeDashoffset = C * (1 - st.left / st.total);
    $('#gTimerNum').textContent = st.left;
    $('#gTimer').classList.toggle('low', st.left <= 10);
  }
  function stopTimer() { clearInterval(tTimer); tTimer = null; }
  function clearTimers() { stopTimer(); clearTimeout(tAuto); tAuto = null; clearTimeout(tIdle); }

  /* ---------- fim da missão ---------- */
  function finish(done) {
    clearTimers();
    MM.Sound.stopSpeech();
    const p = player(), { g, m } = st;
    const answered = st.correct + st.wrong;
    const acc = answered ? st.correct / answered : 0;
    const stars = done ? R.starsFor(acc) : 0;
    const prev = p.missions[m.id] || {};
    const tierBefore = R.trophyTier(p, g);
    const firstClear = done && !prev.done;
    let bonus = 0;
    if (done) {
      bonus = 5 + stars * 3;
      p.coins += bonus;
      if (st.wrong === 0) p.perfects++;
      if (st.hintsUsed === 0) p.noHintMissions++;
      if (st.timerOn) p.timedMissions++;
      if (prev.hadFail) p.comebacks++;
    }
    p.missions[m.id] = {
      done: !!(prev.done || done), stars: Math.max(prev.stars || 0, stars), best: Math.max(prev.best || 0, st.points),
      attempts: (prev.attempts || 0) + 1, hadFail: !done || st.wrong > 0 || !!prev.hadFail,
    };
    const tierAfter = R.trophyTier(p, g);
    st.newMedals.push(...R.checkMedals(p));
    save();

    const nextM = g.missions[m.index + 1];
    const medalsHtml = st.newMedals.length ? '<div class="res-medals"><h3 class="h3">Medalhas novas</h3><div class="medal-row">' +
      st.newMedals.map(x => '<div class="medal-item">' + MM.Art.medal(x.color, x.glyph) + '<b>' + esc(x.name) + '</b></div>').join('') + '</div></div>' : '';
    const unlock = firstClear && nextM ? '<p class="unlock">' + icon('lock') + 'Nova missão liberada: <b>' + esc(nextM.name) + '</b></p>' : '';
    const troph = tierAfter && tierAfter !== tierBefore ? '<div class="res-trophy">' + MM.Art.trophy(tierAfter) + '<p>Troféu de <b>' + tierAfter + '</b> dos ' + esc(g.name) + '!</p></div>' : '';

    $('#resultBox').innerHTML =
      '<div class="res-hero ' + (done ? 'win' : 'retry') + '">' +
        '<div class="res-pi">' + MM.Art.mascot(done ? 'cheer' : 'calm') + '</div>' +
        '<div class="res-main"><p class="res-mission">' + esc(m.name) + '</p>' +
        '<h2 class="h2">' + esc(done ? 'Missão cumprida!' : 'Vamos tentar de novo?') + '</h2>' +
        '<div class="res-stars" aria-label="' + stars + ' de 3 estrelas">' + [1, 2, 3].map(k => '<svg class="bigstar ' + (k <= stars ? 'on' : '') + '" style="--d:' + (k * 0.25) + 's"><use href="#i-star"/></svg>').join('') + '</div>' +
        '<p class="res-msg">' + esc(R.resultMessage(done, acc)) + '</p></div>' +
      '</div>' +
      '<div class="res-stats">' +
        stat('check', st.correct, 'acertos') + stat('redo', st.wrong, st.wrong === 1 ? 'erro' : 'erros') +
        stat('star', st.points, 'pontos') + stat('coin', st.coins + bonus, 'moedas' + (bonus ? ' (+' + bonus + ' bônus)' : '')) +
      '</div>' + unlock + troph + medalsHtml +
      '<div class="res-actions">' +
        (done && nextM ? '<button class="btn btn-go btn-xl" id="rNext">' + icon('play') + 'Próxima missão</button>' : '') +
        '<button class="btn ' + (done && nextM ? 'btn-blue' : 'btn-go btn-xl') + '" id="rAgain">' + icon('redo') + 'Jogar de novo</button>' +
        '<button class="btn btn-ghost" id="rMap">' + icon('map') + 'Voltar ao mapa</button>' +
      '</div>';
    const gi = g.id, mi = m.index;
    if ($('#rNext')) $('#rNext').onclick = () => start(gi, mi + 1);
    $('#rAgain').onclick = () => start(gi, mi);
    $('#rMap').onclick = () => MM.App.openMap(gi);
    st = null;
    MM.UI.show('result', { replace: true });
    if (done) { MM.Sound.play('win'); if (stars >= 2) MM.UI.confetti(); }
    const resMsg = (done ? 'Missão cumprida! ' : '') + R.resultMessage(done, acc) + ' Você fez ' + stars + (stars === 1 ? ' estrela.' : ' estrelas.');
    setTimeout(() => MM.Sound.speak(resMsg), 600);
    if (firstClear && nextM) setTimeout(() => {
      const pd = $('.res-pi svg');
      if (pd && MM.UI.current === 'result') { pd.dataset.mood = 'surprised'; MM.UI.toast(MM.Art.mascot('surprised', 'mini') + '<div><small>Pandu</small><b>' + esc(MM.Pandu.say('unlock')) + '</b></div>'); MM.Sound.speak(MM.Pandu.say('unlock') + ' ' + nextM.name + ' foi liberada!'); }
    }, 4200);
    MM.App.refreshChip();
  }
  const stat = (ic, v, l) => '<div class="rs">' + icon(ic) + '<b>' + v + '</b><span>' + esc(l) + '</span></div>';

  /* ---------- sair ---------- */
  function quit(after) {
    if (!st) return after && after();
    const wasRunning = !!tTimer;
    stopTimer();
    MM.UI.modal({
      title: 'Sair da missão?',
      body: '<p>Os pontos e moedas que você já ganhou ficam guardados. A missão só conta como concluída se você chegar ao fim.</p>',
      actions: [
        { label: 'Continuar jogando', cls: 'btn-go', onClick: () => { if (wasRunning && st && !st.answered) resumeTimer(); } },
        { label: 'Sair', cls: 'btn-ghost', onClick: () => { const gi = st.g.id; clearTimers(); MM.Sound.stopSpeech(); st = null; (after || (() => MM.App.openMap(gi)))(); } },
      ],
      onClose: () => { if (wasRunning && st && !st.answered && !tTimer) resumeTimer(); },
    });
  }
  function resumeTimer() {
    tTimer = setInterval(() => {
      st.left--; drawTimer();
      if (st.left <= 0) { stopTimer(); answer(null); }
    }, 1000);
  }

  /* ---------- teclado físico ---------- */
  document.addEventListener('keydown', e => {
    if (!st || MM.UI.current !== 'game' || MM.UI.modalOpen()) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (st.answered) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } return; }
    const q = st.qs[st.i];
    if (q.type === 'choice') {
      const k = Number(e.key);
      const b = $$('#gAnswers .opt')[k - 1];
      if (b && !b.disabled) { e.preventDefault(); answer(b.dataset.v, b); }
    } else {
      if (/^\d$/.test(e.key)) { e.preventDefault(); press(e.key); }
      else if (e.key === 'Backspace') { e.preventDefault(); press('b'); }
      else if (e.key === '-' && st.g.id === 'g4') { e.preventDefault(); press('-'); }
      else if (e.key === 'Enter') { e.preventDefault(); press('ok'); }
    }
  });

  $('#gNext').addEventListener('click', () => { MM.Sound.play('click'); next(); });
  $('#gHint').addEventListener('click', hint);
  $('#gSpeak').addEventListener('click', () => {
    const s = settings();
    if (!s.sound || !s.voice) { MM.UI.toast(icon('mute') + '<div>Ligue o som e a leitura em voz alta nas configurações.</div>'); return; }
    speakQ();
  });

  MM.Game = { start, quit, get active() { return !!st; }, get state() { return st; }, next, hint };
})(typeof window !== 'undefined' ? window : globalThis);
