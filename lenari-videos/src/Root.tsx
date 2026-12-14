import React from 'react';
import { Composition } from 'remotion';
import { videos } from '../videos';
import { buildTimeline, FPS, WIDTH, HEIGHT } from './lib/timeline';
import { VideoComposition } from './VideoComposition';
import { TIMINGS } from './generated/timings';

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
  </>
);
