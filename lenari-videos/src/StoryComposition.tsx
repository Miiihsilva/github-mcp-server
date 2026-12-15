import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT, GRAD, HANDLE, IMPACT, LINK } from './brand';
import { Backdrop, Grain } from './components/Scene';
import { Icon } from './components/icons';
import { IconPop } from './components/ui';
import { Logo } from './components/Logo';
import { loadFonts } from './lib/fonts';
import type { StoryFrame } from '../stories/types';

loadFonts();

/** Story estático. Zona útil: x 90–990, y 250–1580 (fora da barra e da caixa de resposta do Instagram). */
const L = 90;
const W = 900;
const TOP = 300;

/** Texto com *destaque* em gradiente. */
const Rich: React.FC<{ text: string; dark: boolean; size: number; impact?: boolean; weight?: number; align?: 'left' | 'center' }> = ({ text, dark, size, impact, weight = 800, align = 'left' }) => {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <div
      style={{
        fontFamily: impact ? IMPACT : FONT,
        fontWeight: impact ? 400 : weight,
        fontSize: size,
        lineHeight: impact ? 1.02 : 1.12,
        letterSpacing: impact ? '0.005em' : '-0.025em',
        textTransform: impact ? 'uppercase' : undefined,
        color: dark ? C.white : C.black,
        textAlign: align,
        textWrap: 'balance' as any,
      }}
    >
      {parts.map((p, i) =>
        p.startsWith('*') ? (
          <span key={i} style={{ background: GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitBoxDecorationBreak: 'clone' }}>
            {p.slice(1, -1)}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </div>
  );
};

const Card: React.FC<{ dark: boolean; children: React.ReactNode; style?: React.CSSProperties }> = ({ dark, children, style }) => (
  <div
    style={{
      background: dark ? 'rgba(255,255,255,0.06)' : C.white,
      border: dark ? '2px solid rgba(255,255,255,0.12)' : '2px solid rgba(30,30,30,0.06)',
      borderRadius: 44,
      padding: '48px 52px',
      boxShadow: dark ? '0 30px 80px rgba(0,0,0,0.35)' : '0 30px 80px rgba(51,102,255,0.14)',
      ...style,
    }}
  >
    {children}
  </div>
);

const Pill: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ alignSelf: 'flex-start', background: GRAD, color: C.white, fontFamily: FONT, fontWeight: 800, fontSize: 40, padding: '14px 30px', borderRadius: 999, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
    {children}
  </div>
);

const Body: React.FC<{ dark: boolean; children: React.ReactNode; size?: number }> = ({ dark, children, size = 46 }) => (
  <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: size, lineHeight: 1.35, color: dark ? 'rgba(255,255,255,0.82)' : 'rgba(30,30,30,0.78)' }}>{children}</div>
);

