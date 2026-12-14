import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { C, FONT, GRAD, IMPACT } from '../brand';
import { clamp, pop, ramp } from '../lib/anim';
import type { Cue } from '../lib/timeline';
import { Icon } from './icons';
import { cardStyle, Cursor, Skel } from './ui';
import { NotificationCard } from './NotificationCard';
import type { IconName } from '../../videos/types';

const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const WD = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const MonthGrid: React.FC<{ month: number; year: number; marks?: number[]; markFrames?: number[]; open?: boolean; dim?: boolean }> = ({ month, year, marks = [], markFrames = [], open, dim }) => {
  const f = useCurrentFrame();
  const first = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  return (
    <div style={{ padding: '34px 36px 38px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
        <div style={{ fontWeight: 800, fontSize: 58, color: dim ? '#9A9DB0' : C.black }}>{MONTHS[month]}</div>
        <Icon name="calendar" size={56} color={C.purple} stroke={2} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8 }}>
        {WD.map((d, i) => (
          <div key={'w' + i} style={{ textAlign: 'center', fontWeight: 700, fontSize: 30, color: '#9A9DB0', paddingBottom: 6 }}>{d}</div>
        ))}
        {cells.map((d, i) => {
          const mi = d ? marks.indexOf(d) : -1;
          const mf = mi >= 0 ? markFrames[mi] ?? 0 : Infinity;
          const on = f >= mf;
          const p = on ? pop(f, mf, 10, 220) : 0;
          return (
            <div key={i} style={{ height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
              {on && (
                <div
                  style={{
                    position: 'absolute',
                    width: 66,
                    height: 66,
                    borderRadius: 20,
                    transform: `scale(${p})`,
                    background: open ? 'rgba(34,197,139,0.14)' : GRAD,
                    border: open ? `4px solid ${C.green}` : undefined,
                    boxShadow: open ? undefined : '0 8px 20px rgba(91,92,255,0.4)',
                  }}
                />
              )}
              <span style={{ position: 'relative', fontWeight: 700, fontSize: 34, color: on && !open ? C.white : d ? (dim ? '#B5B8C8' : '#3A3D52') : 'transparent' }}>{d ?? '.'}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Calendário: preenche, vira o mês ou mostra datas abertas. */
export const CalendarCard: React.FC<{ month: number; year: number; mode: 'fill' | 'flip' | 'open' | 'empty'; marks?: number[]; flipToMonth?: number; badge?: string; cues: Cue[] }> = ({ month, year, mode, marks = [], flipToMonth = month + 1, badge, cues }) => {
  const f = useCurrentFrame();
  const at = cues[0].frame;
  const p = pop(f, at, 13, 160);
  const markFrames = marks.map((_, i) => cues[1 + i]?.frame ?? 0);
  const flipAt = mode === 'flip' ? cues[1].frame : 100000;
  const fp = interpolate(f, [flipAt, flipAt + 12], [0, 1], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  return (
    <div style={{ position: 'relative', width: 740, fontFamily: FONT, opacity: ramp(f, at, at + 4), transform: `translateY(${(1 - p) * 60}px) scale(${0.85 + 0.15 * p})` }}>
      <div style={{ ...cardStyle(), position: 'relative', overflow: 'visible' }}>
        {/* argolas */}
        {mode === 'flip' ? (
          <div style={{ perspective: 2000 }}>
            <MonthGrid month={flipToMonth} year={year} dim />
            {fp < 1 && (
              <div style={{ position: 'absolute', inset: 0, ...cardStyle(), boxShadow: 'none', transformOrigin: '50% 0%', transform: `rotateX(${fp * 105}deg)`, backfaceVisibility: 'hidden', opacity: fp > 0.85 ? 0 : 1 }}>
                <MonthGrid month={month} year={year} />
              </div>
            )}
          </div>
        ) : (
          <MonthGrid month={month} year={year} marks={marks} markFrames={markFrames} open={mode === 'open'} />
        )}
      </div>
      {badge && (
        <div style={{ position: 'absolute', right: -10, top: -44, transform: `rotate(6deg) scale(${pop(f, at + 10, 9, 200)})`, background: `linear-gradient(135deg,#2BD99A,${C.green})`, color: C.white, fontWeight: 800, fontSize: 46, padding: '16px 32px', borderRadius: 999, boxShadow: '0 14px 40px rgba(34,197,139,0.5)' }}>
          {badge}
        </div>
      )}
    </div>
  );
};

/** Semana com dias marcados. */
export const WeekCard: React.FC<{ marks: number[]; crossAll?: boolean; label?: string; cues: Cue[]; dur: number; dark: boolean }> = ({ marks, crossAll, label, cues, dur, dark }) => {
  const f = useCurrentFrame();
  const at = cues[0].frame;
  const p = pop(f, at, 13, 160);
  const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  const crossAt = Math.min((cues[cues.length - 1]?.frame ?? 0) + 8, dur - 30);
  const cross = crossAll ? ramp(f, crossAt, crossAt + 10) : 0;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, fontFamily: FONT, opacity: ramp(f, at, at + 4), transform: `scale(${0.85 + 0.15 * p})` }}>
      {label && (
        <div style={{ background: crossAll ? (dark ? '#2A2A3A' : '#E4E6EE') : GRAD, color: crossAll ? (dark ? C.white : C.black) : C.white, fontWeight: 800, fontSize: 50, padding: '16px 38px', borderRadius: 999, position: 'relative' }}>
          {label}
          {crossAll && <div style={{ position: 'absolute', left: 24, right: 24, top: '50%', height: 8, borderRadius: 8, background: C.red, transform: `scaleX(${cross})`, transformOrigin: 'left' }} />}
        </div>
      )}
      <div style={{ display: 'flex', gap: 12, position: 'relative' }}>
        {days.map((d, i) => {
          const mi = marks.indexOf(i);
          const mf = mi >= 0 ? cues[1 + mi].frame : Infinity;
          const on = f >= mf;
          const mp = on ? pop(f, mf, 9, 220) : 0;
          return (
            <div key={i} style={{ width: 100, height: 168, borderRadius: 28, ...cardStyle(dark), background: dark ? '#1E1E2C' : C.white, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '22px 0' }}>
              <div style={{ fontWeight: 700, fontSize: 30, color: '#9A9DB0' }}>{d}</div>
              <div style={{ width: 66, height: 66, borderRadius: 20, background: on ? (crossAll ? '#B9BCCB' : GRAD) : dark ? '#2C2C3E' : '#EEF0F6', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 0.7 + 0.3 * mp : 1})`, boxShadow: on && !crossAll ? '0 10px 26px rgba(91,92,255,0.5)' : undefined }}>
                {on && <Icon name="check" size={44} color={C.white} stroke={3} />}
              </div>
            </div>
          );
        })}
        {crossAll && (
          <div style={{ position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%,-50%) scale(${pop(f, crossAt + 4, 8, 200)})` }}>
            <div style={{ width: 170, height: 170, borderRadius: 999, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 60px rgba(240,68,91,0.6)' }}>
              <Icon name="x" size={110} color={C.white} stroke={3} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/** Perfil genérico com data do último post. */
export const ProfileCard: React.FC<{ handle: string; lastPost: string; stale?: boolean; cues: Cue[] }> = ({ handle, lastPost, stale, cues }) => {
  const f = useCurrentFrame();
  const at = cues[0].frame;
  const badgeAt = cues[1].frame;
  const p = pop(f, at, 13, 160);
  const tiles = ['#FFB86B', '#93C5FD', '#F9A8D4', '#6EE7B7', '#FDE68A', '#C4B5FD'];
  return (
    <div style={{ ...cardStyle(), width: 740, padding: 40, opacity: ramp(f, at, at + 4), transform: `translateY(${(1 - p) * 60}px) scale(${0.85 + 0.15 * p})`, position: 'relative' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
        <div style={{ width: 140, height: 140, borderRadius: 99, padding: 6, background: stale ? '#D5D7E0' : GRAD }}>
          <div style={{ width: '100%', height: '100%', borderRadius: 99, background: '#EEF0F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="store" size={70} color="#9A9DB0" />
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontWeight: 800, fontSize: 48 }}>{handle}</div>
          <Skel w={300} h={18} />
          <Skel w={220} h={18} />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginTop: 34, filter: stale ? 'grayscale(0.85)' : undefined, opacity: stale ? 0.55 : 1 }}>
        {tiles.map((t, i) => (
          <div key={i} style={{ height: 150, borderRadius: 14, background: t }} />
        ))}
      </div>
      <div style={{ position: 'absolute', left: '50%', bottom: -46, transform: `translateX(-50%) scale(${pop(f, badgeAt, 9, 200)}) rotate(-3deg)`, display: 'flex', alignItems: 'center', gap: 16, background: C.red, color: C.white, fontWeight: 800, fontSize: 46, padding: '18px 36px', borderRadius: 999, whiteSpace: 'nowrap', boxShadow: '0 16px 44px rgba(240,68,91,0.5)' }}>
        <Icon name="clock" size={50} color={C.white} stroke={2.4} />
        Último post: {lastPost}
      </div>
    </div>
  );
};

/** Dois perfis lado a lado: parado x ativo. */
export const CompareCards: React.FC<{ left: { title: string; sub: string; good?: boolean }; right: { title: string; sub: string; good?: boolean }; cues: Cue[]; dur: number }> = ({ left, right, cues, dur }) => {
  const f = useCurrentFrame();
  const card = (c: { title: string; sub: string; good?: boolean }, at: number) => {
    const p = pop(f, at, 12, 170);
    return (
      <div style={{ ...cardStyle(), width: 330, padding: '34px 22px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, opacity: ramp(f, at, at + 4), transform: `translateY(${(1 - p) * 60}px) scale(${(0.85 + 0.15 * p) * (c.good ? 1 + 0.05 * ramp(f, dur * 0.5, dur * 0.5 + 10) : 1)})`, filter: c.good ? undefined : `grayscale(${ramp(f, dur * 0.5, dur * 0.5 + 10)})`, border: c.good ? `5px solid ${C.green}` : '5px solid transparent' }}>
        <div style={{ width: 130, height: 130, borderRadius: 99, background: c.good ? GRAD : '#D5D7E0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="store" size={70} color={C.white} />
        </div>
        <div style={{ fontWeight: 800, fontSize: 40, whiteSpace: 'nowrap' }}>{c.title}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 5, width: '100%' }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ height: 80, borderRadius: 8, background: c.good ? ['#FFB86B', '#93C5FD', '#F9A8D4', '#6EE7B7', '#FDE68A', '#C4B5FD'][i] : '#E1E3EB' }} />
          ))}
        </div>
        <div style={{ fontWeight: 700, fontSize: 34, textAlign: 'center', lineHeight: 1.2, color: c.good ? C.green : C.red }}>{c.sub}</div>
      </div>
    );
  };
  const arrowAt = cues[1].frame + 10;
  return (
    <div style={{ display: 'flex', gap: 110, fontFamily: FONT, position: 'relative' }}>
      {card(left, cues[0].frame)}
      {card(right, cues[1].frame)}
      <div style={{ position: 'absolute', left: 340, top: 220, transform: `scale(${pop(f, arrowAt, 10, 200)})` }}>
        <div style={{ width: 100, height: 100, borderRadius: 99, background: C.white, boxShadow: '0 12px 40px rgba(30,30,80,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateX(${Math.sin(f / 5) * 6}px)` }}>
          <Icon name="arrowRight" size={66} color={C.purple} stroke={2.8} />
        </div>
      </div>
    </div>
  );
};

/** Bio de exemplo (negócio inventado) em 5 estados. */
export const BioMockup: React.FC<{ state: 'intro' | 'err1' | 'err2' | 'err3' | 'fixed'; cues: Cue[] }> = ({ state, cues }) => {
  const f = useCurrentFrame();
  const at = cues[0].frame;
  const mark = cues[1].frame;
  const enter = state === 'intro' ? pop(f, at, 13, 160) : 1;
  const fixT = state === 'fixed' ? ramp(f, mark - 6, mark + 2) : 0;
  const bad = ['Bem-vindos ao nosso perfil!', 'Siga a gente', 'seunegocio.com/em-breve'];
  const good = ['Bolos sob encomenda · SP', 'Peça pelo link abaixo', 'seunegocio.com/pedidos'];
  const errIdx = state === 'err1' ? 0 : state === 'err2' ? 1 : state === 'err3' ? 2 : -1;
  const errLabels = ['O que você faz?', 'Sem chamada', 'Página não encontrada'];
  return (
    <div style={{ position: 'relative', fontFamily: FONT, transform: `translateY(${(1 - enter) * 60}px) scale(${0.85 + 0.15 * enter})`, opacity: state === 'intro' ? ramp(f, at, at + 4) : 1 }}>
      <div style={{ ...cardStyle(), width: 760, padding: '40px 44px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28, marginBottom: 30 }}>
          <div style={{ width: 130, height: 130, borderRadius: 99, background: GRAD, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="store" size={66} color={C.white} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 48 }}>Seu Negócio</div>
            <div style={{ fontWeight: 600, fontSize: 34, color: C.gray }}>@seunegocio</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {bad.map((b, i) => {
            const isErr = i === errIdx;
            const hp = isErr ? pop(f, mark, 11, 190) : 0;
            const isLink = i === 2;
            const txt = fixT > 0.5 ? good[i] : b;
            const okP = state === 'fixed' ? pop(f, mark + i * 5, 9, 220) : 0;
            return (
              <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14, padding: '14px 20px', borderRadius: 18, background: isErr ? `rgba(240,68,91,${0.12 * hp})` : state === 'fixed' && f >= mark + i * 5 ? 'rgba(34,197,139,0.1)' : 'transparent', outline: isErr ? `4px solid rgba(240,68,91,${hp})` : undefined }}>
                {isLink && <Icon name={state === 'err3' && f >= mark ? 'linkBroken' : 'link'} size={42} color={state === 'err3' && f >= mark ? C.red : C.blue} stroke={2.2} />}
                <div style={{ fontWeight: i === 0 ? 800 : 700, fontSize: 36, whiteSpace: 'nowrap', color: isLink ? C.blue : C.black, opacity: fixT > 0 ? Math.abs(fixT - 0.5) * 2 : 1, flex: 1 }}>{txt}</div>
                {state === 'fixed' && f >= mark + i * 5 && (
                  <div style={{ width: 58, height: 58, borderRadius: 99, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${okP})` }}>
                    <Icon name="check" size={40} color={C.white} stroke={3} />
                  </div>
                )}
                {isErr && f >= mark && (
                  <div style={{ width: 58, height: 58, borderRadius: 99, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${hp})` }}>
                    <Icon name="x" size={38} color={C.white} stroke={3} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 14, marginTop: 30 }}>
          <div style={{ flex: 1, height: 74, borderRadius: 18, background: state === 'fixed' && fixT > 0.5 ? GRAD : '#EEF0F6' }} />
          <div style={{ flex: 1, height: 74, borderRadius: 18, background: '#EEF0F6' }} />
        </div>
      </div>
      {errIdx >= 0 && f >= mark && (
        <div style={{ position: 'absolute', left: '50%', bottom: -50, transform: `translateX(-50%) scale(${pop(f, mark + 6, 9, 200)}) rotate(-2deg)`, background: C.red, color: C.white, fontWeight: 800, fontSize: 46, padding: '16px 34px', borderRadius: 999, whiteSpace: 'nowrap', boxShadow: '0 14px 40px rgba(240,68,91,0.5)' }}>
          {errLabels[errIdx]}
        </div>
      )}
      {state === 'intro' && (
        <div style={{ position: 'absolute', right: -24, top: -40, transform: `scale(${pop(f, mark, 9, 200)}) rotate(8deg)` }}>
          <div style={{ width: 130, height: 130, borderRadius: 40, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 44px rgba(240,68,91,0.55)' }}>
            <Icon name="warning" size={80} color={C.white} stroke={2.2} />
          </div>
        </div>
      )}
    </div>
  );
};

/** Cronômetro com anel de progresso. */
export const Stopwatch: React.FC<{ minutes: number; label: string; cues: Cue[]; dur: number; dark: boolean }> = ({ minutes, label, cues, dur, dark }) => {
  const f = useCurrentFrame();
  const at = cues[0].frame;
  const ding = cues[1].frame;
  const p = pop(f, at, 11, 170);
  const prog = interpolate(f, [at + 4, ding], [0, minutes / 60], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 2) });
  const R = 200;
  const circ = 2 * Math.PI * R;
  const shown = Math.round((prog * 60));
  const dp = f >= ding ? pop(f, ding, 8, 220) : 0;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, fontFamily: FONT, opacity: ramp(f, at, at + 4), transform: `scale(${0.7 + 0.3 * p})` }}>
      <div style={{ position: 'relative', width: 480, height: 480, transform: `scale(${1 + 0.05 * dp * (1 - ramp(f, ding + 4, ding + 14))})` }}>
        <div style={{ position: 'absolute', inset: -60, background: 'radial-gradient(circle closest-side, rgba(139,92,246,0.35), transparent 65%)' }} />
        <svg width="480" height="480" viewBox="0 0 480 480" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="sw" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor={C.blue} />
              <stop offset="1" stopColor={C.purple} />
            </linearGradient>
          </defs>
          <circle cx="240" cy="240" r={R + 26} fill={dark ? '#1A1A26' : C.white} />
          {Array.from({ length: 60 }).map((_, i) => {
            const a = (i / 60) * Math.PI * 2;
            const l = i % 5 === 0 ? 18 : 8;
            return <line key={i} x1={240 + Math.sin(a) * (R - 34)} y1={240 - Math.cos(a) * (R - 34)} x2={240 + Math.sin(a) * (R - 34 - l)} y2={240 - Math.cos(a) * (R - 34 - l)} stroke={dark ? '#4A4A60' : '#C9CCDA'} strokeWidth={i % 5 === 0 ? 4 : 2} strokeLinecap="round" />;
          })}
          <circle cx="240" cy="240" r={R} fill="none" stroke={dark ? '#2A2A3A' : '#EEF0F6'} strokeWidth="24" />
          <circle cx="240" cy="240" r={R} fill="none" stroke="url(#sw)" strokeWidth="24" strokeLinecap="round" strokeDasharray={`${circ * prog} ${circ}`} transform="rotate(-90 240 240)" />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontFamily: IMPACT, fontSize: 150, lineHeight: 1, color: dark ? C.white : C.black }}>{shown}</div>
          <div style={{ fontWeight: 800, fontSize: 46, color: dark ? C.lilac : C.purple }}>min</div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: GRAD, color: C.white, fontWeight: 800, fontSize: 50, padding: '18px 40px', borderRadius: 999, boxShadow: '0 16px 44px rgba(91,92,255,0.45)', opacity: ramp(f, at + 8, at + 14), transform: `translateY(${(1 - ramp(f, at + 8, at + 16)) * 20}px)` }}>
        {f >= ding && <Icon name="check" size={50} color={C.white} stroke={3} />}
        {label}
      </div>
    </div>
  );
};

/** Relógio com ponteiros girando rápido. */
export const ClockFace: React.FC<{ cues: Cue[]; fast?: boolean; dur: number; dark: boolean }> = ({ cues, fast = true, dur, dark }) => {
  const f = useCurrentFrame();
  const at = cues[0].frame;
  const p = pop(f, at, 11, 170);
  const speed = interpolate(f, [at, dur * 0.6, dur], [fast ? 40 : 4, fast ? 26 : 3, 2], clamp);
  let ang = 0;
  for (let i = at; i < f; i++) ang += interpolate(i, [at, dur * 0.6, dur], [fast ? 40 : 4, fast ? 26 : 3, 2], clamp);
  const minute = ang;
  const hour = ang / 12;
  const strike = ramp(f, dur - 30, dur - 20);
  return (
    <div style={{ position: 'relative', width: 520, height: 520, opacity: ramp(f, at, at + 4), transform: `scale(${0.7 + 0.3 * p})` }}>
      <div style={{ position: 'absolute', inset: -70, background: 'radial-gradient(circle closest-side, rgba(51,102,255,0.35), transparent 65%)' }} />
      <svg width="520" height="520" viewBox="0 0 520 520" style={{ position: 'absolute', inset: 0 }}>
        <circle cx="260" cy="260" r="240" fill={dark ? '#1A1A26' : C.white} stroke="url(#ck)" strokeWidth="14" />
        <defs>
          <linearGradient id="ck" x1="0" x2="1">
            <stop offset="0" stopColor={C.blue} />
            <stop offset="1" stopColor={C.purple} />
          </linearGradient>
        </defs>
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <line key={i} x1={260 + Math.sin(a) * 200} y1={260 - Math.cos(a) * 200} x2={260 + Math.sin(a) * 178} y2={260 - Math.cos(a) * 178} stroke={dark ? '#6A6A86' : '#B5B8C8'} strokeWidth="8" strokeLinecap="round" />;
        })}
        {/* rastro de movimento */}
        {[3, 2, 1].map((k) => (
          <line key={k} x1="260" y1="260" x2={260 + Math.sin(((minute - speed * k * 0.5) * Math.PI) / 180) * 170} y2={260 - Math.cos(((minute - speed * k * 0.5) * Math.PI) / 180) * 170} stroke={C.lilac} strokeOpacity={0.12 * (4 - k)} strokeWidth="12" strokeLinecap="round" />
        ))}
        <line x1="260" y1="260" x2={260 + Math.sin((hour * Math.PI) / 180) * 110} y2={260 - Math.cos((hour * Math.PI) / 180) * 110} stroke={dark ? C.white : C.black} strokeWidth="16" strokeLinecap="round" />
        <line x1="260" y1="260" x2={260 + Math.sin((minute * Math.PI) / 180) * 170} y2={260 - Math.cos((minute * Math.PI) / 180) * 170} stroke={C.purple} strokeWidth="12" strokeLinecap="round" />
        <circle cx="260" cy="260" r="18" fill={C.blue} />
      </svg>
      {strike > 0 && (
        <div style={{ position: 'absolute', left: 20, right: 20, top: 250, height: 22, borderRadius: 20, background: C.red, transform: `rotate(-35deg) scaleX(${strike})`, boxShadow: '0 10px 30px rgba(240,68,91,0.5)' }} />
      )}
    </div>
  );
};

/** Barra de busca que digita e toca no resultado. */
export const SearchBar: React.FC<{ query: string; cues: Cue[]; dark: boolean }> = ({ query, cues, dark }) => {
  const f = useCurrentFrame();
  const at = cues[0].frame;
  const click = cues[1].frame;
  const p = pop(f, at, 12, 170);
  const typed = Math.floor(interpolate(f, [at + 8, at + 8 + query.length * 2], [0, query.length], clamp));
  const resultAt = at + 10 + query.length * 2;
  const rp = pop(f, resultAt, 12, 180);
  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 26, fontFamily: FONT, width: 760, opacity: ramp(f, at, at + 4), transform: `translateY(${(1 - p) * 50}px)` }}>
      <div style={{ ...cardStyle(), borderRadius: 999, padding: '30px 40px', display: 'flex', alignItems: 'center', gap: 24 }}>
        <Icon name="search" size={60} color={C.purple} stroke={2.4} />
        <div style={{ fontWeight: 700, fontSize: 52, color: C.black }}>
          {query.slice(0, typed)}
          <span style={{ display: 'inline-block', width: 5, height: 56, background: C.purple, marginLeft: 4, verticalAlign: 'middle', opacity: Math.floor(f / 8) % 2 ? 0 : 1 }} />
        </div>
      </div>
      <div style={{ ...cardStyle(), padding: '28px 34px', display: 'flex', alignItems: 'center', gap: 24, opacity: ramp(f, resultAt, resultAt + 4), transform: `translateY(${(1 - rp) * -30}px) scale(${(0.9 + 0.1 * rp) * interpolate(f, [click - 2, click, click + 6], [1, 0.96, 1], clamp)})`, outline: f >= click ? `5px solid ${C.purple}` : undefined }}>
        <div style={{ width: 110, height: 110, borderRadius: 99, background: GRAD, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="store" size={58} color={C.white} />
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontWeight: 800, fontSize: 42 }}>{query}</div>
          <Skel w={260} h={16} />
        </div>
        <div style={{ background: GRAD, color: C.white, fontWeight: 800, fontSize: 34, padding: '16px 24px', borderRadius: 999, whiteSpace: 'nowrap' }}>Ver perfil</div>
      </div>
      <Cursor from={[700, 560]} to={[620, 200]} arrive={click} press={click} />
    </div>
  );
};

/** Cards de post (ensina / conecta / vende). */
export const PostCards: React.FC<{ cards: { label: string; icon: IconName }[]; cues: Cue[]; dark: boolean }> = ({ cards, cues, dark }) => {
  const f = useCurrentFrame();
  const grads = [`linear-gradient(160deg,#5B8CFF,${C.blue})`, `linear-gradient(160deg,#A78BFA,${C.purple})`, `linear-gradient(160deg,#7C6CFF,#5B3FD9)`];
  return (
    <div style={{ display: 'flex', gap: 24, fontFamily: FONT }}>
      {cards.map((c, i) => {
        const at = cues[i].frame;
        const p = pop(f, at, 10, 180);
        return (
          <div key={i} style={{ width: 244, opacity: ramp(f, at, at + 4), transform: `translateY(${(1 - p) * 80}px) rotate(${(i - 1) * 4 * p}deg) scale(${0.6 + 0.4 * p})` }}>
            <div style={{ height: 330, borderRadius: 30, background: grads[i % 3], boxShadow: '0 24px 60px rgba(60,60,160,0.35)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24, padding: 20 }}>
              <Icon name={c.icon} size={110} color={C.white} stroke={1.8} draw={ramp(f, at + 2, at + 14)} />
              <Skel w="70%" h={14} color="rgba(255,255,255,0.45)" />
              <Skel w="50%" h={14} color="rgba(255,255,255,0.3)" />
            </div>
            <div style={{ textAlign: 'center', marginTop: 20, fontWeight: 800, fontSize: 48, color: dark ? C.white : C.black }}>{c.label}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Placa "Fechado" balançando. */
export const ClosedSign: React.FC<{ cues: Cue[]; dark: boolean }> = ({ cues, dark }) => {
  const f = useCurrentFrame();
  const at = cues[0].frame;
  const t = Math.max(0, f - at);
  const swing = Math.sin(t / 4.5) * 14 * Math.exp(-t / 30);
  const drop = pop(f, at, 9, 140);
  return (
    <div style={{ position: 'relative', width: 620, height: 560, fontFamily: FONT, display: 'flex', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', top: 0, width: 26, height: 26, borderRadius: 99, background: dark ? '#6A6A86' : '#9A9DB0' }} />
      <div style={{ position: 'absolute', top: 13, transformOrigin: '50% 0%', transform: `translateY(${(1 - drop) * -200}px) rotate(${swing}deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: ramp(f, at, at + 3) }}>
        <svg width="420" height="130"><path d="M210 0 L40 130 M210 0 L380 130" stroke={dark ? '#8A8AA6' : '#9A9DB0'} strokeWidth="6" /></svg>
        <div style={{ width: 600, padding: '40px 0 46px', borderRadius: 36, background: C.white, border: `12px solid ${C.red}`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, boxShadow: '0 30px 80px rgba(0,0,0,0.3)' }}>
          <div style={{ fontFamily: IMPACT, fontSize: 170, lineHeight: 1, color: C.red, letterSpacing: '0.04em' }}>FECHADO</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontWeight: 700, fontSize: 40, color: C.gray }}>
            <Icon name="store" size={46} color={C.gray} /> Sem novidades
          </div>
        </div>
      </div>
    </div>
  );
};

/** Card de aprovação: botão "Aprovar" vira "Aprovado". */
export const ApprovalCard: React.FC<{ label: string; cues: Cue[] }> = ({ label, cues }) => {
  const f = useCurrentFrame();
  const at = cues[0].frame;
  const press = cues[1].frame;
  const notif = cues[2].frame;
  const p = pop(f, at, 13, 160);
  const done = f >= press;
  const s = interpolate(f, [press - 2, press, press + 6], [1, 0.92, 1], clamp);
  return (
    <div style={{ position: 'relative', fontFamily: FONT, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: ramp(f, at, at + 4), transform: `translateY(${(1 - p) * 60}px) scale(${0.85 + 0.15 * p})` }}>
      <div style={{ ...cardStyle(), width: 700, padding: 34, display: 'flex', flexDirection: 'column', gap: 26 }}>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          <div style={{ width: 210, height: 260, borderRadius: 24, background: 'linear-gradient(135deg,#93C5FD,#8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="image" size={100} color={C.white} />
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontWeight: 800, fontSize: 44 }}>Post da semana</div>
            <Skel w="90%" h={18} />
            <Skel w="75%" h={18} />
            <Skel w="60%" h={18} />
          </div>
        </div>
        <div style={{ position: 'relative', transform: `scale(${s})`, borderRadius: 999, padding: '28px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, fontWeight: 800, fontSize: 54, color: C.white, background: done ? `linear-gradient(135deg,#2BD99A,${C.green})` : GRAD, boxShadow: done ? '0 18px 50px rgba(34,197,139,0.5)' : '0 18px 50px rgba(91,92,255,0.45)' }}>
          {done && <Icon name="check" size={58} color={C.white} stroke={3} draw={ramp(f, press, press + 8)} />}
          {done ? label : 'Aprovar'}
        </div>
      </div>
      <div style={{ position: 'absolute', top: -150 }}>{f >= notif && <NotificationCard at={notif} title="Post aprovado" body="Pronto pra publicar" variant="success" width={620} />}</div>
      <Cursor from={[640, 640]} to={[350, 420]} arrive={press} press={press} />
    </div>
  );
};
