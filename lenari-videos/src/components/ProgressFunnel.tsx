import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT, GRAD } from '../brand';
import { pop, ramp } from '../lib/anim';
import { Icon } from './icons';

/** Funil de etapas. Com `broken`, a última etapa não recebe ninguém. */
export const ProgressFunnel: React.FC<{ steps: string[]; broken?: boolean; at: number; dark: boolean }> = ({ steps, broken, at, dark }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, fontFamily: FONT, position: 'relative' }}>
      {steps.map((s, i) => {
        const a = at + i * 8;
        const p = pop(f, a, 12, 170);
        const last = i === steps.length - 1;
        const dead = broken && last;
        const w = 760 - i * 150;
        return (
          <div key={i} style={{ position: 'relative', opacity: ramp(f, a, a + 4), transform: `scaleX(${0.4 + 0.6 * p}) translateY(${(1 - p) * 30}px)` }}>
            <div
              style={{
                width: w,
                height: 140,
                clipPath: 'polygon(0 0, 100% 0, 94% 100%, 6% 100%)',
                background: dead ? (dark ? '#2A2A3A' : '#DCDEE8') : i === 0 ? GRAD : `linear-gradient(100deg, ${C.blue}${i === 1 ? 'CC' : '99'}, ${C.purple}${i === 1 ? 'CC' : '99'})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 18,
                color: dead ? (dark ? '#7C7F95' : '#8A8FA3') : C.white,
                fontWeight: 800,
                fontSize: 54,
                border: dead ? '4px dashed rgba(240,68,91,0.6)' : undefined,
              }}
            >
              {s}
            </div>
            {dead && (
              <div style={{ position: 'absolute', right: -70, top: 20, transform: `scale(${pop(f, a + 14, 9, 200)})` }}>
                <div style={{ width: 100, height: 100, borderRadius: 99, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 40px rgba(240,68,91,0.6)' }}>
                  <Icon name="x" size={60} color={C.white} stroke={3} />
                </div>
              </div>
            )}
          </div>
        );
      })}
      {/* bolinhas (pessoas) que caem antes da última etapa */}
      {broken &&
        [0, 1, 2, 3, 4].map((k) => {
          const t = (f - at - 10 - k * 7) / 26;
          if (t < 0 || t > 1) return null;
          const x = 380 + (k % 2 ? 1 : -1) * (150 + k * 30) * t;
          const y = 200 + 260 * t * t;
          return <div key={k} style={{ position: 'absolute', left: x, top: y, width: 30, height: 30, borderRadius: 99, background: C.lilac, opacity: 1 - t }} />;
        })}
    </div>
  );
};
