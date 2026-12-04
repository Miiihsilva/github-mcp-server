/**
 * PANDU — mascote oficial do Missão Matemática.
 * Panda de óculos redondos roxos, moletom roxo com "M", mochila azul,
 * tênis roxos e livro de matemática (baseado na arte de referência pandu.webp).
 *
 * Desenhado em SVG por camadas para poder animar cada parte (olhos, orelhas,
 * braços, livro, cabeça). Expressões via atributo data-mood:
 *   happy | think | cheer | sad | encourage | surprised | sleep
 */
(function (root) {
  'use strict';
  const MM = (root.MM = root.MM || {});

  const INK = '#16161e', HOOD = '#6c3ce9', PACK = '#2f80ed', GLASS = '#7b3fe4';

  function eyeOpen(cx, cls) {
    return `<g class="pd-v pd-eye ${cls}"><circle cx="${cx}" cy="106" r="15" fill="#fff"/><g class="pd-look">
      <circle cx="${cx + 1}" cy="107" r="12" fill="#3b2314"/><circle cx="${cx + 1}" cy="107" r="7" fill="#0d0805"/>
      <circle cx="${cx - 4}" cy="101" r="5" fill="#fff"/><circle cx="${cx + 6}" cy="112" r="2.3" fill="#fff"/></g></g>`;
  }

  /** Devolve o SVG do Pandu. */
  function svg(mood, cls) {
    return `<svg class="pandu ${cls || ''}" data-mood="${mood || 'happy'}" viewBox="-24 -24 288 326" role="img" aria-label="Pandu, o panda mascote">
<ellipse class="pd-shadow" cx="120" cy="292" rx="62" ry="8" fill="#000" opacity=".28"/>
<g class="pd-all">
  <rect x="52" y="166" width="136" height="78" rx="28" fill="${PACK}"/><rect x="52" y="200" width="136" height="44" rx="22" fill="#000" opacity=".15"/>
  <rect x="95" y="236" width="22" height="38" rx="10" fill="${INK}"/><rect x="123" y="236" width="22" height="38" rx="10" fill="${INK}"/>
  <g class="pd-shoes">
    <path d="M72 289 Q70 265 97 263 Q117 262 119 280 L119 290 Z" fill="${HOOD}"/><path d="M80 270 L104 268" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <rect x="70" y="284" width="51" height="10" rx="5" fill="#fff"/><ellipse cx="84" cy="281" rx="10" ry="6" fill="#fff"/>
    <path d="M168 289 Q170 265 143 263 Q123 262 121 280 L121 290 Z" fill="${HOOD}"/><path d="M160 270 L136 268" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <rect x="119" y="284" width="51" height="10" rx="5" fill="#fff"/><ellipse cx="156" cy="281" rx="10" ry="6" fill="#fff"/>
    <path d="M136 272 l2.4 4.8 5.3.8-3.8 3.7.9 5.2-4.8-2.5-4.7 2.5.9-5.2-3.8-3.7 5.3-.8z" fill="#ffd166"/>
  </g>
  <path d="M70 188 Q72 160 100 156 L140 156 Q168 160 170 188 L172 238 Q172 252 158 252 L82 252 Q68 252 68 238 Z" fill="${HOOD}"/>
  <path d="M140 156 Q168 160 170 188 L172 238 Q172 252 158 252 L150 252 Q162 200 140 156Z" fill="#000" opacity=".14"/>
  <rect x="68" y="240" width="104" height="12" rx="6" fill="#000" opacity=".16"/>
  <path d="M90 222 H150 L156 246 H84 Z" fill="#000" opacity=".12"/>
  <text x="120" y="217" text-anchor="middle" font-family="Baloo 2, Arial Black, sans-serif" font-weight="800" font-size="34" fill="#fff">M</text>
  <path d="M134 190 l1.6 3.2 3.5.5-2.5 2.5.6 3.5-3.2-1.7-3.1 1.7.6-3.5-2.5-2.5 3.5-.5z" fill="#ffd166"/>
  <path d="M84 162 Q120 192 156 162 Q152 144 120 144 Q88 144 84 162Z" fill="#7d4ff0"/>
  <path d="M96 160 Q120 178 144 160 Q136 151 120 151 Q104 151 96 160Z" fill="#4b23b5"/>
  <path d="M110 170 L107 198 M130 170 L133 198" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
  <path d="M86 158 Q79 200 88 240" stroke="${PACK}" stroke-width="12" fill="none" stroke-linecap="round"/>
  <rect x="78" y="196" width="17" height="12" rx="3" fill="#9aa7c7"/>
  <path d="M154 158 Q161 200 152 240" stroke="${PACK}" stroke-width="12" fill="none" stroke-linecap="round"/>
  <g class="pd-arm-r">
    <path d="M160 172 L180 214" stroke="${HOOD}" stroke-width="24" stroke-linecap="round"/>
    <g class="pd-book" transform="rotate(-8 178 226)">
      <rect x="146" y="195" width="10" height="64" rx="3" fill="#fff4dc"/>
      <rect x="150" y="192" width="58" height="70" rx="8" fill="#5b2fd6"/><rect x="150" y="192" width="58" height="70" rx="8" fill="none" stroke="#3d1ca6" stroke-width="3"/>
      <text font-family="Baloo 2, Arial Black, sans-serif" font-weight="800" font-size="22"><tspan x="157" y="219" fill="#ffb703">+</tspan><tspan x="182" y="218" fill="#4cc9f0">−</tspan><tspan x="157" y="248" fill="#7ed957">×</tspan><tspan x="182" y="248" fill="#ffd166">÷</tspan></text>
    </g>
    <circle cx="202" cy="232" r="15" fill="${INK}"/>
  </g>
  <g class="pd-head">
    <g class="pd-ear pd-ear-l"><circle cx="60" cy="52" r="27" fill="${INK}"/><circle cx="60" cy="52" r="13" fill="#34343f"/></g>
    <g class="pd-ear pd-ear-r"><circle cx="180" cy="52" r="27" fill="${INK}"/><circle cx="180" cy="52" r="13" fill="#34343f"/></g>
    <ellipse cx="120" cy="102" rx="80" ry="68" fill="#e4e8f4"/><ellipse cx="120" cy="96" rx="74" ry="60" fill="#fff"/>
    <path d="M102 42 Q104 18 115 31 Q118 8 129 29 Q138 16 138 42 Z" fill="#fff"/>
    <ellipse cx="88" cy="106" rx="23" ry="28" fill="${INK}" transform="rotate(28 88 106)"/>
    <ellipse cx="152" cy="106" rx="23" ry="28" fill="${INK}" transform="rotate(-28 152 106)"/>
    ${eyeOpen(90, 'e-open-l')}${eyeOpen(150, 'e-open-r')}
    <g class="pd-v e-wide"><circle cx="90" cy="106" r="18" fill="#fff"/><circle cx="90" cy="106" r="9" fill="#0d0805"/><circle cx="86" cy="101" r="4" fill="#fff"/>
      <circle cx="150" cy="106" r="18" fill="#fff"/><circle cx="150" cy="106" r="9" fill="#0d0805"/><circle cx="146" cy="101" r="4" fill="#fff"/></g>
    <path class="pd-v e-arc-l" d="M77 110 Q90 95 103 110" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path class="pd-v e-arc-r" d="M137 110 Q150 95 163 110" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path class="pd-v e-closed" d="M77 104 Q90 115 103 104 M137 104 Q150 115 163 104" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g class="pd-glasses" stroke="${GLASS}" stroke-width="6" fill="none">
      <circle cx="90" cy="106" r="27" fill="#fff" fill-opacity=".1"/><circle cx="150" cy="106" r="27" fill="#fff" fill-opacity=".1"/>
      <path d="M117 102 Q120 96 123 102 M63 100 L42 93 M177 100 L198 93" stroke-linecap="round"/>
      <path d="M74 92 Q80 86 88 85 M134 92 Q140 86 148 85" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
    </g>
    <g stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round">
      <path class="pd-v b-sad" d="M74 72 L102 63 M138 63 L166 72"/>
      <path class="pd-v b-up" d="M74 66 Q89 55 104 63 M136 63 Q151 55 166 66"/>
      <path class="pd-v b-think" d="M76 70 L102 70 M138 61 Q152 51 166 59"/>
    </g>
    <ellipse cx="64" cy="140" rx="13" ry="8" fill="#ff8fab" opacity=".55"/><ellipse cx="176" cy="140" rx="13" ry="8" fill="#ff8fab" opacity=".55"/>
    <path d="M111 126 Q120 119 129 126 Q127 134 120 135 Q113 134 111 126Z" fill="${INK}"/><ellipse cx="117" cy="125" rx="3" ry="1.8" fill="#fff" opacity=".6"/>
    <path d="M120 135 L120 140" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <g class="pd-v m-smile"><path d="M103 140 Q120 168 137 140 Q120 146 103 140Z" fill="#8a1f33"/><path d="M110 151 Q120 163 130 151 Q120 148 110 151Z" fill="#ff7a93"/></g>
    <g class="pd-v m-big"><path d="M99 138 Q120 182 141 138 Q120 145 99 138Z" fill="#8a1f33"/><path d="M107 156 Q120 176 133 156 Q120 151 107 156Z" fill="#ff7a93"/></g>
    <ellipse class="pd-v m-o" cx="120" cy="151" rx="8" ry="10" fill="#8a1f33"/>
    <path class="pd-v m-hmm" d="M109 149 Q118 144 131 147" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path class="pd-v m-soft" d="M109 151 Q120 144 131 151" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <ellipse class="pd-v m-sleep" cx="120" cy="149" rx="5" ry="4" fill="#8a1f33"/>
  </g>
  <g class="pd-arm-l">
    <path d="M80 172 L64 224" stroke="${HOOD}" stroke-width="24" stroke-linecap="round"/>
    <circle cx="62" cy="232" r="15" fill="${INK}"/>
    <ellipse class="pd-v pd-thumb" cx="47" cy="234" rx="9" ry="6" fill="${INK}"/>
  </g>
  <g class="pd-v fx-q"><circle cx="214" cy="20" r="17" fill="#fff"/><text x="214" y="29" text-anchor="middle" font-family="Baloo 2, Arial Black, sans-serif" font-weight="800" font-size="26" fill="${GLASS}">?</text></g>
  <g class="pd-v fx-spark" fill="#ffd166"><path d="M20 30 l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/><path d="M222 60 l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path d="M228 160 l2.5 5.5 5.5 2.5-5.5 2.5-2.5 5.5-2.5-5.5-5.5-2.5 5.5-2.5z" fill="#4cc9f0"/></g>
  <g class="pd-v fx-z" font-family="Baloo 2, Arial Black, sans-serif" font-weight="800" fill="#cfe3ff"><text class="z1" x="196" y="40" font-size="30">Z</text><text class="z2" x="220" y="10" font-size="22">z</text></g>
</g>
</svg>`;
  }

  /* ---------- falas do Pandu ---------- */
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const LINES = {
    welcome: ['Olá, explorador! Eu sou o Pandu. Vamos aprender matemática juntos?'],
    tap: ['Hihi, isso faz cócegas!', 'Sabia que o zero foi uma grande invenção?', 'Eu adoro números! E você?', 'Pronto para decolar?', 'Meu livro favorito? O de matemática, claro!', 'Errar faz parte de aprender. Eu erro também!'],
    correct: ['ISSO! Você conseguiu! Estou muito orgulhoso!', 'Uhuul! Que cérebro brilhante!', 'Mandou muito bem!', 'Acertou em cheio!', 'Você é fera!'],
    wrong: ['Quase lá! Vamos tentar novamente? Você consegue!', 'Tudo bem! Errar faz parte de aprender.', 'Respira fundo. Na próxima você acerta!'],
    hint: ['Vou te dar uma ajudinha!', 'Olha essa dica que eu trouxe!'],
    idle: ['Precisa de ajuda? Toque na lâmpada!', 'Pode pensar com calma, eu espero!'],
    unlock: ['Uau! Uma nova aventura está esperando por você!'],
    finish: ['Parabéns! Você é um verdadeiro mestre da matemática!'],
    retry: ['As vidas acabaram, mas você aprendeu muito! Vamos tentar de novo? Você consegue!'],
    sleep: ['Zzz… Toque em uma resposta para me acordar!'],
  };

  MM.Pandu = { svg, say: k => pick(LINES[k]), LINES };
})(typeof window !== 'undefined' ? window : globalThis);
