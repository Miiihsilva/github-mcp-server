/**
 * Teste ponta a ponta (Playwright) abrindo o index.html direto do disco.
 * Executar: node tests/e2e.js [pasta-para-capturas]
 */
'use strict';
const path = require('path');
const { chromium } = require('playwright');

const URL = 'file://' + path.resolve(__dirname, '../index.html');
const OUT = process.argv[2] || path.join(__dirname, 'shots');
const errors = [];
const assert = (c, m) => { if (!c) throw new Error('Falhou: ' + m); };

async function noOverflow(page, where) {
  const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert(o <= 1, 'estouro horizontal de ' + o + 'px em ' + where);
}

/** Responde a pergunta atual (certo ou errado) pela interface. */
async function answer(page, right) {
  const q = await page.evaluate(() => { const s = MM.Game.state; const q = s.qs[s.i]; return { type: q.type, answer: q.answer, opts: q.options && q.options.map(o => o.v) }; });
  if (q.type === 'choice') {
    const v = right ? q.answer : q.opts.find(x => x !== q.answer);
    await page.click('#gAnswers .opt[data-v="' + v + '"]');
  } else {
    let v = right ? q.answer : String(Number(q.answer) + 1);
    if (v.startsWith('-')) { v = v.slice(1); for (const ch of v) await page.click('.key-b[data-k="' + ch + '"]'); await page.click('.key-b[data-k="-"]'); }
    else for (const ch of v) await page.click('.key-b[data-k="' + ch + '"]');
    await page.click('.key-ok');
  }
  await page.waitForSelector('#gFeedback.on');
}

