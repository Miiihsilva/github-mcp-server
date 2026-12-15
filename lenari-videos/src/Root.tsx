import React from 'react';
import { Composition, Still } from 'remotion';
import { videos } from '../videos';
import { buildTimeline, FPS, WIDTH, HEIGHT } from './lib/timeline';
import { VideoComposition } from './VideoComposition';
import { TIMINGS } from './generated/timings';
import { StoryComposition } from './StoryComposition';

export const RemotionRoot: React.FC = () => (
  <>
    {videos.map((v) => (
      <Composition
        key={v.id}
        id={`v${v.id}`}
        component={VideoComposition}
        durationInFrames={buildTimeline(v, TIMINGS[v.id] ?? null).total}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{ spec: v }}
      />
    ))}
    <Still
      id="story"
      component={StoryComposition}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{ frame: { type: 'cover', title: 'Story *Lenari*' } as const, index: 1, total: 1 }}
    />
  </>
);
