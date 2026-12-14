import { interpolate, spring, Easing } from 'remotion';
import { FPS } from './timeline';

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Mola com leve passada do ponto (pop). */
export const pop = (frame: number, at: number, damping = 11, stiffness = 170) =>
  spring({ frame: frame - at, fps: FPS, config: { damping, stiffness, mass: 0.7 } });

export const soft = (frame: number, at: number) =>
  spring({ frame: frame - at, fps: FPS, config: { damping: 20, stiffness: 120 } });

export const ramp = (frame: number, a: number, b: number, from = 0, to = 1, ease = Easing.out(Easing.cubic)) =>
  interpolate(frame, [a, b], [from, to], { ...clamp, easing: ease });
