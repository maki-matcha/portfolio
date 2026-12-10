// Walk and run frames, drawn in a three-quarter view facing right (face and
// jacket front stay visible). Left-facing frames are mirrored, and the watch
// moves from the far arm to the near arm, since it's on his left wrist.

export type LegsPose =
  | 'legsStand' | 'legsStrideA' | 'legsStrideB' | 'legsMidA' | 'legsMidB'
  | 'legsLiftA' | 'legsLiftB' | 'legsKneeA' | 'legsKneeB'
  | 'legsCrouch' | 'legsDangle' | 'legsTuck'

export type SideFrame = {
  legs: LegsPose
  swing: number // near arm: + forward, - back (pixels at the hand)
  bob: number // + moves the whole body down, - lifts it (flight)
  lean: number // head and arm lean forward when running
  arm?: 'swing' | 'pocket' // near hand swinging, or tucked in the jacket pocket
  ms: number
}

// 8-frame walk using the four classic key poses per step:
// contact (heel lands), down (weight drops), passing (foot swings through),
// up (pushes off, body at its highest). The near arm swings against the near leg.
export const walk: SideFrame[] = [
  { legs: 'legsStrideA', swing: -2, bob: 0, lean: 0, ms: 100 },
  { legs: 'legsMidA', swing: -1, bob: 1, lean: 0, ms: 100 },
  { legs: 'legsLiftA', swing: 0, bob: 0, lean: 0, ms: 100 },
  { legs: 'legsStand', swing: 1, bob: -1, lean: 0, ms: 100 },
  { legs: 'legsStrideB', swing: 2, bob: 0, lean: 0, ms: 100 },
  { legs: 'legsMidB', swing: 1, bob: 1, lean: 0, ms: 100 },
  { legs: 'legsLiftB', swing: 0, bob: 0, lean: 0, ms: 100 },
  { legs: 'legsStand', swing: -1, bob: -1, lean: 0, ms: 100 },
]

// 6-frame run: contact, knee drive, flight, then the other side.
export const run: SideFrame[] = [
  { legs: 'legsStrideA', swing: -3, bob: 1, lean: 1, ms: 80 },
  { legs: 'legsKneeA', swing: 0, bob: 0, lean: 1, ms: 80 },
  { legs: 'legsStrideB', swing: 3, bob: -1, lean: 1, ms: 80 },
  { legs: 'legsStrideB', swing: 3, bob: 1, lean: 1, ms: 80 },
  { legs: 'legsKneeB', swing: 0, bob: 0, lean: 1, ms: 80 },
  { legs: 'legsStrideA', swing: -3, bob: -1, lean: 1, ms: 80 },
]

// Casual walk: same legs and bob, near hand in the jacket pocket.
export const walkCasual: SideFrame[] = walk.map((f) => ({ ...f, arm: 'pocket', swing: 0 }))

// Front idle: hold still, then one slow breath (lessons: AdamCYounis idle).
// head: head drops 1 px. upper: rows of the body above the hips moved down
// 1 px (11 = hands lag behind, 13 = hands follow). hands: hands drift 1 px
// outward. flare: hair side locks flick out 1 px, then settle.
export type IdleStep = { head: 0 | 1; upper: 0 | 11 | 13; hands?: boolean; flare?: boolean; ms: number }
export const idleBreath: IdleStep[] = [
  { head: 0, upper: 0, ms: 900 },
  { head: 1, upper: 0, ms: 80 },
  { head: 1, upper: 11, ms: 80 },
  { head: 1, upper: 13, hands: true, flare: true, ms: 110 },
  { head: 1, upper: 13, ms: 170 },
  { head: 0, upper: 13, ms: 80 },
  { head: 0, upper: 11, ms: 80 },
]

// Lens glint sweeping across the glasses: [x, y] of the glint's top pixel
// in head coordinates. Played now and then from the idle hold.
export const glint: [number, number][] = [[7, 14], [9, 14], [15, 14], [17, 14]]

// Jump, three-quarter view facing right (lessons: Lukas Irzl jump, Maxwell
// Vador squash and stretch). The runtime moves the sprite through the air;
// these are the poses. bob 2 = squash (crouch), -2 = stretch.
export const jump = {
  crouch: { legs: 'legsCrouch', swing: -3, bob: 2, lean: 1, ms: 90 } as SideFrame, // anticipation
  launch: { legs: 'legsDangle', swing: -4, bob: -2, lean: 0, ms: 70 } as SideFrame, // stretch + dust
  rise: { legs: 'legsDangle', swing: -3, bob: -1, lean: 0, ms: 100 } as SideFrame,
  peak: { legs: 'legsKneeA', swing: 1, bob: 0, lean: 0, ms: 130 } as SideFrame, // back to normal size
  fall: { legs: 'legsMidA', swing: 3, bob: -1, lean: 0, ms: 100 } as SideFrame, // reaching for the ground
  tuck: { legs: 'legsTuck', swing: 2, bob: 1, lean: 1, ms: 90 } as SideFrame, // double jump
}
// Landing: squash fast (2 frames), hold 1, spring back through normal size.
export const land: SideFrame[] = [
  { legs: 'legsCrouch', swing: 2, bob: 2, lean: 1, ms: 50 },
  { legs: 'legsCrouch', swing: 3, bob: 3, lean: 1, ms: 70 },
  { legs: 'legsCrouch', swing: 2, bob: 2, lean: 1, ms: 60 },
  { legs: 'legsStand', swing: 0, bob: 0, lean: 0, ms: 90 },
]

// Landing roll (parkour roll) for when he comes in fast sideways, e.g. after
// letting go of the grapple line. Touch down in a crouch, then the tuck pose
// turns a quarter at a time (crisp pixels, no smoothing) while he keeps
// moving, then crouch and stand. Which landing plays:
//   fast sideways  -> roll
//   big drop       -> hard landing (hero pose)
//   anything else  -> the normal landing
export const roll = {
  touch: 'land[0]', // crouch as the feet hit
  turns: 4, // quarter turns of jump.tuck, forward in the direction of travel
  turnMs: 60,
  pxPerTurn: 8, // ground covered per quarter turn
  after: ['land[2]', 'land[3]'], // crouch, then stand
}