/** Área tracejada onde a figurinha do Instagram será colada. */
const StickerSpot: React.FC<{ dark: boolean; label: string; h: number }> = ({ dark, label, h }) => (
  <div
    style={{
      height: h,
      borderRadius: 40,
      border: `4px dashed ${dark ? 'rgba(167,139,250,0.55)' : 'rgba(139,92,246,0.45)'}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: FONT,
      fontWeight: 600,
      fontSize: 34,
      color: dark ? 'rgba(255,255,255,0.45)' : 'rgba(30,30,30,0.4)',
    }}
  >
    {label}
  </div>
);

const Header: React.FC<{ dark: boolean; index: number; total: number }> = ({ dark, index, total }) => (
  <div style={{ position: 'absolute', left: L, top: 250 - 60, width: W, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
    <Logo height={56} dark={dark} />
    <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: dark ? 'rgba(255,255,255,0.55)' : 'rgba(30,30,30,0.45)' }}>
      {index}/{total}
    </div>
  </div>
);

const Footer: React.FC<{ dark: boolean }> = ({ dark }) => (
  <div style={{ position: 'absolute', left: L, top: 1500, width: W, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 34, color: dark ? 'rgba(255,255,255,0.6)' : 'rgba(30,30,30,0.5)' }}>
    {HANDLE}
  </div>
);

const Content: React.FC<{ frame: StoryFrame; dark: boolean }> = ({ frame: s, dark }) => {
  const col: React.CSSProperties = { position: 'absolute', left: L, top: TOP + 60, width: W, height: 1140, display: 'flex', flexDirection: 'column', gap: 44 };
  switch (s.type) {
    case 'cover':
      return (
        <div style={{ ...col, justifyContent: 'center' }}>
          {s.icon && <IconPop icon={s.icon} at={-60} size={190} dark={dark} />}
          {s.kicker && <Pill>{s.kicker}</Pill>}
          <Rich text={s.title} dark={dark} size={128} impact />
          {s.sub && <Body dark={dark} size={50}>{s.sub}</Body>}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.purple }}>
            toca pra ver <Icon name="arrowRight" size={48} color={C.purple} stroke={2.4} />
          </div>
        </div>
      );
    case 'tip':
      return (
        <div style={{ ...col, justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
            {s.n != null && <div style={{ fontFamily: IMPACT, fontSize: 200, lineHeight: 0.9, background: GRAD, WebkitBackgroundClip: 'text', color: 'transparent' }}>{String(s.n).padStart(2, '0')}</div>}
            {s.icon && <IconPop icon={s.icon} at={-60} size={150} dark={dark} />}
          </div>
          <Rich text={s.title} dark={dark} size={86} />
          <Card dark={dark}>
            <Body dark={dark}>{s.body}</Body>
          </Card>
        </div>
      );
    case 'list':
      return (
        <div style={{ ...col, justifyContent: 'center' }}>
          <Rich text={s.title} dark={dark} size={92} />
          <Card dark={dark} style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
            {s.items.map((it, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 26 }}>
                <div style={{ flex: 'none', width: 64, height: 64, borderRadius: 20, background: s.good === false ? `linear-gradient(135deg,#FF6B7E,${C.red})` : GRAD, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={s.good === false ? 'x' : 'check'} size={40} color={C.white} stroke={2.6} />
                </div>
                <Body dark={dark} size={46}>{it}</Body>
              </div>
            ))}
          </Card>
        </div>
      );
    case 'myth':
      return (
        <div style={{ ...col, justifyContent: 'center' }}>
          <Card dark={dark} style={{ borderColor: 'rgba(240,68,91,0.45)' }}>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, color: C.red, letterSpacing: '0.08em', marginBottom: 18 }}>MITO</div>
            <Body dark={dark} size={52}>{s.myth}</Body>
          </Card>
          <Card dark={dark} style={{ borderColor: 'rgba(51,102,255,0.5)' }}>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, color: C.blue, letterSpacing: '0.08em', marginBottom: 18 }}>NA REAL</div>
            <Rich text={s.truth} dark={dark} size={60} />
          </Card>
        </div>
      );
    case 'poll':
      return (
        <div style={{ ...col, gap: 50 }}>
          <div style={{ height: 120 }} />
          <Rich text={s.question} dark={dark} size={100} />
          <Body dark={dark} size={44}>Vota aqui embaixo</Body>
          <StickerSpot dark={dark} label={`enquete: ${s.options[0]} / ${s.options[1]}`} h={380} />
        </div>
      );
    case 'question':
      return (
        <div style={{ ...col, gap: 50 }}>
          <div style={{ height: 120 }} />
          <Rich text={s.title} dark={dark} size={100} />
          <Body dark={dark} size={44}>{s.prompt}</Body>
          <StickerSpot dark={dark} label="caixinha de perguntas" h={380} />
        </div>
      );
    case 'cta':
      return (
        <div style={{ ...col, justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
          <Logo height={130} dark={dark} />
          <Rich text={s.title} dark={dark} size={96} align="center" />
          <div style={{ background: GRAD, color: C.white, fontFamily: FONT, fontWeight: 800, fontSize: 52, padding: '36px 60px', borderRadius: 999, boxShadow: '0 24px 70px rgba(91,92,255,0.45)', display: 'flex', alignItems: 'center', gap: 20 }}>
            {s.action} <Icon name="arrowRight" size={56} color={C.white} stroke={2.4} />
          </div>
          {s.sub && <Body dark={dark} size={42}>{s.sub}</Body>}
          <Body dark={dark} size={38}>{LINK}</Body>
        </div>
      );
  }
};

export const StoryComposition: React.FC<{ frame: StoryFrame; index: number; total: number }> = ({ frame, index, total }) => {
  const dark = (frame.bg ?? (index % 2 === 1 ? 'dark' : 'light')) === 'dark';
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Backdrop bg={dark ? 'dark' : 'light'} seed={index * 7 + 3} />
      <Header dark={dark} index={index} total={total} />
      <Content frame={frame} dark={dark} />
      {frame.type !== 'cta' && <Footer dark={dark} />}
      <Grain opacity={dark ? 0.08 : 0.05} />
    </AbsoluteFill>
  );
};
