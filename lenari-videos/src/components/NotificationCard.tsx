import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, GRAD } from '../brand';
import { pop, ramp } from '../lib/anim';
import { Icon } from './icons';
import { cardStyle } from './ui';
import type { IconName } from '../../videos/types';

/** Card de notificação ("Venda aprovada", "Nova mensagem", etc.). */
export const NotificationCard: React.FC<{ at: number; title: string; body?: string; variant?: 'success' | 'empty' | 'info'; width?: number; icon?: IconName }> = ({ at, title, body, variant = 'info', width = 700, icon }) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 12, 180);
  const op = ramp(f, at, at + 4);
  const shake = variant === 'empty' ? Math.sin((f - at) * 1.3) * Math.max(0, 1 - (f - at) / 18) * 10 : 0;
  const tile = variant === 'success' ? `linear-gradient(135deg,#2BD99A,${C.green})` : variant === 'empty' ? '#C9CCD8' : GRAD;
  const ic: IconName = icon ?? (variant === 'success' ? 'check' : variant === 'empty' ? 'chat' : 'bolt');
  return (
    <div
      style={{
        ...cardStyle(false),
        width,
        borderRadius: 34,
        padding: '30px 34px',
        display: 'flex',
        alignItems: 'center',
        gap: 28,
        opacity: op,
        transform: `translateY(${(1 - p) * -80}px) translateX(${shake}px) scale(${0.85 + 0.15 * p})`,
        background: 'rgba(255,255,255,0.97)',
      }}
    >
      <div style={{ width: 104, height: 104, flexShrink: 0, borderRadius: 28, background: tile, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={ic} size={60} color={C.white} stroke={2.2} draw={ramp(f, at + 3, at + 14)} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ fontWeight: 800, fontSize: 46, lineHeight: 1.1, color: C.black }}>{title}</div>
        {body && <div style={{ fontWeight: 600, fontSize: 36, color: C.gray }}>{body}</div>}
      </div>
    </div>
  );
};
