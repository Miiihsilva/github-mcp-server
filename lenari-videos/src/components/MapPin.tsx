import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT } from '../brand';
import { pop, ramp } from '../lib/anim';
import { Icon } from './icons';
import { cardStyle } from './ui';

/** Mapa genérico com um pin que cai e quica. */
export const MapPin: React.FC<{ label: string; at: number }> = ({ label, at }) => {
  const f = useCurrentFrame();
  const drop = pop(f, at + 6, 8, 160);
  const ring = ramp(f, at + 12, at + 34);
  return (
    <div style={{ ...cardStyle(), width: 760, height: 560, overflow: 'hidden', position: 'relative', background: '#EEF1F8', transform: `scale(${pop(f, at)})` }}>
      <svg width="760" height="560" style={{ position: 'absolute', inset: 0 }}>
        {[80, 220, 360, 500].map((y) => <line key={y} x1="0" y1={y} x2="760" y2={y - 60} stroke="#FFFFFF" strokeWidth="22" />)}
        {[120, 330, 560].map((x) => <line key={x} x1={x} y1="0" x2={x + 80} y2="560" stroke="#FFFFFF" strokeWidth="22" />)}
        <rect x="430" y="300" width="160" height="120" rx="18" fill="#D7F0E2" />
      </svg>
      <div style={{ position: 'absolute', left: 380 - 90 * ring, top: 300 - 30 * ring, width: 180 * ring, height: 60 * ring, borderRadius: '50%', border: `5px solid rgba(139,92,246,${1 - ring})` }} />
      <div style={{ position: 'absolute', left: 380 - 70, top: 300 - 150 - (1 - drop) * 260 }}>
        <div style={{ width: 140, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', filter: 'drop-shadow(0 14px 24px rgba(91,92,255,0.5))' }}>
          <svg width="140" height="140" viewBox="0 0 24 24"><path d="M12 22s-7-6.6-7-12a7 7 0 0114 0c0 5.4-7 12-7 12z" fill="url(#pg)" /><circle cx="12" cy="9.8" r="2.8" fill="#fff" /><defs><linearGradient id="pg" x1="0" x2="1"><stop offset="0" stopColor={C.blue} /><stop offset="1" stopColor={C.purple} /></linearGradient></defs></svg>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 40, bottom: 40, display: 'flex', alignItems: 'center', gap: 16, background: C.white, borderRadius: 24, padding: '18px 28px', fontFamily: FONT, fontWeight: 800, fontSize: 44, opacity: ramp(f, at + 16, at + 22) }}>
        <Icon name="pin" size={48} color={C.purple} stroke={2.2} />
        {label}
      </div>
    </div>
  );
};
