import React from 'react';
import type { ElementSpec } from '../../videos/types';
import type { Cue, WordT } from '../lib/timeline';
import { IconPop, Tilt } from './ui';
import { PhoneMockup, FeedScreen, InboxScreen } from './PhoneMockup';
import { NotificationCard } from './NotificationCard';
import { ChatBubble } from './ChatBubble';
import { ProgressFunnel } from './ProgressFunnel';
import { MapPin } from './MapPin';
import { ChecklistCard } from './ChecklistCard';
import { CtaButton } from './CtaButton';
import { ApprovalCard, BioMockup, CalendarCard, ClockFace, ClosedSign, CompareCards, PostCards, ProfileCard, SearchBar, Stopwatch, WeekCard } from './Extras';
import { FONT, C } from '../brand';
import { useCurrentFrame } from 'remotion';
import { pop, ramp } from '../lib/anim';

/** Liga o tipo do elemento (no arquivo de dados) ao componente. */
export const ElementRenderer: React.FC<{ el: ElementSpec; cues: Cue[]; words: WordT[]; dur: number; dark: boolean }> = ({ el, cues, dur, dark }) => {
  const f = useCurrentFrame();
  switch (el.type) {
    case 'icons':
      return (
        <div style={{ display: 'flex', gap: el.items.length > 2 ? 44 : 80, alignItems: 'flex-start' }}>
          {el.items.map((it, i) => (
            <IconPop key={i} icon={it.icon} label={it.label} at={cues[i].frame} tone={it.tone} size={el.big ? 250 : el.items.length > 2 ? 196 : 220} dark={dark} />
          ))}
        </div>
      );
    case 'phoneFeed':
      return (
        <Tilt dur={dur}>
          <div style={{ transform: `scale(${0.7 + 0.3 * pop(f, cues[0].frame, 13, 150)})`, opacity: ramp(f, cues[0].frame, cues[0].frame + 4) }}>
            <PhoneMockup width={330}>
              <FeedScreen width={330 * 0.93} />
            </PhoneMockup>
          </div>
        </Tilt>
      );
    case 'notification':
      if (el.inPhone)
        return (
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
            <Tilt dur={dur} amount={0.7}>
              <div style={{ transform: `scale(${0.7 + 0.3 * pop(f, cues[0].frame, 13, 150)})`, opacity: ramp(f, cues[0].frame, cues[0].frame + 4) }}>
                <PhoneMockup width={320}>
                  <InboxScreen width={320 * 0.93} />
                </PhoneMockup>
              </div>
            </Tilt>
            <div style={{ position: 'absolute', top: 300 }}>
              <NotificationCard at={cues[1].frame} title={el.title} body={el.body} variant={el.variant} width={720} />
            </div>
          </div>
        );
      return <NotificationCard at={cues[1].frame} title={el.title} body={el.body} variant={el.variant} />;
    case 'chat':
      return (
        <div style={{ width: 760, display: 'flex', flexDirection: 'column', gap: 26 }}>
          {el.header && (
            <div style={{ alignSelf: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 40, color: dark ? '#C9CBE0' : C.gray, opacity: ramp(f, 2, 8), marginBottom: 6 }}>{el.header}</div>
          )}
          {el.messages.map((m, i) => (
            <ChatBubble key={i} at={cues[i].frame} from={m.from} text={m.text} dark={dark} />
          ))}
        </div>
      );
    case 'funnel':
      return <ProgressFunnel steps={el.steps} broken={el.broken} at={cues[0].frame} dark={dark} />;
    case 'map':
      return <MapPin label={el.label} at={cues[0].frame} />;
    case 'checklist':
      return (
        <Tilt dur={dur} amount={0.6}>
          <ChecklistCard title={el.title} items={el.items} cues={cues} />
        </Tilt>
      );
    case 'cta':
      return <CtaButton label={el.label} icon={el.icon} caption={el.caption} at={cues[0].frame} press={cues[1].frame} dark={dark} />;
    case 'approval':
      return <ApprovalCard label={el.label} cues={cues} />;
    case 'calendar':
      return (
        <Tilt dur={dur} amount={0.6}>
          <CalendarCard {...el} cues={cues} />
        </Tilt>
      );
    case 'week':
      return <WeekCard marks={el.marks} crossAll={el.crossAll} label={el.label} cues={cues} dur={dur} dark={dark} />;
    case 'profile':
      return (
        <Tilt dur={dur} amount={0.6}>
          <ProfileCard handle={el.handle} lastPost={el.lastPost} stale={el.stale} cues={cues} />
        </Tilt>
      );
    case 'compare':
      return <CompareCards left={el.left} right={el.right} cues={cues} dur={dur} />;
    case 'bio':
      return (
        <Tilt dur={dur} amount={0.5}>
          <BioMockup state={el.state} cues={cues} />
        </Tilt>
      );
    case 'stopwatch':
      return <Stopwatch minutes={el.minutes} label={el.label} cues={cues} dur={dur} dark={dark} />;
    case 'clock':
      return <ClockFace cues={cues} fast={el.fast} dur={dur} dark={dark} />;
    case 'search':
      return <SearchBar query={el.query} cues={cues} dark={dark} />;
    case 'postCards':
      return <PostCards cards={el.cards} cues={cues} dark={dark} />;
    case 'closedSign':
      return <ClosedSign cues={cues} dark={dark} />;
    default:
      return null;
  }
};
