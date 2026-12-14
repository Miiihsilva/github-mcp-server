import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { C, CONTENT, FONT, GRAD, HANDLE, LINK } from '../brand';
import { clamp, pop, ramp } from '../lib/anim';
import { Backdrop, Grain, Flare, Transition } from './Scene';
import { Logo } from './Logo';
import { Icon } from './icons';
import type { IconName } from '../../videos/types';

/** Cartão final: logo grande, @ e a chamada do vídeo. */
export const EndCard: React.FC<{ cta: string; sub?: string; icon?: IconName; dur: number }> = ({ cta, sub, icon = 'arrowRight', dur }) => {
  const f = useCurrentFrame();
  const logoP = pop(f, 6, 10, 150);
  const handleP = pop(f, 16);
  const ctaP = pop(f, 28, 10, 160);
  const press = interpolate(f, [42, 45, 50], [1, 0.94, 1], clamp);
  const subP = ramp(f, 38, 50);
  const linkP = ramp(f, 46, 58);
  const zoom = interpolate(f, [0, dur], [1, 1.06], clamp);
  const glow = 0.6 + 0.4 * Math.sin(f / 9);
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Backdrop bg="dark" seed={99} />
      <Transition id="tr-end" dur={dur + 100} dir="up">
        <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${CONTENT.cx}px ${CONTENT.cy}px` }}>
          <div
            style={{
              position: 'absolute',
              left: CONTENT.left,
              width: CONTENT.width,
              top: 300,
              height: 1100,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 46,
              fontFamily: FONT,
            }}
          >
            <div style={{ position: 'relative', transform: `scale(${logoP})` }}>
              <div style={{ position: 'absolute', inset: -120, background: `radial-gradient(circle closest-side, rgba(139,92,246,${0.45 * glow}) 0%, transparent 65%)` }} />
              <div style={{ position: 'relative' }}>
                <Logo height={190} dark />
              </div>
            </div>
            <div style={{ fontSize: 68, fontWeight: 800, color: C.white, opacity: handleP, transform: `translateY(${(1 - handleP) * 30}px)`, letterSpacing: '-0.01em' }}>{HANDLE}</div>
            <div
              style={{
                transform: `scale(${ctaP * press})`,
                background: GRAD,
                color: C.white,
                borderRadius: 999,
                padding: '30px 54px',
                maxWidth: 780,
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                fontSize: cta.length > 24 ? 50 : 58,
                fontWeight: 800,
                lineHeight: 1.1,
                textAlign: 'center',
                boxShadow: `0 20px 70px rgba(91,92,255,${0.35 + 0.25 * glow})`,
              }}
            >
              <Icon name={icon} size={cta.length > 24 ? 58 : 64} color={C.white} stroke={2.2} style={{ flexShrink: 0 }} />
              <span>{cta}</span>
            </div>
            {sub && <div style={{ fontSize: 46, fontWeight: 600, color: '#C9CBE0', opacity: subP, textAlign: 'center', maxWidth: 760 }}>{sub}</div>}
            <div style={{ fontSize: 44, fontWeight: 700, color: C.lilac, opacity: linkP, transform: `translateY(${(1 - linkP) * 20}px)` }}>{LINK}</div>
          </div>
        </AbsoluteFill>
      </Transition>
      <Flare at={4} dark />
      <Grain opacity={0.09} />
    </AbsoluteFill>
  );
};
