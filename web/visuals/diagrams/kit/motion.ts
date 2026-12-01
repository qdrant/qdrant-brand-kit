import { clamp, ease } from "../rand"

// The diagram kit's motion (proposal, 2026-11-30): a cycle builds up, holds and fades, then starts again. Reduced
// motion shows the finished frame: the moment the cycle holds, before it fades.

export type Cycle = {
  // Seconds into this cycle.
  e: number
  // Which cycle this is, for new data each time.
  n: number
  // 1 while it shows, falling to 0 over the cycle's last second.
  fade: number
}

// The time inside a cycle of `length` seconds. still: the finished frame (length - 1.6s, before the fade).
export function cycle(t: number, length: number, still: boolean): Cycle {
  if (still) return { e: length - 1.6, n: 0, fade: 1 }
  const e = t % length
  return {
    e,
    n: Math.floor(t / length),
    fade: 1 - clamp((e - (length - 1.1)) / 1),
  }
}

// A step of the build: 0 before `start`, easing to 1 over `duration` seconds.
export const step = (e: number, start: number, duration = 0.6) =>
  ease(clamp((e - start) / duration))
