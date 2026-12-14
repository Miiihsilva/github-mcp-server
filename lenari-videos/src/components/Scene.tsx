import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, random } from 'remotion';
import { C, CONTENT } from '../brand';
import { clamp } from '../lib/anim';
import type { Bg } from '../../videos/types';

/** Fundo com brilhos de cor que se movem devagar. */
export const Backdrop: React.FC<{ bg: Bg; seed: number }> = ({ bg, seed }) => {
  const f = useCurrentFrame();
  const dark = bg === 'dark';
  const r = (k: string) => random(`${seed}-${k}`);
  const blob = (k: string, color: string, size: number, op: number) => {
    const x = 10 + r(k + 'x') * 80 + Math.sin(f / 40 + r(k) * 6) * 6;
    const y = 15 + r(k + 'y') * 70 + Math.cos(f / 50 + r(k) * 6) * 5;
    return `radial-gradient(${size}px circle at ${x}% ${y}%, ${color}${op.toString(16).padStart(2, '0')} 0%, transparent 70%)`;
  };
  const layers = dark
    ? [blob('a', C.blue, 900, 0x55), blob('b', C.purple, 800, 0x50), blob('c', C.lilac, 500, 0x22)]
    : [blob('a', C.indigo, 1000, 0xff), blob('b', C.lav, 900, 0xff), blob('c', C.lilac, 500, 0x30)];
  return (
    <AbsoluteFill style={{ background: dark ? C.dark : C.light }}>
      <AbsoluteFill style={{ background: layers.join(',') }} />
      {/* grade sutil de pontos */}
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${dark ? 'rgba(255,255,255,0.07)' : 'rgba(30,30,30,0.06)'} 2px, transparent 2.5px)`,
          backgroundSize: '54px 54px',
          backgroundPosition: `${(f * 0.4) % 54}px ${(f * 0.6) % 54}px`,
          maskImage: 'radial-gradient(ellipse at 50% 45%, black 20%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 45%, black 20%, transparent 75%)',
        }}
      />
    </AbsoluteFill>
  );
};

/** Granulação animada. */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.07 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity, mixBlendMode: 'overlay', pointerEvents: 'none' }}>
      <svg width="100%" height="100%">
        <filter id={`grain-${f % 6}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 6} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${f % 6})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Faixa de luz que atravessa a tela. */
export const Flare: React.FC<{ at: number; dark: boolean }> = ({ at, dark }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 22], [-0.4, 1.4], clamp);
  if (f < at || f > at + 22) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: dark ? 'screen' : 'soft-light' }}>
      <div
        style={{
          position: 'absolute',
          left: `${p * 100 - 30}%`,
          top: '-20%',
          width: '38%',
          height: '140%',
          transform: 'rotate(18deg)',
          background: `linear-gradient(90deg, transparent, ${dark ? 'rgba(167,139,250,0.35)' : 'rgba(255,255,255,0.8)'}, transparent)`,
          filter: 'blur(30px)',
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Troca de cena com "whoosh" visual: entra deslizando com desfoque direcional
 * e sai com desfoque para o lado oposto.
 */
export const Transition: React.FC<{ id: string; dur: number; dir: 'left' | 'right' | 'up'; children: React.ReactNode; enter?: boolean }> = ({ id, dur, dir, children, enter = true }) => {
  const f = useCurrentFrame();
  const IN = 8;
  const OUT = 6;
  const pin = enter ? interpolate(f, [0, IN], [1, 0], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) }) : 0;
  const pout = interpolate(f, [dur - OUT, dur], [0, 1], { ...clamp, easing: (t) => t * t });
  const sign = dir === 'left' ? 1 : -1;
  const horizontal = dir !== 'up';
  const shift = pin * 160 - pout * 120;
  const blur = pin * 26 + pout * 22;
  const t = horizontal ? `translateX(${sign * shift}px)` : `translateY(${shift}px)`;
  const std = horizontal ? `${blur} 0` : `0 ${blur}`;
  return (
    <AbsoluteFill style={{ transform: `${t} scale(${1 + pin * 0.06 - pout * 0.04})`, opacity: 1 - pin * 0.6, filter: blur > 0.3 ? `url(#${id})` : undefined }}>
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={std} />
        </filter>
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/** Cena: fundo + câmera viva (empurrão lento e leve rotação) + luz + granulação. */
export const Scene: React.FC<{
  bg: Bg;
  index: number;
  dur: number;
  children: React.ReactNode;
  overlay?: React.ReactNode;
  enter?: boolean;
}> = ({ bg, index, dur, children, overlay, enter }) => {
  const f = useCurrentFrame();
  const dark = bg === 'dark';
  const zoom = interpolate(f, [0, dur], [1, 1.08], clamp);
  const rot = interpolate(f, [0, dur], [index % 2 ? -0.6 : 0.6, index % 2 ? 0.4 : -0.4], clamp);
  const dirs = ['left', 'right', 'up'] as const;
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Backdrop bg={bg} seed={index} />
      <Transition id={`tr-${index}`} dur={dur} dir={dirs[index % 3]} enter={enter}>
        <AbsoluteFill style={{ transform: `scale(${zoom}) rotate(${rot}deg)`, transformOrigin: `${CONTENT.cx}px ${CONTENT.cy}px` }}>{children}</AbsoluteFill>
      </Transition>
      {overlay}
      <Flare at={dark ? 2 : 4} dark={dark} />
      <Grain opacity={dark ? 0.09 : 0.06} />
    </AbsoluteFill>
  );
};
