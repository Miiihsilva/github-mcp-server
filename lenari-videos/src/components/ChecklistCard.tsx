import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, GRAD } from '../brand';
import { pop, ramp } from '../lib/anim';
import type { Cue } from '../lib/timeline';
import { Icon } from './icons';
import { cardStyle } from './ui';

/**
 * Checklist. Pistas: [0]=card entra, depois para cada item [entra, marca].
 */
export const ChecklistCard: React.FC<{ title?: string; items: { text: string; checked?: boolean }[]; cues: Cue[] }> = ({ title, items, cues }) => {
  const f = useCurrentFrame();
  const at = cues[0].frame;
  const p = pop(f, at, 13, 160);
  return (
    <div style={{ ...cardStyle(), width: 760, padding: '44px 46px', display: 'flex', flexDirection: 'column', gap: 30, opacity: ramp(f, at, at + 4), transform: `translateY(${(1 - p) * 60}px) scale(${0.85 + 0.15 * p})` }}>
      {title && (
        <div style={{ alignSelf: 'flex-start', background: GRAD, color: C.white, fontWeight: 800, fontSize: 40, padding: '12px 28px', borderRadius: 999 }}>{title}</div>
      )}
      {items.map((it, i) => {
        const inF = cues[1 + i * 2].frame;
        const chk = cues[2 + i * 2].frame;
        const ip = pop(f, inF, 14, 180);
        const cp = it.checked ? pop(f, chk, 9, 220) : 0;
        const done = it.checked && f >= chk;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 28, opacity: ramp(f, inF, inF + 4), transform: `translateX(${(1 - ip) * -60}px)` }}>
            <div style={{ position: 'relative', width: 78, height: 78, flexShrink: 0, borderRadius: 24, border: `5px solid ${done ? 'transparent' : '#C9CCDA'}`, background: done ? GRAD : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${done ? 0.8 + 0.2 * cp : 1})`, boxShadow: done ? '0 10px 30px rgba(91,92,255,0.45)' : undefined }}>
              {done && <Icon name="check" size={52} color={C.white} stroke={3} draw={ramp(f, chk, chk + 8)} />}
            </div>
            <div style={{ fontWeight: 800, fontSize: 50, lineHeight: 1.12, color: C.black }}>{it.text}</div>
          </div>
        );
      })}
    </div>
  );
};
