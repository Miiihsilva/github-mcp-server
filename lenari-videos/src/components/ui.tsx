import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { C, FONT, GRAD } from '../brand';
import { clamp, pop, ramp } from '../lib/anim';
import { Icon } from './icons';
import type { IconName } from '../../videos/types';

/** Inclinação 3D leve e contínua. */
export const Tilt: React.FC<{ dur: number; children: React.ReactNode; amount?: number; style?: React.CSSProperties }> = ({ dur, children, amount = 1, style }) => {
  const f = useCurrentFrame();
  const ry = interpolate(f, [0, dur], [-9 * amount, 5 * amount], clamp);
  const rx = interpolate(f, [0, dur], [7 * amount, 2 * amount], clamp);
  return (
    <div style={{ perspective: 1800, ...style }}>
      <div style={{ transform: `rotateX(${rx}deg) rotateY(${ry}deg)`, transformStyle: 'preserve-3d' }}>{children}</div>
    </div>
  );
};

export const cardStyle = (dark = false): React.CSSProperties => ({
  background: dark ? '#1A1A26' : C.white,
  borderRadius: 40,
  boxShadow: dark
    ? '0 30px 80px rgba(0,0,0,0.55), inset 0 0 0 2px rgba(255,255,255,0.06)'
    : '0 30px 80px rgba(40,40,90,0.18), 0 6px 18px rgba(40,40,90,0.08)',
  fontFamily: FONT,
  color: dark ? C.white : C.black,
});

/** Entrada de elemento: pop com passada do ponto + leve subida. */
export const PopIn: React.FC<{ at: number; children: React.ReactNode; from?: number; style?: React.CSSProperties; y?: number }> = ({ at, children, from = 0.6, style, y = 40 }) => {
  const f = useCurrentFrame();
  const p = pop(f, at);
  const op = ramp(f, at, at + 4);
  return <div style={{ opacity: op, transform: `translateY(${(1 - p) * y}px) scale(${from + (1 - from) * p})`, ...style }}>{children}</div>;
};

const TONES = {
  brand: { bg: GRAD, glow: 'rgba(110,92,255,0.6)' },
  good: { bg: `linear-gradient(135deg, #2BD99A, ${C.green})`, glow: 'rgba(34,197,139,0.55)' },
  bad: { bg: `linear-gradient(135deg, #FF6B7E, ${C.red})`, glow: 'rgba(240,68,91,0.55)' },
};

/** Ícone em linha que surge com "pop", brilho atrás e traço desenhado. */
export const IconPop: React.FC<{ icon: IconName; at: number; size?: number; label?: string; tone?: keyof typeof TONES; dark: boolean }> = ({ icon, at, size = 200, label, tone = 'brand', dark }) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 9, 180);
  const draw = ramp(f, at + 2, at + 16);
  const glow = ramp(f, at, at + 10) * (0.75 + 0.25 * Math.sin((f - at) / 7));
  const t = TONES[tone];
  if (f < at) return <div style={{ width: size, height: size + (label ? 90 : 0) }} />;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
      <div style={{ position: 'relative', width: size, height: size, transform: `scale(${p}) rotate(${(1 - p) * -14}deg)` }}>
        <div style={{ position: 'absolute', inset: -size * 0.35, background: `radial-gradient(circle closest-side, ${t.glow} 0%, transparent 62%)`, opacity: glow }} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: size * 0.3,
            background: t.bg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 ${size * 0.08}px ${size * 0.25}px ${t.glow}`,
          }}
        >
          <Icon name={icon} size={size * 0.56} color={C.white} stroke={1.9} draw={draw} />
        </div>
      </div>
      {label && (
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 48, color: dark ? C.white : C.black, opacity: ramp(f, at + 4, at + 10), transform: `translateY(${(1 - ramp(f, at + 4, at + 12)) * 16}px)` }}>
          {label}
        </div>
      )}
    </div>
  );
};

/** Mãozinha/cursor que vai até um ponto e toca. */
export const Cursor: React.FC<{ from: [number, number]; to: [number, number]; arrive: number; press: number }> = ({ from, to, arrive, press }) => {
  const f = useCurrentFrame();
  const m = ramp(f, arrive - 14, arrive);
  const x = from[0] + (to[0] - from[0]) * m;
  const y = from[1] + (to[1] - from[1]) * m;
  const s = interpolate(f, [press - 2, press, press + 5], [1, 0.82, 1], clamp);
  const ripple = ramp(f, press, press + 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ramp(f, arrive - 16, arrive - 10), pointerEvents: 'none', zIndex: 10 }}>
      {f >= press && (
        <div style={{ position: 'absolute', left: -60 * ripple, top: -60 * ripple, width: 120 * ripple, height: 120 * ripple, borderRadius: 999, border: `6px solid rgba(255,255,255,${0.9 * (1 - ripple)})`, boxShadow: `0 0 30px rgba(139,92,246,${0.6 * (1 - ripple)})` }} />
      )}
      <div style={{ width: 56, height: 56, borderRadius: 999, background: 'rgba(255,255,255,0.92)', border: `5px solid ${C.purple}`, transform: `translate(-28px,-28px) scale(${s})`, boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }} />
    </div>
  );
};

/** Linhas de "esqueleto" (texto genérico). */
export const Skel: React.FC<{ w: number | string; h?: number; color?: string; style?: React.CSSProperties }> = ({ w, h = 16, color = '#E3E5EE', style }) => (
  <div style={{ width: w, height: h, borderRadius: h, background: color, ...style }} />
);
