import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT, GRAD } from '../brand';
import { Icon } from './icons';
import { Skel } from './ui';
import type { IconName } from '../../videos/types';

/** Celular genérico (sem marca de nenhum fabricante ou app). */
export const PhoneMockup: React.FC<{ width?: number; children: React.ReactNode; screenBg?: string }> = ({ width = 340, children, screenBg = C.white }) => {
  const h = width * 2.05;
  const r = width * 0.16;
  return (
    <div
      style={{
        width,
        height: h,
        borderRadius: r,
        background: 'linear-gradient(145deg,#2A2A36,#0B0B10)',
        padding: width * 0.035,
        boxShadow: '0 40px 90px rgba(10,10,40,0.45), inset 0 0 0 3px rgba(255,255,255,0.08)',
        position: 'relative',
      }}
    >
      <div style={{ width: '100%', height: '100%', borderRadius: r * 0.82, overflow: 'hidden', background: screenBg, position: 'relative', fontFamily: FONT }}>
        {children}
        <div style={{ position: 'absolute', top: width * 0.03, left: '50%', width: width * 0.3, height: width * 0.075, marginLeft: -width * 0.15, borderRadius: 99, background: '#0B0B10' }} />
      </div>
    </div>
  );
};

const POSTS: { icon: IconName; g: string }[] = [
  { icon: 'store', g: 'linear-gradient(135deg,#FFB86B,#FF6B8B)' },
  { icon: 'sparkle', g: 'linear-gradient(135deg,#6EE7B7,#3B82F6)' },
  { icon: 'cart', g: 'linear-gradient(135deg,#FDE68A,#F59E0B)' },
  { icon: 'heart', g: 'linear-gradient(135deg,#F9A8D4,#A78BFA)' },
  { icon: 'image', g: 'linear-gradient(135deg,#93C5FD,#6366F1)' },
  { icon: 'megaphone', g: 'linear-gradient(135deg,#FCA5A5,#EF4444)' },
];

/** Tela de feed rolando, com posts de assuntos diferentes. */
export const FeedScreen: React.FC<{ width: number; speed?: number }> = ({ width, speed = 7 }) => {
  const f = useCurrentFrame();
  const postH = width * 1.25;
  const scroll = (f * speed) % (postH * POSTS.length);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: width * 0.25, background: C.white, zIndex: 2, display: 'flex', alignItems: 'flex-end', padding: `0 ${width * 0.06}px ${width * 0.03}px`, justifyContent: 'space-between', borderBottom: '2px solid #EEF0F5' }}>
        <Skel w={width * 0.32} h={width * 0.05} color="#1E1E1E" />
        <div style={{ display: 'flex', gap: width * 0.04 }}>
          <Icon name="heart" size={width * 0.08} color="#1E1E1E" />
          <Icon name="send" size={width * 0.08} color="#1E1E1E" />
        </div>
      </div>
      <div style={{ position: 'absolute', top: width * 0.25 - scroll, left: 0, right: 0 }}>
        {[...POSTS, ...POSTS].map((p, i) => (
          <div key={i} style={{ height: postH, padding: `${width * 0.04}px 0` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: width * 0.03, padding: `0 ${width * 0.05}px ${width * 0.03}px` }}>
              <div style={{ width: width * 0.09, height: width * 0.09, borderRadius: 99, background: GRAD }} />
              <Skel w={width * 0.3} h={width * 0.035} />
            </div>
            <div style={{ height: width * 0.86, background: p.g, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={p.icon} size={width * 0.3} color="rgba(255,255,255,0.95)" stroke={1.6} />
            </div>
            <div style={{ display: 'flex', gap: width * 0.04, padding: `${width * 0.03}px ${width * 0.05}px` }}>
              <Icon name="heart" size={width * 0.075} color="#1E1E1E" />
              <Icon name="chat" size={width * 0.075} color="#1E1E1E" />
              <Icon name="send" size={width * 0.075} color="#1E1E1E" />
            </div>
            <Skel w="70%" h={width * 0.03} style={{ marginLeft: width * 0.05 }} />
          </div>
        ))}
      </div>
    </div>
  );
};

/** Tela de mensagens vazia. */
export const InboxScreen: React.FC<{ width: number }> = ({ width }) => (
  <div style={{ position: 'absolute', inset: 0, background: '#F7F7FA' }}>
    <div style={{ height: width * 0.25, display: 'flex', alignItems: 'flex-end', padding: `0 ${width * 0.06}px ${width * 0.03}px`, fontWeight: 800, fontSize: width * 0.075, color: C.black, borderBottom: '2px solid #ECEEF4', background: C.white }}>
      Mensagens
    </div>
    {[0, 1, 2, 3, 4].map((i) => (
      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: width * 0.04, padding: `${width * 0.045}px ${width * 0.06}px`, opacity: 0.35 }}>
        <div style={{ width: width * 0.14, height: width * 0.14, borderRadius: 99, background: '#DADDE8' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: width * 0.025 }}>
          <Skel w={width * 0.4} h={width * 0.035} color="#D3D6E2" />
          <Skel w={width * 0.25} h={width * 0.03} color="#E3E5EE" />
        </div>
      </div>
    ))}
  </div>
);