async function playMission(page, { wrongAt = [], hintAt = -1 } = {}) {
  for (let k = 0; ; k++) {
    if (await page.evaluate(() => !MM.Game.active)) break;
    if (k === hintAt) { await page.click('#gHint'); await page.waitForSelector('#gTip:not([hidden])'); }
    await answer(page, !wrongAt.includes(k));
    await page.click('#gNext');
    await page.waitForTimeout(30);
  }
  await page.waitForSelector('#s-result.on');
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text())) errors.push('console: ' + m.text()); });
  await page.goto(URL);
  await page.evaluate(() => MM.Store.setSetting('sound', false));
  await page.screenshot({ path: OUT + '/01-home-mobile.png', fullPage: true });
  await noOverflow(page, 'home');

  // Primeiro acesso: criar jogador
  await page.click('[data-go="play"]');
  await page.waitForSelector('#s-players.on');
  await page.click('#newPlayerForm button[type=submit]');
  assert(await page.isVisible('#npErr'), 'valida apelido vazio');
  await page.fill('#npName', 'Foguetinho');
  await page.click('.av-opt[data-id="alien-verde"]');
  await page.click('#newPlayerForm button[type=submit]');
  await page.waitForSelector('#s-groups.on');
  await page.screenshot({ path: OUT + '/02-groups-mobile.png', fullPage: true });
  await noOverflow(page, 'groups');

  // Joga TODAS as missões de TODAS as faixas
  for (const g of ['g1', 'g2', 'g3', 'g4']) {
    if (!(await page.isVisible('#s-groups.on'))) { await page.click('#mapSwitch'); await page.waitForSelector('#s-groups.on'); }
    await page.click('.gcard[data-id="' + g + '"]');
    await page.waitForSelector('#s-map.on');
    const n = await page.$$eval('#mapList .mnode', l => l.length);
    // missão bloqueada não abre
    if (n > 1) { await page.click('#mapList .mbtn[data-i="1"]', { force: true }); assert(await page.isVisible('#s-map.on'), 'missão bloqueada abriu'); }
    if (g === 'g1') await page.screenshot({ path: OUT + '/03-map-mobile.png', fullPage: true });
    for (let i = 0; i < n; i++) {
      await page.click('#mapList .mbtn[data-i="' + i + '"]');
      await page.waitForSelector('#s-game.on');
      if (i === 0) {
        await noOverflow(page, 'game ' + g);
        await page.screenshot({ path: OUT + '/04-game-' + g + '-mobile.png', fullPage: true });
      }
      await playMission(page, { wrongAt: i === 1 ? [2] : [], hintAt: i === 2 ? 1 : -1 });
      const title = await page.textContent('#resultBox h2');
      assert(title.includes('Missão cumprida'), g + ' missão ' + i + ' não concluída: ' + title);
      if (g === 'g2' && i === 0) { await page.screenshot({ path: OUT + '/05-result-mobile.png', fullPage: true }); await noOverflow(page, 'result'); }
      await page.click('#rMap');
      await page.waitForSelector('#s-map.on');
    }
    const stars = await page.$$eval('#mapList .ms.on', l => l.length);
    assert(stars >= n * 2, g + ': estrelas insuficientes ' + stars);
  }

  // Estado salvo
  const p = await page.evaluate(() => MM.Store.current());
  assert(Object.values(p.missions).filter(m => m.done).length === 21, 'todas as 21 missões concluídas');
  assert(p.correct > 180 && p.wrong >= 4, 'contagem de acertos/erros');
  assert(p.medals.length >= 10, 'medalhas: ' + p.medals.join(','));
  console.log('Jogador após campanha:', { pontos: p.points, moedas: p.coins, acertos: p.correct, erros: p.wrong, medalhas: p.medals.length });

  // Vidas acabando → mensagem gentil
  await page.click('#mapList .mbtn[data-i="0"]');
  await page.waitForSelector('#s-game.on');
  for (let k = 0; k < 3; k++) { await answer(page, false); await page.click('#gNext'); await page.waitForTimeout(30); }
  await page.waitForSelector('#s-result.on');
  const retry = await page.textContent('#resultBox');
  assert(retry.includes('Vamos tentar de novo') && !/burro|péssimo|ruim/i.test(retry), 'mensagem de derrota gentil');

  // Cronômetro: liga, deixa o tempo acabar
  await page.evaluate(() => MM.Store.setSetting('timer', true));
  await page.click('#rAgain');
  await page.waitForSelector('#s-game.on');
  assert(await page.isVisible('#gTimer'), 'cronômetro visível');
  await page.evaluate(() => { MM.Game.state.left = 1; });
  await page.waitForSelector('#gFeedback.on', { timeout: 4000 });
  assert((await page.textContent('#fbTitle')).length > 3, 'feedback de tempo esgotado');
  await page.click('#gNext');
  await page.click('#btnBack');
  await page.waitForSelector('#modal:not([hidden])');
  await page.click('#modalActions .btn-ghost');
  await page.waitForSelector('#s-map.on');
  await page.evaluate(() => MM.Store.setSetting('timer', false));

  // Conquistas
  await page.click('#btnBack'); await page.click('#btnBack');
  await page.waitForSelector('#s-home.on');
  await page.click('[data-go="achievements"]');
  await page.waitForSelector('#s-achievements.on');
  assert(await page.$$eval('.tro.got', l => l.length) === 4, '4 troféus');
  await page.screenshot({ path: OUT + '/06-achievements-mobile.png', fullPage: true });
  await noOverflow(page, 'achievements');

  // Hangar: comprar e usar
  await page.click('#btnBack');
  await page.click('[data-go="hangar"]');
  await page.waitForSelector('#s-hangar.on');
  const coins0 = await page.evaluate(() => MM.Store.current().coins);
  await page.click('[data-act="buy"][data-id="gato-espacial"]');
  assert(await page.evaluate(() => MM.Store.current().avatar) === 'gato-espacial', 'avatar comprado em uso');
  assert(await page.evaluate(() => MM.Store.current().coins) === coins0 - 40, 'moedas descontadas');
  await page.click('[data-act="get"][data-id="dragao-estelar"]');
  await page.click('.tab[data-t="rockets"]');
  await page.click('[data-act="get"][data-id="galaxia"]');
  assert(await page.evaluate(() => MM.Store.current().rocket) === 'galaxia', 'foguete especial liberado');
  await page.screenshot({ path: OUT + '/07-hangar-mobile.png', fullPage: true });
  await noOverflow(page, 'hangar');

  // Segundo jogador + ranking
  await page.click('#chipPlayer');
  await page.waitForSelector('#s-players.on');
  await page.fill('#npName', 'Estrela');
  await page.click('#newPlayerForm button[type=submit]');
  await page.waitForSelector('#s-groups.on');
  await page.click('#btnBack');
  await page.click('[data-go="ranking"]');
  await page.waitForSelector('#s-ranking.on');
  assert(await page.$$eval('.rank li', l => l.length) === 2, 'ranking com 2 jogadores');
  await page.screenshot({ path: OUT + '/08-ranking-mobile.png', fullPage: true });

  // Configurações (diálogo) e como jogar
  await page.click('#btnSettings');
  await page.waitForSelector('#modal:not([hidden])');
  await page.click('.toggle[data-k="calm"]');
  assert(await page.evaluate(() => document.body.classList.contains('calm')), 'modo calmo');
  await page.screenshot({ path: OUT + '/09-settings-mobile.png' });
  await page.keyboard.press('Escape');
  await page.click('#btnBack');
  await page.click('[data-go="howto"]');
  await page.waitForSelector('#s-howto.on');
  await noOverflow(page, 'howto');

  // Persistência após recarregar
  await page.reload();
  const names = await page.evaluate(() => MM.Store.players().map(x => x.name).sort());
  assert(names.join() === 'Estrela,Foguetinho', 'progresso persiste após recarregar');

  // Teclado físico (computador) + tamanhos tablet/desktop
  for (const [w, h, tag] of [[820, 1180, 'tablet'], [1366, 900, 'desktop']]) {
    await page.setViewportSize({ width: w, height: h });
    await page.evaluate(() => { MM.Store.setSetting('calm', false); document.body.classList.remove('calm'); MM.App.openHome(); });
    await page.screenshot({ path: OUT + '/10-home-' + tag + '.png' });
    await noOverflow(page, 'home ' + tag);
    await page.evaluate(() => { const s = MM.Store; s.select(s.players().find(p => p.name === 'Foguetinho').id); MM.App.openMap('g3'); });
    await page.screenshot({ path: OUT + '/11-map-' + tag + '.png', fullPage: true });
    await page.click('#mapList .mbtn[data-i="2"]');
    await page.waitForSelector('#s-game.on');
    await page.screenshot({ path: OUT + '/12-game-' + tag + '.png' });
    await noOverflow(page, 'game ' + tag);
    const q = await page.evaluate(() => { const s = MM.Game.state; const q = s.qs[s.i]; return { type: q.type, answer: q.answer, idx: q.options ? q.options.findIndex(o => o.v === q.answer) : -1 }; });
    if (q.type === 'choice') await page.keyboard.press(String(q.idx + 1));
    else { await page.keyboard.type(q.answer); await page.keyboard.press('Enter'); }
    await page.waitForSelector('#gFeedback.on');
    assert(await page.$eval('#gFeedback', e => e.classList.contains('ok')), 'resposta por teclado correta');
    await page.screenshot({ path: OUT + '/13-feedback-' + tag + '.png' });
    await page.evaluate(() => MM.Game.quit(() => MM.App.openHome()));
    await page.click('#modalActions .btn-ghost');
  }

  // Telas de 4–6 anos (ilustrações) no desktop
  await page.evaluate(() => MM.Game.start('g1', 2));
  await page.screenshot({ path: OUT + '/14-game-g1-desktop.png' });

  await browser.close();
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log('E2E OK — capturas em', OUT);
})().catch(e => { console.error(e); console.error(errors.join('\n')); process.exit(1); });
