/**
 * MISSÃO MATEMÁTICA — componentes de interface reutilizáveis:
 * troca de telas, janela de diálogo, avisos (toasts) e confete.
 */
(function (root) {
  'use strict';
  const MM = (root.MM = root.MM || {});
  const { $, $$ } = MM.U;

  const TITLES = {
    home: 'Missão Matemática', players: 'Jogadores', groups: 'Tripulação', map: 'Mapa de missões', game: 'Missão',
    result: 'Resultado', howto: 'Como jogar', achievements: 'Conquistas', hangar: 'Hangar', ranking: 'Ranking',
  };

  let current = 'home';
  const stack = [];

  /* ---------- telas ---------- */
  function show(name, opts) {
    opts = opts || {};
    if (name !== current && !opts.replace && !opts.noHistory) stack.push(current);
    if (opts.resetHistory) stack.length = 0;
    $$('.screen').forEach(s => s.classList.toggle('on', s.id === 's-' + name));
    document.body.dataset.screen = name;
    current = name;
    $('#tbTitle').textContent = opts.title || TITLES[name] || '';
    $('#btnBack').hidden = name === 'home';
    root.scrollTo(0, 0);
    const h = $('#s-' + name + ' h2');
    if (h && !opts.noFocus) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  function prev() { return stack.pop() || 'home'; }

  /* ---------- diálogo ---------- */
  let lastFocus = null, onClose = null;
  function modal(o) {
    const m = $('#modal');
    lastFocus = document.activeElement;
    $('#modalTitle').textContent = o.title;
    $('#modalBody').innerHTML = o.body || '';
    const act = $('#modalActions');
    act.innerHTML = '';
    (o.actions || [{ label: 'Fechar', cls: 'btn-go' }]).forEach(a => {
      const b = document.createElement('button');
      b.className = 'btn ' + (a.cls || 'btn-ghost');
      b.innerHTML = a.label;
      b.addEventListener('click', () => { MM.Sound.play('click'); if (a.onClick && a.onClick() === false) return; close(); });
      act.appendChild(b);
    });
    onClose = o.onClose || null;
    m.hidden = false;
    requestAnimationFrame(() => m.classList.add('on'));
    (m.querySelector('[autofocus]') || act.lastElementChild).focus();
    if (o.onOpen) o.onOpen(m);
  }
  function close() {
    const m = $('#modal');
    if (m.hidden) return;
    m.classList.remove('on'); m.hidden = true;
    if (onClose) { const f = onClose; onClose = null; f(); }
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function modalOpen() { return !$('#modal').hidden; }

  // Prende o foco dentro do diálogo e fecha com Esc
  document.addEventListener('keydown', e => {
    if (!modalOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') {
      const f = $$('#modal button, #modal input, #modal [tabindex="0"]').filter(x => !x.disabled && x.offsetParent);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  document.addEventListener('click', e => { if (e.target.id === 'modal') close(); });

  /* ---------- avisos ---------- */
  function toast(html, cls, ms) {
    const t = document.createElement('div');
    t.className = 'toast ' + (cls || '');
    t.innerHTML = html;
    $('#toasts').appendChild(t);
    requestAnimationFrame(() => t.classList.add('on'));
    setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 400); }, ms || 3200);
  }
  function medalToast(m) {
    MM.Sound.play('medal');
    toast(MM.Art.medal(m.color, m.glyph, 'mini') + '<div><small>Nova medalha!</small><b>' + MM.U.esc(m.name) + '</b></div>', 'toast-medal', 3800);
  }

  /* ---------- confete ---------- */
  function confetti() {
    if (reducedMotion()) return;
    const cv = $('#confetti'), cx = cv.getContext('2d');
    const W = (cv.width = innerWidth), H = (cv.height = innerHeight);
    const colors = ['#ffc93c', '#ff5d8f', '#4cc9f0', '#2ee6a6', '#a78bfa', '#ffffff'];
    const parts = Array.from({ length: 110 }, () => ({
      x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.35, vx: (Math.random() - 0.5) * 12, vy: -Math.random() * 12 - 4,
      r: 4 + Math.random() * 5, c: colors[Math.floor(Math.random() * colors.length)], a: Math.random() * 6, s: Math.random() < 0.5,
    }));
    const t0 = performance.now();
    cv.classList.add('on');
    (function frame(t) {
      cx.clearRect(0, 0, W, H);
      parts.forEach(p => {
        p.vy += 0.32; p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.a += 0.15;
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c;
        if (p.s) cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); else { cx.beginPath(); cx.arc(0, 0, p.r / 1.4, 0, 7); cx.fill(); }
        cx.restore();
      });
      if (t - t0 < 2600) requestAnimationFrame(frame); else { cx.clearRect(0, 0, W, H); cv.classList.remove('on'); }
    })(t0);
  }

  function reducedMotion() {
    return MM.Store.settings().calm || (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  MM.UI = { show, prev, modal, close, modalOpen, toast, medalToast, confetti, reducedMotion, get current() { return current; } };
})(typeof window !== 'undefined' ? window : globalThis);
