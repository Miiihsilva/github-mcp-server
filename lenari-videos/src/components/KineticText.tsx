import React from 'react';
import { interpolate, spring, useCurrentFrame } from 'remotion';
import { C, FONT, GRAD, IMPACT } from '../brand';
import { clamp, ramp } from '../lib/anim';
import { FPS, type WordT } from '../lib/timeline';
import type { HighlightStyle } from '../../videos/types';

export function autoSize(words: WordT[], impact: boolean) {
  const chars = words.reduce((a, w) => a + w.text.length + 1, 0);
  const longest = Math.max(...words.map((w) => w.text.length));
  if (impact) {
    let s = chars <= 12 ? 200 : chars <= 20 ? 170 : chars <= 30 ? 140 : 118;
    // Anton ~0.48em por letra; a maior palavra precisa caber em 780px
    s = Math.min(s, Math.floor(760 / (longest * 0.5)));
    return s;
  }
  let s = chars <= 16 ? 118 : chars <= 30 ? 96 : chars <= 40 ? 86 : 78;
  s = Math.min(s, Math.floor(760 / (longest * 0.66)));
  return Math.max(s, 64);
}

/**
 * Texto cinético: cada palavra entra no seu quadro com desfoque, escala e
 * deslize. Palavras do mesmo grupo de destaque ganham caixa gradiente,
 * marca-texto ou cor de acento.
 */
export const KineticText: React.FC<{
  words: WordT[];
  dark: boolean;
  impact?: boolean;
  highlight?: HighlightStyle;
  size?: number;
  dur: number;
  maxWidth?: number;
}> = ({ words, dark, impact = false, highlight, size, dur, maxWidth = 780 }) => {
  const f = useCurrentFrame();
  const fs = size ?? autoSize(words, impact);
  const hl: HighlightStyle = highlight ?? (impact ? 'color' : dark ? 'box' : 'marker');
  const base = dark ? C.white : C.black;
  const rot = interpolate(f, [0, dur], [-1.2, 0.4], clamp);

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        rowGap: impact ? fs * 0.02 : fs * 0.16,
        maxWidth,
        fontFamily: impact ? IMPACT : FONT,
        fontWeight: impact ? 400 : 800,
        fontSize: fs,
        lineHeight: impact ? 1.02 : 1.12,
        letterSpacing: impact ? '0.01em' : '-0.02em',
        textTransform: impact ? 'uppercase' : 'none',
        textAlign: 'center',
        transform: `rotate(${rot}deg)`,
      }}
    >
      {words.map((w, i) => {
        const p = spring({ frame: f - w.frame, fps: FPS, config: { damping: 14, stiffness: 190, mass: 0.6 } });
        const op = interpolate(f, [w.frame, w.frame + 4], [0, 1], clamp);
        const blur = (1 - p) * 16;
        const inGroup = w.hl !== null;
        const prevSame = inGroup && words[i - 1]?.hl === w.hl;
        const nextSame = inGroup && words[i + 1]?.hl === w.hl;
        const gap = fs * 0.27;
        const reveal = ramp(f, w.frame + 1, w.frame + 7);

        let color = base;
        let bgStyle: React.CSSProperties = {};
        const padX = fs * 0.14;
        if (inGroup && hl === 'box') {
          color = C.white;
          bgStyle = {
            background: GRAD,
            borderRadius: `${prevSame ? 0 : fs * 0.16}px ${nextSame ? 0 : fs * 0.16}px ${nextSame ? 0 : fs * 0.16}px ${prevSame ? 0 : fs * 0.16}px`,
            boxShadow: `0 ${fs * 0.12}px ${fs * 0.5}px rgba(91,92,255,0.45)`,
          };
        } else if (inGroup && hl === 'marker') {
          bgStyle = {
            background: `linear-gradient(180deg, transparent 52%, ${C.lilac}AA 52%, ${C.lilac}AA 92%, transparent 92%)`,
          };
        }
        const gradientText = inGroup && hl === 'color';

        return (
          <span
            key={i}
            style={{
              position: 'relative',
              display: 'inline-block',
              marginRight: nextSame && hl !== 'color' ? 0 : gap,
              marginLeft: 0,
              padding: inGroup && hl !== 'color' ? `0 ${nextSame ? gap : padX}px 0 ${prevSame ? 0 : padX}px` : 0,
              opacity: op,
              filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
              transform: `translateY(${(1 - p) * fs * 0.45}px) scale(${0.82 + 0.18 * p})`,
              transformOrigin: '50% 80%',
              color,
            }}
          >
            {inGroup && hl !== 'color' && (
              <span
                style={{
                  position: 'absolute',
                  inset: hl === 'box' ? `${-fs * 0.02}px 0 ${-fs * 0.04}px 0` : 0,
                  zIndex: 0,
                  transform: `scaleX(${reveal})`,
                  transformOrigin: 'left center',
                  ...bgStyle,
                }}
              />
            )}
            <span
              style={{
                position: 'relative',
                zIndex: 1,
                ...(gradientText
                  ? {
                      backgroundImage: `linear-gradient(100deg, ${dark ? '#6F8CFF' : C.blue}, ${dark ? C.lilac : C.purple})`,
                      WebkitBackgroundClip: 'text',
                      backgroundClip: 'text',
                      color: 'transparent',
                      filter: dark ? 'drop-shadow(0 0 24px rgba(139,92,246,0.55))' : undefined,
                    }
                  : {}),
              }}
            >
              {w.text}
            </span>
          </span>
        );
      })}
    </div>
  );
};
