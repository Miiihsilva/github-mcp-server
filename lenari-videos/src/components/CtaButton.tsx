import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { C, FONT, GRAD } from '../brand';
import { clamp, pop, ramp } from '../lib/anim';
import { Icon } from './icons';
import { Cursor } from './ui';
import type { IconName } from '../../videos/types';

/** Botão de chamada ("Clique no botão abaixo") com toque animado. */
export const CtaButton: React.FC<{ label: string; icon?: IconName; at: number; press: number; caption?: string; dark: boolean }> = ({ label, icon = 'arrowRight', at, press, caption, dark }) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 10, 160);
  const s = interpolate(f, [press - 2, press, press + 6], [1, 0.92, 1], clamp);
  const pulse = 1 + 0.025 * Math.sin((f - at) / 5) * (f < press ? 1 : 0);
  const shine = ramp(f, at + 10, at + 30);
  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, fontFamily: FONT }}>
      {caption && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontWeight: 700, fontSize: 46, color: dark ? '#C9CBE0' : '#4A4D63', opacity: ramp(f, at + 6, at + 12) }}>
          {caption}
          <div style={{ transform: `translateY(${Math.sin(f / 4) * 6}px) rotate(90deg)` }}>
            <Icon name="arrowRight" size={46} color={dark ? C.lilac : C.purple} stroke={2.6} />
          </div>
        </div>
      )}
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          transform: `scale(${p * s * pulse})`,
          background: GRAD,
          color: C.white,
          borderRadius: 999,
          padding: '38px 64px',
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          fontWeight: 800,
          fontSize: 62,
          boxShadow: `0 24px 70px rgba(91,92,255,${f >= press ? 0.75 : 0.45})`,
        }}
      >
        <span>{label}</span>
        <Icon name={icon} size={64} color={C.white} stroke={2.4} />
        <div style={{ position: 'absolute', top: 0, bottom: 0, width: 120, left: `${-20 + shine * 120}%`, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)', transform: 'skewX(-20deg)' }} />
      </div>
      <Cursor from={[640, 420]} to={[470, caption ? 190 : 100]} arrive={press} press={press} />
    </div>
  );
};
