/**
 * MISSÃO MATEMÁTICA — ilustrações vetoriais geradas em código.
 * Tudo é SVG inline: nítido em qualquer tela e sem arquivos externos.
 */
(function (root) {
  'use strict';
  const MM = (root.MM = root.MM || {});

  /** Pi, o robozinho astronauta que acompanha a criança. `mood`: happy | cheer | think | calm */
  function mascot(mood, cls) {
    return `<svg class="pi ${cls || ''}" data-mood="${mood || 'happy'}" viewBox="0 0 200 230" aria-hidden="true">
  <defs>
    <linearGradient id="piBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9d8ff"/></linearGradient>
    <linearGradient id="piVisor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a3a8c"/><stop offset="1" stop-color="#121a4a"/></linearGradient>
  </defs>
  <ellipse class="pi-shadow" cx="100" cy="220" rx="50" ry="7" fill="#000" opacity=".25"/>
  <g class="pi-all">
    <g class="pi-arm pi-arm-l"><path d="M66 150 L36 176" stroke="#c9d8ff" stroke-width="15" stroke-linecap="round"/><circle cx="34" cy="178" r="11" fill="#ffb703"/></g>
    <g class="pi-arm pi-arm-r"><path d="M134 150 L164 124" stroke="#c9d8ff" stroke-width="15" stroke-linecap="round"/><circle cx="166" cy="121" r="11" fill="#ffb703"/></g>
    <rect x="76" y="190" width="18" height="24" rx="8" fill="#9fb3ec"/><rect x="106" y="190" width="18" height="24" rx="8" fill="#9fb3ec"/>
    <rect x="62" y="128" width="76" height="70" rx="28" fill="url(#piBody)"/>
    <circle cx="100" cy="162" r="17" fill="#ff5d8f"/><text x="100" y="170" text-anchor="middle" font-size="24" font-weight="800" fill="#fff" font-family="Baloo 2, system-ui">π</text>
    <line x1="100" y1="44" x2="100" y2="20" stroke="#9fb3ec" stroke-width="5" stroke-linecap="round"/>
    <circle class="pi-bulb" cx="100" cy="16" r="9" fill="#ffd166"/>
    <rect x="42" y="40" width="116" height="94" rx="42" fill="url(#piBody)"/>
    <rect x="34" y="72" width="12" height="30" rx="6" fill="#9fb3ec"/><rect x="154" y="72" width="12" height="30" rx="6" fill="#9fb3ec"/>
    <rect x="56" y="56" width="88" height="60" rx="28" fill="url(#piVisor)"/>
    <path d="M66 66 Q80 58 96 60" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round" fill="none"/>
    <g class="pi-eyes"><ellipse cx="82" cy="84" rx="8" ry="10" fill="#6ff7ff"/><ellipse cx="118" cy="84" rx="8" ry="10" fill="#6ff7ff"/></g>
    <path class="m m-happy" d="M86 100 Q100 112 114 100" stroke="#6ff7ff" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path class="m m-cheer" d="M84 98 Q100 118 116 98 Z" fill="#6ff7ff"/>
    <ellipse class="m m-think" cx="104" cy="104" rx="6" ry="5" fill="#6ff7ff"/>
    <path class="m m-calm" d="M88 103 Q100 108 112 103" stroke="#6ff7ff" stroke-width="5" stroke-linecap="round" fill="none"/>
    <circle cx="64" cy="104" r="6" fill="#ff8fab" opacity=".7"/><circle cx="136" cy="104" r="6" fill="#ff8fab" opacity=".7"/>
  </g>
</svg>`;
  }

  /* ---------- personagens desbloqueáveis ---------- */
  const AVATARS = [
    { id: 'robo-azul', name: 'Robô Azul', kind: 'robot', c: '#4cc9f0', price: 0 },
    { id: 'astro-laranja', name: 'Astronauta Sol', kind: 'astro', c: '#ff9f1c', price: 0 },
    { id: 'alien-verde', name: 'Alien Zig', kind: 'alien', c: '#57cc99', price: 0 },
    { id: 'gato-espacial', name: 'Gata Cósmica', kind: 'cat', c: '#ffafcc', price: 40 },
    { id: 'robo-rosa', name: 'Robô Rosa', kind: 'robot', c: '#ff5d8f', price: 60 },
    { id: 'alien-roxo', name: 'Alien Nebulosa', kind: 'alien', c: '#a78bfa', price: 80 },
    { id: 'astro-menta', name: 'Astronauta Menta', kind: 'astro', c: '#2ec4b6', price: 100 },
    { id: 'gato-noite', name: 'Gato Meteoro', kind: 'cat', c: '#8d99ae', price: 140 },
    { id: 'robo-ouro', name: 'Robô Dourado', kind: 'robot', c: '#ffd166', price: 0, medals: 6 },
    { id: 'dragao-estelar', name: 'Dragão Estelar', kind: 'dragon', c: '#ef476f', price: 0, trophy: true },
  ];

  function avatar(id, cls) {
    const a = AVATARS.find(x => x.id === id) || AVATARS[0];
    const c = a.c;
    let inner = '';
    if (a.kind === 'robot') {
      inner = `<line x1="50" y1="14" x2="50" y2="26" stroke="${c}" stroke-width="4"/><circle cx="50" cy="12" r="6" fill="#ffd166"/>
        <rect x="18" y="26" width="64" height="54" rx="22" fill="${c}"/><rect x="26" y="36" width="48" height="32" rx="16" fill="#16205a"/>
        <circle cx="40" cy="51" r="5" fill="#6ff7ff"/><circle cx="60" cy="51" r="5" fill="#6ff7ff"/><path d="M43 60 Q50 66 57 60" stroke="#6ff7ff" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    } else if (a.kind === 'astro') {
      inner = `<circle cx="50" cy="52" r="36" fill="#f1f5ff"/><circle cx="50" cy="52" r="36" fill="none" stroke="${c}" stroke-width="6"/>
        <rect x="26" y="34" width="48" height="36" rx="18" fill="#1b2559"/><circle cx="40" cy="50" r="4.5" fill="#fff"/><circle cx="60" cy="50" r="4.5" fill="#fff"/>
        <path d="M42 60 Q50 66 58 60" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M32 40 Q40 34 48 36" stroke="#fff" stroke-opacity=".4" stroke-width="3" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="14" r="5" fill="${c}"/>`;
    } else if (a.kind === 'alien') {
      inner = `<line x1="34" y1="28" x2="26" y2="10" stroke="${c}" stroke-width="4" stroke-linecap="round"/><circle cx="25" cy="9" r="5" fill="#ffd166"/>
        <line x1="66" y1="28" x2="74" y2="10" stroke="${c}" stroke-width="4" stroke-linecap="round"/><circle cx="75" cy="9" r="5" fill="#ffd166"/>
        <ellipse cx="50" cy="54" rx="34" ry="30" fill="${c}"/><circle cx="36" cy="50" r="8" fill="#fff"/><circle cx="64" cy="50" r="8" fill="#fff"/><circle cx="50" cy="38" r="6" fill="#fff"/>
        <circle cx="37" cy="51" r="4" fill="#16205a"/><circle cx="65" cy="51" r="4" fill="#16205a"/><circle cx="50" cy="39" r="3" fill="#16205a"/>
        <path d="M40 66 Q50 74 60 66" stroke="#16205a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    } else if (a.kind === 'cat') {
      inner = `<path d="M22 40 L26 12 L44 30 Z" fill="${c}"/><path d="M78 40 L74 12 L56 30 Z" fill="${c}"/>
        <circle cx="50" cy="52" r="32" fill="${c}"/><circle cx="38" cy="50" r="5" fill="#16205a"/><circle cx="62" cy="50" r="5" fill="#16205a"/>
        <path d="M46 60 L50 63 L54 60" stroke="#16205a" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M20 58 L34 60 M20 66 L34 64 M80 58 L66 60 M80 66 L66 64" stroke="#16205a" stroke-width="2" stroke-linecap="round"/>
        <circle cx="50" cy="52" r="42" fill="none" stroke="#e8f0ff" stroke-width="3" opacity=".6"/>`;
    } else {
      inner = `<path d="M30 30 L22 10 L40 24 Z M70 30 L78 10 L60 24 Z" fill="#ffd166"/>
        <ellipse cx="50" cy="54" rx="34" ry="30" fill="${c}"/><ellipse cx="50" cy="66" rx="20" ry="12" fill="#ffd6e0"/>
        <circle cx="38" cy="46" r="6" fill="#fff"/><circle cx="62" cy="46" r="6" fill="#fff"/><circle cx="39" cy="47" r="3" fill="#16205a"/><circle cx="63" cy="47" r="3" fill="#16205a"/>
        <circle cx="44" cy="64" r="2" fill="#16205a"/><circle cx="56" cy="64" r="2" fill="#16205a"/><path d="M50 24 l3 6 6 1-5 4 2 6-6-3-6 3 2-6-5-4 6-1z" fill="#ffd166"/>`;
    }
    return `<svg class="avatar ${cls || ''}" viewBox="0 0 100 92" role="img" aria-label="${a.name}">${inner}</svg>`;
  }

  /* ---------- foguetes desbloqueáveis ---------- */
  const ROCKETS = [
    { id: 'classico', name: 'Clássico', body: '#f1f5ff', fin: '#ef476f', win: '#4cc9f0', price: 0 },
    { id: 'oceano', name: 'Oceano', body: '#caf0f8', fin: '#0077b6', win: '#ffd166', price: 30 },
    { id: 'floresta', name: 'Floresta', body: '#d8f3dc', fin: '#2d6a4f', win: '#ff9f1c', price: 50 },
    { id: 'algodao', name: 'Algodão-doce', body: '#ffe5ec', fin: '#c77dff', win: '#4cc9f0', price: 70 },
    { id: 'cometa', name: 'Cometa', body: '#ffd166', fin: '#ef476f', win: '#16205a', price: 110 },
    { id: 'galaxia', name: 'Galáxia', body: '#3c096c', fin: '#ff5d8f', win: '#6ff7ff', price: 0, stars3: 15 },
  ];
  function rocket(id, cls) {
    const r = ROCKETS.find(x => x.id === id) || ROCKETS[0];
    return `<svg class="rocket ${cls || ''}" viewBox="0 0 60 100" role="img" aria-label="Foguete ${r.name}">
      <path class="flame" d="M22 78 Q30 100 38 78 Z" fill="#ffb703"/><path class="flame" d="M25 78 Q30 92 35 78 Z" fill="#fff3b0"/>
      <path d="M14 58 L4 80 L18 74 Z M46 58 L56 80 L42 74 Z" fill="${r.fin}"/>
      <path d="M30 4 C46 18 48 46 44 76 L16 76 C12 46 14 18 30 4 Z" fill="${r.body}"/>
      <path d="M30 4 C38 11 42 20 44 30 L16 30 C18 20 22 11 30 4 Z" fill="${r.fin}"/>
      <circle cx="30" cy="46" r="9" fill="${r.win}" stroke="#16205a" stroke-width="3"/><path d="M26 42 Q29 39 33 40" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>
      <rect x="26" y="70" width="8" height="8" fill="${r.fin}"/></svg>`;
  }

  /** Planeta com degradê, sombra e anel opcional. */
  function planet(c1, c2, ring, cls, uid) {
    const id = 'pg' + (uid || Math.random().toString(36).slice(2, 8));
    return `<svg class="planet ${cls || ''}" viewBox="0 0 120 120" aria-hidden="true">
      <defs><radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
      ${ring ? `<ellipse cx="60" cy="64" rx="56" ry="14" fill="none" stroke="${c1}" stroke-width="5" opacity=".8" transform="rotate(-16 60 64)"/>` : ''}
      <circle cx="60" cy="60" r="38" fill="url(#${id})"/>
      <circle cx="46" cy="70" r="7" fill="${c2}" opacity=".45"/><circle cx="72" cy="48" r="5" fill="${c2}" opacity=".35"/><circle cx="70" cy="76" r="3.5" fill="${c2}" opacity=".4"/>
      <path d="M36 44 Q46 30 62 28" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45" fill="none"/>
      ${ring ? `<g transform="rotate(-16 60 64)"><path d="M4 64 A56 14 0 0 0 116 64" stroke="${c1}" stroke-width="5" fill="none" stroke-linecap="round"/></g>` : ''}
    </svg>`;
  }

  /** Medalha: fita + disco com ícone. */
  function medal(color, glyph, cls) {
    return `<svg class="medal ${cls || ''}" viewBox="0 0 80 96" aria-hidden="true">
      <path d="M22 0 L38 34 L28 40 L12 6 Z" fill="#ef476f"/><path d="M58 0 L42 34 L52 40 L68 6 Z" fill="#4cc9f0"/>
      <circle cx="40" cy="62" r="30" fill="${color}"/><circle cx="40" cy="62" r="23" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>
      <svg x="24" y="46" width="32" height="32" viewBox="0 0 24 24"><use href="#i-${glyph}" style="color:#fff"/></svg></svg>`;
  }

  /** Troféu nas cores bronze / prata / ouro (ou apagado). */
  function trophy(tier, cls) {
    const c = { ouro: ['#ffe066', '#f4a100'], prata: ['#f1f3f8', '#9aa5b8'], bronze: ['#f4b183', '#b86b2b'], none: ['#3a4580', '#2a3366'] }[tier || 'none'];
    return `<svg class="trophy ${cls || ''}" viewBox="0 0 80 90" aria-hidden="true">
      <path d="M18 14 H6 Q4 36 24 40 M62 14 H74 Q76 36 56 40" fill="none" stroke="${c[1]}" stroke-width="5"/>
      <path d="M16 8 H64 V28 Q64 52 40 56 Q16 52 16 28 Z" fill="${c[0]}"/><path d="M24 14 V28 Q24 40 34 46" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none" stroke-linecap="round"/>
      <rect x="34" y="54" width="12" height="14" fill="${c[1]}"/><rect x="20" y="68" width="40" height="14" rx="4" fill="${c[1]}"/></svg>`;
  }

  MM.Art = { mascot, avatar, rocket, planet, medal, trophy, AVATARS, ROCKETS };
})(typeof window !== 'undefined' ? window : globalThis);
