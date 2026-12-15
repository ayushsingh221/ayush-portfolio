// Local copies of three's MathUtils helpers, so importing this file does not pull three into the first load.
const MathUtils = {
  clamp: (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v)),
  lerp: (a: number, b: number, t: number) => (1 - t) * a + t * b,
  smoothstep: (x: number, lo: number, hi: number) => { if (x <= lo) return 0; if (x >= hi) return 1; x = (x - lo) / (hi - lo); return x * x * (3 - 2 * x) },
}

/** Everything the page tells the avatar. Mutated in place (no re-renders). */
export type AvatarInput = {
  /** Pointer relative to the avatar centre, roughly -1..1 (larger values are clamped). */
  x: number
  y: number
  /** performance.now() of the last pointer move; drives the idle look-around fallback. */
  movedAt: number
  hovered: boolean
  /** performance.now() of the last wave / nod trigger, 0 = never. */
  waveAt: number
  nodAt: number
  /** 0 → 1 as the hero scrolls out of view. */
  scroll: number
  docked: boolean
  /** No cursor to follow (touch). The avatar idles and looks around instead. */
  touch: boolean
  reduced: boolean
}

export const createInput = (): AvatarInput => ({
  x: 0, y: 0, movedAt: 0, hovered: false, waveAt: 0, nodAt: 0, scroll: 0, docked: false, touch: false, reduced: false,
})

/** The pose any avatar model applies each frame. Angles in radians, the rest 0..1 unless noted. */
export type Pose = {
  yaw: number; pitch: number; roll: number
  /** Eye direction, -1..1. */
  eyeX: number; eyeY: number
  /** 0 = open, 1 = closed. */
  blink: number
  smile: number
  brow: number
  /** Arm raise for the wave. */
  raise: number
  /** Forearm swing while waving, -1..1. */
  swing: number
  /** Breathing cycle, -1..1. */
  breath: number
  /** Camera framing: 0 = hero bust, 1 = docked close-up. */
  dock: number
}

export const WAVE_MS = 2000
const NOD_MS = 900

const damp = (current: number, target: number, rate: number, dt: number) =>
  MathUtils.lerp(current, target, 1 - Math.exp(-rate * dt))
const window01 = (p: number, rise: number, fall: number) =>
  p <= 0 || p >= 1 ? 0 : MathUtils.smoothstep(p, 0, rise) * (1 - MathUtils.smoothstep(p, 1 - fall, 1))

export function createPoseSolver() {
  const pose: Pose = { yaw: 0, pitch: 0, roll: 0, eyeX: 0, eyeY: 0, blink: 0, smile: .15, brow: 0, raise: 0, swing: 0, breath: 0, dock: 0 }
  const s = { hover: 0, lookX: 0, lookY: 0, nextBlink: 1.8, blinkT: -1, double: false }

  return function solve(input: AvatarInput, t: number, dt: number, now: number): Pose {
    // Where to look: the cursor if it moved recently, otherwise a slow, calm look-around.
    const recent = !input.touch && now - input.movedAt < 4500
    const idleX = Math.sin(t * .31) * .45 + Math.sin(t * .13) * .2
    const idleY = Math.sin(t * .23) * .18 - .05
    let tx = recent ? MathUtils.clamp(input.x, -1.5, 1.5) : idleX
    let ty = recent ? MathUtils.clamp(input.y, -1.2, 1.2) : idleY
    if (input.docked && !recent) { tx = -.6 + idleX * .3; ty = -.1 } // glance towards the page content
    if (!input.docked) ty += input.scroll * .9 // follow the reader down the page

    s.lookX = damp(s.lookX, tx, recent ? 5 : 1.6, dt)
    s.lookY = damp(s.lookY, ty, recent ? 5 : 1.6, dt)
    s.hover = damp(s.hover, input.hovered ? 1 : 0, 5, dt)

    const wave = window01((now - input.waveAt) / WAVE_MS, .16, .22)
    const nodP = (now - input.nodAt) / NOD_MS
    const nod = nodP > 0 && nodP < 1 ? Math.sin(nodP * Math.PI * 2) * (1 - nodP) * .09 : 0

    pose.raise = damp(pose.raise, wave, 12, dt)
    pose.swing = Math.sin((now - input.waveAt) * .0125) * pose.raise
    pose.yaw = MathUtils.clamp(s.lookX, -1.2, 1.2) * .48
    pose.pitch = MathUtils.clamp(s.lookY, -1, 1.2) * .26 + nod + Math.sin(t * .6) * .012
    pose.roll = s.hover * .07 + pose.raise * -.1 + Math.sin(t * .45) * .015
    pose.eyeX = MathUtils.clamp(s.lookX * 1.3, -1, 1)
    pose.eyeY = MathUtils.clamp(s.lookY * 1.3, -1, 1)
    pose.smile = damp(pose.smile, .15 + Math.max(s.hover * .55, pose.raise * .85), 6, dt)
    pose.brow = damp(pose.brow, s.hover * .6 + pose.raise * .8, 6, dt)
    pose.breath = Math.sin(t * 1.25)
    pose.dock = damp(pose.dock, input.docked ? 1 : 0, 6, dt)

    // Natural blinking: every 2.5–6 s, occasionally a double blink.
    if (s.blinkT < 0 && t > s.nextBlink) { s.blinkT = 0 }
    if (s.blinkT >= 0) {
      s.blinkT += dt
      const p = s.blinkT / .16
      pose.blink = p < .45 ? p / .45 : Math.max(0, 1 - (p - .45) / .55)
      if (p >= 1) {
        s.blinkT = -1
        s.double = !s.double && Math.random() < .2
        s.nextBlink = t + (s.double ? .12 : 2.5 + Math.random() * 3.5)
      }
    } else pose.blink = 0

    if (input.reduced) { pose.raise = 0; pose.swing = 0; pose.breath = 0; pose.roll = s.hover * .05 }
    return pose
  }
}
