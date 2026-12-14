import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import type { VideoSpec } from '../videos/types';
import { buildTimeline, type SceneT } from './lib/timeline';
import { Scene } from './components/Scene';
import { KineticText } from './components/KineticText';
import { ElementRenderer } from './components/ElementRenderer';
import { EndCard } from './components/EndCard';
import { Logo } from './components/Logo';
import { CONTENT } from './brand';
import { loadFonts } from './lib/fonts';
import { AUDIO_MIX } from './generated/assets';
import { TIMINGS } from './generated/timings';
import { ramp } from './lib/anim';

loadFonts();

const SceneView: React.FC<{ sc: SceneT }> = ({ sc }) => {
  const dark = sc.bg === 'dark';
  const s = sc.spec;
  const layout = s.layout ?? (s.element ? 'textTop' : 'center');
  const text = (
    <KineticText words={sc.words} dark={dark} impact={s.impact} highlight={s.highlight} dur={sc.dur} />
  );
  const box = (top: number, height: number, children: React.ReactNode, align: 'center' | 'flex-end' | 'flex-start' = 'center') => (
    <div style={{ position: 'absolute', left: CONTENT.left, width: CONTENT.width, top, height, display: 'flex', alignItems: align, justifyContent: 'center' }}>{children}</div>
  );
  const el = s.element ? <ElementRenderer el={s.element} cues={sc.cues} words={sc.words} dur={sc.dur} dark={dark} /> : null;
  return (
    <Scene bg={sc.bg} index={sc.index} dur={sc.dur} enter={sc.index > 0} overlay={<CornerLogo dark={dark} />}>
      {layout === 'center' && (
        <>
          {box(260, 1150, text)}
        </>
      )}
      {layout === 'textTop' && (
        <>
          {box(320, 420, text, 'center')}
          {el && box(750, 640, <div style={{ transform: `scale(${elementScale(s.element!)})` }}>{el}</div>)}
        </>
      )}
      {layout === 'textBottom' && (
        <>
          {el && box(280, 760, el)}
          {box(1060, 380, text, 'center')}
        </>
      )}
    </Scene>
  );
};

// Elementos altos encolhem um pouco para caber na zona segura mesmo com o zoom da câmera.
function elementScale(el: NonNullable<SceneT['spec']['element']>): number {
  switch (el.type) {
    case 'calendar': return 0.84;
    case 'bio': return 0.85;
    case 'profile': return 0.88;
    case 'approval': return 0.9;
    case 'checklist': return el.items.length >= 3 ? 0.92 : 1;
    case 'notification': return el.inPhone ? 0.88 : 1;
    case 'phoneFeed': case 'stopwatch': case 'clock': case 'closedSign': return 0.9;
    default: return 1;
  }
}

const CornerLogo: React.FC<{ dark: boolean }> = ({ dark }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: CONTENT.left, top: 232, opacity: 0.92 * ramp(f, 0, 6) }}>
      <Logo height={52} dark={dark} />
    </div>
  );
};

export const VideoComposition: React.FC<{ spec: VideoSpec; music?: boolean }> = ({ spec }) => {
  const tl = useMemo(() => buildTimeline(spec, TIMINGS[spec.id] ?? null), [spec]);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {tl.scenes.map((sc) => (
        <Sequence key={sc.index} from={sc.from} durationInFrames={sc.dur} name={`Cena ${sc.index + 1}: ${sc.spec.text.slice(0, 24)}`}>
          <SceneView sc={sc} />
        </Sequence>
      ))}
      <Sequence from={tl.end.from} durationInFrames={tl.end.dur} name="EndCard">
        <EndCard cta={spec.endCard.cta} sub={spec.endCard.sub} icon={spec.endCard.icon} dur={tl.end.dur} />
      </Sequence>
      {AUDIO_MIX.includes(spec.id) && <Audio src={staticFile(`generated/${spec.id}-mix.wav`)} />}
    </AbsoluteFill>
  );
};
