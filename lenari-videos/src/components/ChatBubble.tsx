import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT, GRAD } from '../brand';
import { pop, ramp } from '../lib/anim';

/** Balão de mensagem: "client" à esquerda (claro), "me" à direita (gradiente). */
export const ChatBubble: React.FC<{ at: number; from: 'client' | 'me'; text: string; dark: boolean }> = ({ at, from, text, dark }) => {
  const f = useCurrentFrame();
  const typing = f >= at - 12 && f < at;
  const p = pop(f, at, 11, 190);
  const me = from === 'me';
  const bubble: React.CSSProperties = {
    maxWidth: 640,
    padding: '28px 38px',
    borderRadius: 44,
    borderBottomLeftRadius: me ? 44 : 10,
    borderBottomRightRadius: me ? 10 : 44,
    fontFamily: FONT,
    fontWeight: 700,
    fontSize: 50,
    lineHeight: 1.15,
    background: me ? GRAD : dark ? '#24243A' : C.white,
    color: me || dark ? C.white : C.black,
    boxShadow: me ? '0 18px 50px rgba(91,92,255,0.4)' : '0 18px 50px rgba(30,30,80,0.16)',
  };
  return (
    <div style={{ display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start', width: '100%', minHeight: 110 }}>
      {typing && (
        <div style={{ ...bubble, padding: '30px 34px', display: 'flex', gap: 12 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 18, height: 18, borderRadius: 99, background: me ? C.white : C.gray, opacity: 0.4 + 0.6 * Math.abs(Math.sin((f + i * 4) / 4)) }} />
          ))}
        </div>
      )}
      {f >= at && (
        <div style={{ ...bubble, opacity: ramp(f, at, at + 3), transform: `scale(${0.6 + 0.4 * p})`, transformOrigin: me ? '100% 100%' : '0% 100%' }}>{text}</div>
      )}
    </div>
  );
};
