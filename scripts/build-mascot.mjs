// Builds Maki's art. Run with: npm run build:mascot
//   --heads   only render the head study previews to docs/mascot/previews/
import { writeFileSync, mkdirSync } from 'node:fs'
import { PNG } from 'pngjs'
import { deflateSync } from 'node:zlib'
import { PALETTE } from '../src/mascot/art/palette.ts'
import * as head from '../src/mascot/art/head.ts'
import * as body from '../src/mascot/art/body.ts'
import * as anims from '../src/mascot/art/frames.ts'
import * as poses from '../src/mascot/art/poses.ts'

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

function canvas(w, h) {
  return { w, h, px: new Array(w * h).fill(null) }
}

function stamp(c, grid, ox = 0, oy = 0) {
  grid.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x]
      if (ch === '.' || ch === ' ') continue
      if (!(ch in PALETTE)) throw new Error(`Unknown colour '${ch}' at ${x},${y}`)
      const X = ox + x, Y = oy + y
      if (X >= 0 && Y >= 0 && X < c.w && Y < c.h) c.px[Y * c.w + X] = ch
    }
  })
}

function check(name, grid, w) {
  grid.forEach((row, y) => {
    if (row.length && row.length !== w) throw new Error(`${name} row ${y} is ${row.length} wide, expected ${w}`)
  })
}

function toPng(c, scale, bg) {
  const png = new PNG({ width: c.w * scale, height: c.h * scale })
  for (let y = 0; y < png.height; y++)
    for (let x = 0; x < png.width; x++) {
      const ch = c.px[Math.floor(y / scale) * c.w + Math.floor(x / scale)]
      const i = (y * png.width + x) * 4
      const col = ch ? rgb(PALETTE[ch]) : bg ? bg(x, y) : null
      if (col) { png.data[i] = col[0]; png.data[i + 1] = col[1]; png.data[i + 2] = col[2]; png.data[i + 3] = 255 }
    }
  return PNG.sync.write(png)
}

// Indexed (palette) PNG: the palette has ~35 colours, so this is far smaller
// than RGBA. Index 0 is transparent.
function toIndexedPng(c) {
  const keys = Object.keys(PALETTE), idx = Object.fromEntries(keys.map((k, i) => [k, i + 1]))
  const crcTable = Array.from({ length: 256 }, (_, n) => { let x = n; for (let k = 0; k < 8; k++) x = x & 1 ? 0xedb88320 ^ (x >>> 1) : x >>> 1; return x >>> 0 })
  const crc = (buf) => { let x = 0xffffffff; for (const b of buf) x = crcTable[(x ^ b) & 0xff] ^ (x >>> 8); return (x ^ 0xffffffff) >>> 0 }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
    const td = Buffer.concat([Buffer.from(type, 'ascii'), data])
    const cr = Buffer.alloc(4); cr.writeUInt32BE(crc(td))
    return Buffer.concat([len, td, cr])
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(c.w, 0); ihdr.writeUInt32BE(c.h, 4); ihdr[8] = 8; ihdr[9] = 3
  const plte = Buffer.from([0, 0, 0, ...keys.flatMap((k) => rgb(PALETTE[k]))])
  const trns = Buffer.from([0])
  const raw = Buffer.alloc((c.w + 1) * c.h)
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const ch = c.px[y * c.w + x]; raw[y * (c.w + 1) + 1 + x] = ch ? idx[ch] : 0 }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('PLTE', plte), chunk('tRNS', trns), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}

// 1 px of headroom above the art so the hair never clips when he bobs up.
export const FRAME_W = 32, FRAME_H = 49, TOP = 1

// Idle frames. `bob` drops the head 1 px for the breathing frame.
const idle = {
  front: (bob = 0) => [
    [head.hairBack, 4, bob], [body.bodyFront, 0, body.BODY_Y],
    [head.face, 4, bob], [head.glasses, 4, bob], [head.mouth, 4, bob], [head.hairFront, 4, bob],
  ],
  right: (bob = 0) => [
    [body.bodyRight, 0, body.BODY_Y],
    [head.faceSide, 3, bob], [head.glassesSide, 3, bob], [head.mouthSide, 3, bob], [head.hairSide, 3, bob],
  ],
  back: (bob = 0) => [[body.bodyBack, 0, body.BODY_Y], [head.headBack, 4, bob]],
}

function frame(layers) {
  const c = canvas(FRAME_W, FRAME_H)
  for (const [g, x, y] of layers) stamp(c, g, x, y + TOP)
  return c
}

// Three-quarter walk/run frame, facing right. For left-facing frames pass
// left: true, which puts the watch on the near arm (then the caller mirrors it).
function sideFrame(f, { left = false } = {}) {
  const c = canvas(FRAME_W, FRAME_H)
  stamp(c, body[f.legs], 0, body.LEGS_Y + Math.min(f.bob, 0) + TOP)
  const torso = left ? body.torso34.map((r) => r.replace('Y', 'x')) : body.torso34
  stamp(c, torso, 0, body.BODY_Y + f.bob + TOP)
  if (f.arm === 'pocket') {
    stamp(c, body.armPocket, 7 + f.lean, body.ARM_Y + f.bob + TOP)
  } else {
    body.armSide.forEach((r, k) => {
      const y = body.ARM_Y + k
      const dx = y > body.ARM_PIVOT ? Math.round((f.swing * (y - body.ARM_PIVOT)) / 8) : 0
      const line = left && k >= 8 && k <= 9 ? body.armWatch[k - 8] : r
      stamp(c, [line], 8 + dx + f.lean, y + f.bob + TOP)
    })
  }
  const hx = 2 + f.lean
  for (const g of [head.face34, head.glasses34, head.mouth34, head.hair34]) stamp(c, g, hx, f.bob + TOP)
  return c
}


// Move a rectangle of pixels by (dx, dy); later pixels overwrite what's below.
function shift(c, x0, y0, x1, y1, dx, dy) {
  const got = []
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const ch = c.px[y * c.w + x]
    if (ch) { got.push([x, y, ch]); c.px[y * c.w + x] = null }
  }
  for (const [x, y, ch] of got) {
    const X = x + dx, Y = y + dy
    if (X >= 0 && Y >= 0 && X < c.w && Y < c.h) c.px[Y * c.w + X] = ch
  }
}

// Hair side locks flick outward 1 px (rows 14 and below of the front hair).
const flared = (g) => g.map((r, y) => (y < 14 || !r ? r : '.' + r.slice(0, 11) + r.slice(13) + '.').slice(0, r.length))

// Front idle frame for one breathing step, with an optional lens glint.
function idleFrame(st, glint) {
  const c = canvas(FRAME_W, FRAME_H)
  stamp(c, head.hairBack, 4, st.head + TOP)
  stamp(c, body.bodyFront, 0, body.BODY_Y + TOP)
  const by = body.BODY_Y + TOP
  if (st.upper) shift(c, 0, by, FRAME_W - 1, by + st.upper - 1, 0, 1)
  if (st.hands) {
    shift(c, 6, by + 11, 10, by + 14, -1, 0)
    shift(c, 21, by + 11, 25, by + 14, 1, 0)
  }
  for (const g of [head.face, head.glasses, head.mouth]) stamp(c, g, 4, st.head + TOP)
  stamp(c, st.flare ? flared(head.hairFront) : head.hairFront, 4, st.head + TOP)
  if (glint) {
    const [gx, gy] = glint
    c.px[(gy + st.head + TOP) * c.w + 4 + gx] = 'X'
    c.px[(gy + 1 + st.head + TOP) * c.w + 4 + gx - 1] = 'X'
  }
  return c
}

function flipX(c) {
  const o = canvas(c.w, c.h)
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) o.px[y * c.w + (c.w - 1 - x)] = c.px[y * c.w + x]
  return o
}

// Frames of a cycle; left: true mirrors them to face left.
function cycle(list, opts = {}) {
  const frames = list.map((f) => sideFrame(f, opts))
  return opts.left ? frames.map(flipX) : frames
}

function place(dst, src, ox, oy) {
  src.px.forEach((ch, i) => { if (ch) dst.px[(oy + Math.floor(i / src.w)) * dst.w + ox + (i % src.w)] = ch })
}

if (process.argv.includes('--idle')) {
  mkdirSync('docs/mascot/previews', { recursive: true })
  const ivory = () => [250, 246, 238]
  const frames = ['front', 'right', 'back'].flatMap((d) => [frame(idle[d](0)), frame(idle[d](1))])
  // big row: idle frame 1 of each direction; small row underneath: both breathing frames at 2x
  const big = canvas(FRAME_W * 3 + 8, FRAME_H + 2)
  ;[0, 2, 4].forEach((f, n) => place(big, frames[f], 1 + n * (FRAME_W + 3), 1))
  writeFileSync('docs/mascot/previews/idle-front-right-back.png', toPng(big, 6, ivory))
  const strip = canvas(FRAME_W * 6 + 14, FRAME_H + 2)
  frames.forEach((f, n) => place(strip, f, 1 + n * (FRAME_W + 2), 1))
  writeFileSync('docs/mascot/previews/idle-2x.png', toPng(strip, 2, ivory))
  console.log('docs/mascot/previews/idle-front-right-back.png, idle-2x.png')
}

if (process.argv.includes('--walk')) {
  mkdirSync('docs/mascot/previews/frames', { recursive: true })
  const ivory = () => [250, 246, 238]
  const sets = {
    'walk-right': cycle(anims.walk),
    'walk-left': cycle(anims.walk, { left: true }),
    'casual-right': cycle(anims.walkCasual),
    'casual-left': cycle(anims.walkCasual, { left: true }),
    'run-right': cycle(anims.run),
    'run-left': cycle(anims.run, { left: true }),
  }
  const rows = Object.values(sets)
  const sheet = canvas(FRAME_W * 8 + 18, (FRAME_H + 2) * rows.length)
  rows.forEach((fr, r) => fr.forEach((f, n) => place(sheet, f, 1 + n * (FRAME_W + 2), 1 + r * (FRAME_H + 2))))
  writeFileSync('docs/mascot/previews/walk-run.png', toPng(sheet, 4, ivory))
  for (const [name, fr] of Object.entries(sets))
    fr.forEach((f, n) => writeFileSync(`docs/mascot/previews/frames/${name}-${n}.png`, toPng(f, 1)))
  console.log('docs/mascot/previews/walk-run.png')
}

if (process.argv.includes('--idle')) {
  mkdirSync('docs/mascot/previews/frames', { recursive: true })
  const breath = anims.idleBreath.map((st) => idleFrame(st))
  const gl = anims.glint.map((g) => idleFrame(anims.idleBreath[0], g))
  breath.forEach((f, n) => writeFileSync(`docs/mascot/previews/frames/breath-${n}.png`, toPng(f, 1)))
  gl.forEach((f, n) => writeFileSync(`docs/mascot/previews/frames/glint-${n}.png`, toPng(f, 1)))
}

if (process.argv.includes('--jump')) {
  mkdirSync('docs/mascot/previews/frames', { recursive: true })
  const j = anims.jump
  const seq = [j.crouch, j.launch, j.rise, j.peak, j.fall, ...anims.land]
  const sets = {
    'jump-right': seq.map((f) => sideFrame(f)),
    'jump-left': seq.map((f) => flipX(sideFrame(f, { left: true }))),
    'tuck-right': [sideFrame(j.tuck)],
  }
  for (const [name, fr] of Object.entries(sets))
    fr.forEach((f, n) => writeFileSync(`docs/mascot/previews/frames/${name}-${n}.png`, toPng(f, 1)))
  console.log('jump frames written')
}

// ---------- batch two: climb, grabbed, thrown, peek ----------
const mirrorGrid = (g) => g.map((r) => [...r].reverse().join(''))
const clear = (c, x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) c.px[y * c.w + x] = null }

// Climbing, seen from behind. side 'L' = his left arm up and right knee up.
function climbFrame(side, lift = 0) {
  const c = canvas(FRAME_W, FRAME_H)
  const by = body.BODY_Y + TOP
  stamp(c, body.bodyBack, 0, by)
  const left = side === 'L'
  // the raised arm leaves its hanging position
  if (left) clear(c, 6, by + 3, 10, by + 13); else clear(c, 21, by + 3, 25, by + 13)
  // the opposite knee comes up 3 px
  if (left) shift(c, 16, by + 17, 24, by + 27, 0, -3); else shift(c, 7, by + 17, 15, by + 27, 0, -3)
  stamp(c, head.headBack, 4, TOP)
  const arm = left ? poses.armUpBack : mirrorGrid(poses.armUpBack.map((r) => r.replace(/[Yy]/g, 'd')))
  const ax = left ? poses.ARM_UP_BACK_X : FRAME_W - poses.ARM_UP_BACK_X - arm[0].length
  stamp(c, arm, ax, poses.ARM_UP_BACK_Y + TOP)
  if (lift) shift(c, 0, 0, FRAME_W - 1, FRAME_H - 1, 0, -lift)
  return c
}

// Dangling from the collar, front view: head sinks into the collar, mouth
// open, hands flail out, legs kick in turn. kick: 0, 'L' or 'R'.
function dangleFrame(kick) {
  const c = canvas(FRAME_W, FRAME_H)
  const by = body.BODY_Y + TOP
  stamp(c, head.hairBack, 4, 1 + TOP)
  stamp(c, body.bodyFront, 0, by)
  shift(c, 6, by + 11, 10, by + 14, -1, 0)
  shift(c, 21, by + 11, 25, by + 14, 1, 0)
  if (kick === 'L') shift(c, 6, by + 14, 15, by + 27, 0, -2)
  if (kick === 'R') shift(c, 16, by + 14, 25, by + 27, 0, -2)
  for (const g of [head.face, head.glasses, poses.mouthO, head.hairFront]) stamp(c, g, 4, 1 + TOP)
  return c
}

// Quarter-turn rotation (crisp, no smoothing) into a square canvas.
function rotate90(c, turns) {
  const n = Math.max(c.w, c.h), o = canvas(n, n)
  const ox = Math.floor((n - c.w) / 2), oy = Math.floor((n - c.h) / 2)
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    let X = x + ox, Y = y + oy
    for (let t = 0; t < turns; t++) [X, Y] = [n - 1 - Y, X]
    o.px[Y * n + X] = c.px[y * c.w + x]
  }
  return o
}

// Peeking over a card edge, front view: glasses pushed up on his hair, eyes
// showing. look: -1 left, 0 centre, 1 right, 'blink'.
function peekFrame(look) {
  const c = canvas(FRAME_W, FRAME_H)
  const y = TOP + 3
  stamp(c, head.hairBack, 4, y)
  stamp(c, head.face, 4, y)
  if (look === 'blink') stamp(c, ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '.......OO......OO.......'], 4, y)
  else stamp(c, head.eyes, 4 + look, y)
  stamp(c, head.mouth, 4, y)
  stamp(c, head.hairFront, 4, y)
  stamp(c, head.glasses, 4, y - 5)
  const edge = poses.PEEK_EDGE_Y + TOP
  clear(c, 0, edge, FRAME_W - 1, FRAME_H - 1)
  stamp(c, poses.hand, 6, edge - 2)
  stamp(c, poses.hand, 20, edge - 2)
  return c
}

if (process.argv.includes('--batch2')) {
  mkdirSync('docs/mascot/previews/frames', { recursive: true })
  const tuck = sideFrame(anims.jump.tuck)
  const sets = {
    climb: [climbFrame('L'), climbFrame('L', 1), climbFrame('R'), climbFrame('R', 1)],
    dangle: [dangleFrame(0), dangleFrame('L'), dangleFrame(0), dangleFrame('R')],
    tumble: [0, 1, 2, 3].map((t) => rotate90(tuck, t)),
    // facing left the roll turns the other way (3 quarter turns = 1 back)
    'tumble-left': [0, 3, 2, 1].map((t) => rotate90(flipX(sideFrame(anims.jump.tuck, { left: true })), t)),
    peek: [peekFrame(0), peekFrame(-1), peekFrame(0), peekFrame(1), peekFrame('blink')],
  }
  for (const [name, fr] of Object.entries(sets))
    fr.forEach((f, n) => writeFileSync(`docs/mascot/previews/frames/${name}-${n}.png`, toPng(f, 1)))
  console.log('batch two frames written')
}

// Sideways climb up a card's side edge (card to his right; left: true mirrors
// it and moves the watch to the near arm). phase 'reach' or 'pull'.
function climbSideFrame(phase, { left = false, lift = 0, farY } = {}) {
  const c = canvas(FRAME_W, FRAME_H)
  const reach = phase === 'reach'
  stamp(c, body[reach ? 'legsKneeA' : 'legsKneeB'], 1, body.LEGS_Y + TOP)
  const fy = farY ?? (reach ? 18 : 9)
  stamp(c, poses.farHand, 26, fy + TOP)
  stamp(c, left ? body.torso34.map((r) => r.replace('Y', 'x')) : body.torso34, 1, body.BODY_Y + TOP)
  // head drawn 2 px back, looking up the edge
  for (const g of [head.face34, head.glasses34, head.mouth34, head.hair34]) stamp(c, g, 1, TOP)
  let arm = reach ? poses.armReach : poses.armPull
  if (left) arm = arm.map((r) => r.replace('OdddO', 'OYwYO'))
  stamp(c, arm, reach ? poses.ARM_REACH_X : poses.ARM_PULL_X, (reach ? poses.ARM_REACH_Y : poses.ARM_PULL_Y) + TOP)
  if (lift) shift(c, 0, 0, FRAME_W - 1, FRAME_H - 1, 0, -lift)
  return left ? flipX(c) : c
}

if (process.argv.includes('--climbside')) {
  mkdirSync('docs/mascot/previews/frames', { recursive: true })
  for (const left of [false, true]) {
    const o = { left }
    const fr = [
      climbSideFrame('reach', o), climbSideFrame('pull', { ...o, lift: 1 }),
      climbSideFrame('reach', o), climbSideFrame('pull', { ...o, lift: 1 }),
    ]
    // at the corner: both hands on top, pull up, then kneel onto the card
    const mantle = [climbSideFrame('pull', { ...o, lift: 3, farY: 13 }), left ? flipX(sideFrame(anims.jump.crouch, { left: true })) : sideFrame(anims.jump.crouch)]
    const side = left ? 'left' : 'right'
    fr.forEach((f, n) => writeFileSync(`docs/mascot/previews/frames/climbside-${side}-${n}.png`, toPng(f, 1)))
    mantle.forEach((f, n) => writeFileSync(`docs/mascot/previews/frames/mantle-${side}-${n}.png`, toPng(f, 1)))
  }
  console.log('side climb frames written')
}

// Pulling up over a card's top corner (lessons: ledge pull-up clip). The hands
// stay planted on the edge; each pose says where the hands are (handY, frame
// rows) so the runtime can line them up with the card's top.
// hang -> pull (chest to edge) -> press (arms push down, hips at edge)
// -> knee over -> crouch on top -> stand.
function poseFrame(o, left) {
  const c = canvas(FRAME_W, FRAME_H)
  stamp(c, body[o.legs], o.lx ?? 1, o.ly + TOP)
  if (o.farY != null) stamp(c, poses.farHand, 26, o.farY + TOP)
  stamp(c, left ? body.torso34.map((r) => r.replace('Y', 'x')) : body.torso34, 1, body.BODY_Y + TOP)
  for (const g of [head.face34, head.glasses34, head.mouth34, head.hair34]) stamp(c, g, o.hx, (o.hy ?? 0) + TOP)
  if (o.arm) {
    const arm = left ? o.arm.g.map((r) => r.replace('OdddO', 'OYwYO')) : o.arm.g
    stamp(c, arm, o.arm.x, o.arm.y + TOP)
  } else {
    body.armSide.forEach((r, k) => {
      const line = left && k >= 8 && k <= 9 ? body.armWatch[k - 8] : r
      stamp(c, [line], 9 + (o.armDx ?? 0), body.ARM_Y + k + TOP)
    })
  }
  return left ? flipX(c) : c
}

export const mantle = [
  { name: 'hang', legs: 'legsDangle', ly: body.LEGS_Y - 1, farY: 6, hx: 0, hy: 1,
    arm: { g: poses.armReach, x: poses.ARM_REACH_X, y: poses.ARM_REACH_Y }, handY: 6, ms: 400 },
  { name: 'pull', legs: 'legsKneeA', ly: body.LEGS_Y, farY: 13, hx: 1,
    arm: { g: poses.armPull, x: poses.ARM_PULL_X, y: poses.ARM_PULL_Y }, handY: 13, ms: 110 },
  { name: 'press', legs: 'legsDangle', ly: body.LEGS_Y - 1, farY: null, hx: 3, armDx: 2, handY: 32, ms: 120 },
  { name: 'knee', legs: 'legsTuck', ly: body.LEGS_Y, farY: null, hx: 3, armDx: 2, handY: 32, ms: 140 },
]

if (process.argv.includes('--mantle')) {
  mkdirSync('docs/mascot/previews/frames', { recursive: true })
  for (const left of [false, true]) {
    const side = left ? 'left' : 'right'
    const fr = [...mantle.map((o) => poseFrame(o, left)),
      left ? flipX(sideFrame(anims.jump.crouch, { left: true })) : sideFrame(anims.jump.crouch),
      left ? flipX(sideFrame({ ...anims.walk[3], bob: 0 }, { left: true })) : sideFrame({ ...anims.walk[3], bob: 0 })]
    fr.forEach((f, n) => writeFileSync(`docs/mascot/previews/frames/mantle-${side}-${n}.png`, toPng(f, 1)))
  }
  console.log('mantle frames written')
}

// Hard landing after a big drop (lessons: Animation Mentor jump and land).
// tb: how far the torso drops; hy: how far the head drops (the head lags the
// hips, then ricochets). The torso is drawn at the deepest drop first so the
// body never shows a gap when the hips start to rise.
function hardFrame(o, left) {
  const c = canvas(FRAME_W, FRAME_H)
  stamp(c, body[o.legs], 0, (o.ly ?? body.LEGS_Y) + TOP)
  const torso = left ? body.torso34.map((r) => r.replace('Y', 'x')) : body.torso34
  if (o.fill) stamp(c, torso, 0, body.BODY_Y + o.fill + TOP)
  stamp(c, torso, 0, body.BODY_Y + o.tb + TOP)
  for (const g of [head.face34, head.glasses34, head.mouth34, head.hair34]) stamp(c, g, o.hx ?? 2, o.hy + TOP)
  const watchify = (g) => (left ? g.map((r) => r.replace('OdddddO', 'OdYwYdO')) : g)
  if (o.arm === 'hero') {
    // far hand planted between the legs, near arm flung back for balance
    stamp(c, left ? poses.farPlant.map((r) => r.replace(/[Yw]/g, 'd')) : poses.farPlant, poses.FAR_PLANT_X, poses.FAR_PLANT_Y + TOP)
    stamp(c, torso, 0, body.BODY_Y + o.tb + TOP)
    for (const g of [head.face34, head.glasses34, head.mouth34, head.hair34]) stamp(c, g, o.hx ?? 2, o.hy + TOP)
    body.armSide.forEach((r, k) => {
      const y = body.ARM_Y + k
      const dx = y > body.ARM_PIVOT ? Math.round((-6 * (y - body.ARM_PIVOT)) / 8) : 0
      const line = left && k >= 8 && k <= 9 ? body.armWatch[k - 8] : r
      stamp(c, [line], 9 + dx, y + o.tb - 2 + TOP)
    })
  } else if (o.arm === 'plant') {
    const extra = 7 - o.tb
    const g = [...poses.armPlant.slice(0, 6), ...Array(extra).fill(poses.armPlant[5]), ...poses.armPlant.slice(6)]
    stamp(c, watchify(g), poses.ARM_PLANT_X, body.ARM_Y + o.tb + TOP)
  } else if (o.arm === 'up') {
    stamp(c, left ? poses.armReach.map((r) => r.replace('OdddO', 'OYwYO')) : poses.armReach, poses.ARM_REACH_X, poses.ARM_REACH_Y + o.tb + TOP)
  } else {
    body.armSide.forEach((r, k) => {
      const y = body.ARM_Y + k
      const dx = y > body.ARM_PIVOT ? Math.round(((o.swing ?? 0) * (y - body.ARM_PIVOT)) / 8) : 0
      const line = left && k >= 8 && k <= 9 ? body.armWatch[k - 8] : r
      stamp(c, [line], 8 + dx + 1, y + o.tb + TOP)
    })
  }
  return left ? flipX(c) : c
}

export const hardLand = [
  { name: 'fall', legs: 'legsLiftA', ly: body.LEGS_Y - 1, tb: -1, hy: -1, arm: 'up', ms: 100 }, // lead leg reaches down
  { name: 'touch', legs: 'legsCrouch', tb: 2, hy: 2, swing: 3, ms: 40 }, // lead foot hits first
  { name: 'impact', legs: 'legsKneel', tb: 7, hy: 7, hx: 3, arm: 'hero', ms: 70, dust: 'big' },
  { name: 'ricochet', legs: 'legsKneel', tb: 6, fill: 7, hy: 8, hx: 3, arm: 'hero', ms: 70 }, // hips up, head still down
  { name: 'bounce', legs: 'legsKneel', tb: 6, fill: 7, hy: 5, hx: 3, arm: 'hero', ms: 80 }, // head overshoots up
  { name: 'hold', legs: 'legsKneel', tb: 6, fill: 7, hy: 6, hx: 3, arm: 'hero', ms: 350 },
  { name: 'rise', legs: 'legsCrouch', tb: 2, hy: 2, swing: 1, ms: 120 },
  { name: 'stand', legs: 'legsStand', tb: 0, hy: 0, ms: 200 },
]

if (process.argv.includes('--hardland')) {
  mkdirSync('docs/mascot/previews/frames', { recursive: true })
  for (const left of [false, true]) {
    const side = left ? 'left' : 'right'
    hardLand.forEach((o, n) => writeFileSync(`docs/mascot/previews/frames/hardland-${side}-${n}.png`, toPng(hardFrame(o, left), 1)))
  }
  console.log('hard landing frames written')
}

// Grapple swing in six beats (lessons: Capeworks swing physics). Original:
// a plain grapple line from his hand, nothing borrowed from any hero.
// shot -> tug (body jolts, head lags a frame) -> bottom (stretched under the
// line) -> upswing (legs swing forward) -> release -> float at the top, where
// the next shot goes out. The runtime tilts him along the line's angle.
// handX/handY: where the line attaches, in frame pixels (facing right).
export const swing = [
  { name: 'shot', legs: 'legsKneeA', tb: 0, hy: 0, arm: 'up', ms: 80 },
  { name: 'tug', legs: 'legsLiftA', tb: 1, hy: 0, arm: 'up', ms: 50 },
  { name: 'tug2', legs: 'legsLiftA', tb: 1, hy: 1, arm: 'up', ms: 60 },
  { name: 'bottom', legs: 'legsDangle', ly: body.LEGS_Y - 1, tb: -1, hy: -1, arm: 'up', ms: 140 },
  { name: 'upswing', legs: 'legsTuck', tb: 0, hy: 0, arm: 'up', ms: 120 },
  { name: 'release', legs: 'legsTuck', tb: 0, hy: -1, swing: -3, ms: 90 },
  { name: 'float', legs: 'legsKneeA', tb: 0, hy: 0, swing: 1, ms: 180 },
]
export const SWING_HAND = { x: 24, y: poses.ARM_REACH_Y + 1 }

if (process.argv.includes('--swing')) {
  mkdirSync('docs/mascot/previews/frames', { recursive: true })
  for (const left of [false, true]) {
    const side = left ? 'left' : 'right'
    swing.forEach((o, n) => writeFileSync(`docs/mascot/previews/frames/swing-${side}-${n}.png`, toPng(hardFrame(o, left), 1)))
  }
  console.log('swing frames written')
}

// ---------- batch three: front-view composer for fidgets, dances and sleep ----------
const padGrid = (g) => { const w = Math.max(...g.map((r) => r.length)); return g.map((r) => r.padEnd(w, '.')) }
function frontArm(pose, right) {
  const a = poses.armFront[pose]
  let g = padGrid(a.g)
  if (right) {
    g = g.map((r, i) => {
      let row = r
      for (const [k, from, to] of poses.watchOn[pose]) if (k === i) row = row.replace(from, to)
      return row
    })
    g = mirrorGrid(g)
    return { g, x: FRAME_W - a.x - g[0].length, y: a.y }
  }
  return { g, x: a.x, y: a.y }
}

// o: head (px down), headX, drop (upper body down), armL/armR ('down' |
// 'up' | 'out' | 'bent'), legLift ('L' | 'R'), lift (whole body up), glassesUp,
// mouth ('O'), props: [[grid, x, y, behind?]], recolor: {from: to}
function front(o = {}) {
  const c = canvas(FRAME_W, FRAME_H)
  const by = body.BODY_Y + TOP
  const drop = o.drop ?? 0
  const hx = 4 + (o.headX ?? 0), hy = (o.head ?? 0) + drop + TOP
  for (const [g, x, y, behind] of o.props ?? []) if (behind) stamp(c, g, x, y + TOP)
  stamp(c, head.hairBack, hx, hy)
  stamp(c, body.bodyFront, 0, by)
  if (o.legLift === 'L') shift(c, 6, by + 14, 15, by + 27, 0, -2)
  if (o.legLift === 'R') shift(c, 16, by + 14, 25, by + 27, 0, -2)
  const L = o.armL ?? 'down', R = o.armR ?? 'down'
  if (L !== 'down') clear(c, 5, by + 3, 10, by + 13)
  if (R !== 'down') clear(c, 21, by + 3, 26, by + 13)
  if (drop) shift(c, 0, by, FRAME_W - 1, by + 12, 0, drop)
  stamp(c, head.face, hx, hy)
  if (o.glassesUp) stamp(c, head.eyes, hx, hy)
  stamp(c, o.mouth === 'O' ? poses.mouthO : head.mouth, hx, hy)
  stamp(c, head.hairFront, hx, hy)
  stamp(c, head.glasses, hx, hy - (o.glassesUp ? 5 : 0))
  for (const [side, pose] of [[false, L], [true, R]]) {
    if (pose === 'down') continue
    const a = frontArm(pose, side)
    stamp(c, a.g, a.x, a.y + drop + TOP)
  }
  for (const [g, x, y, behind] of o.props ?? []) if (!behind) stamp(c, g, x, y + drop + TOP)
  if (o.recolor) c.px = c.px.map((ch) => (ch && o.recolor[ch]) || ch)
  if (o.lift) shift(c, 0, 0, FRAME_W - 1, FRAME_H - 1, 0, -o.lift)
  return c
}

const P = poses
// Each step: [options, ms]. Particles named in `fx` are drawn by the runtime.
export const fidgets = {
  console: [ // tiny handheld game, sparkles on a win
    [{ armL: 'bent', armR: 'bent', head: 1, props: [[P.consoleProp, 12, 28]] }, 500],
    [{ armL: 'bent', armR: 'bent', head: 1, props: [[P.consoleProp, 12, 27]] }, 150],
    [{ armL: 'bent', armR: 'bent', head: 1, props: [[P.consoleProp, 12, 28]] }, 500],
    [{ armL: 'bent', armR: 'bent', head: 0, lift: 1, props: [[P.consoleProp, 12, 27]], fx: 'sparkles' }, 400],
  ],
  watch: [ // checks his yellow watch
    [{ armR: 'bent', head: 1 }, 700],
    [{ armR: 'bent', head: 1, headX: 1 }, 600],
    [{}, 200],
  ],
  greatsword: [ // sharpens an oversized sword, then puts it away
    [{ armL: 'out', props: [[P.greatsword, 0, 24, true]] }, 300],
    [{ armL: 'out', armR: 'bent', props: [[P.greatsword, 0, 24, true]] }, 160],
    [{ armL: 'out', armR: 'down', props: [[P.greatsword, 0, 24, true]] }, 160],
    [{ armL: 'out', armR: 'bent', props: [[P.greatsword, 0, 24, true]] }, 160],
    [{ armL: 'out', armR: 'down', props: [[P.greatsword, 0, 24, true]], fx: 'glint' }, 300],
    [{ armL: 'up', fx: 'poof' }, 250],
  ],
  fingerGun: [ // practice aim, small "click"
    [{ armR: 'out', headX: 1 }, 400],
    [{ armR: 'out', headX: 1, lift: 1, fx: 'click' }, 100],
    [{ armR: 'out', headX: 1 }, 400],
  ],
  lineDangle: 'swing: shot, then bottom for about a second (grapple line to the ceiling)',
  glasses: [ // pushes his glasses up, looks at you, puts them back
    [{ armL: 'up' }, 150],
    [{ glassesUp: true }, 900],
    [{ armL: 'up', glassesUp: true }, 150],
    [{}, 200],
  ],
  stretch: [ // stretches and yawns
    [{ armL: 'up', armR: 'up', lift: 1 }, 400],
    [{ armL: 'up', armR: 'up', lift: 1, mouth: 'O' }, 700],
    [{ armL: 'out', armR: 'out' }, 200],
    [{}, 200],
  ],
}

// Waking up from sleep: springs up, arms flung up, mouth open, then stands.
export const wake = [[{ armL: 'up', armR: 'up', mouth: 'O', lift: 4 }, 160], [{}, 200]]

export const dances = {
  shuffle: [[{ legLift: 'L', armL: 'bent' }, 150], [{ drop: 1 }, 150], [{ legLift: 'R', armR: 'bent' }, 150], [{ drop: 1 }, 150]],
  robot: [[{ armL: 'out', armR: 'down', headX: -1 }, 220], [{ armL: 'out', armR: 'out' }, 220], [{ armL: 'down', armR: 'out', headX: 1 }, 220], [{ armL: 'bent', armR: 'bent' }, 220]],
  airGuitar: [[{ armL: 'out', armR: 'bent', drop: 1, head: 1 }, 140], [{ armL: 'out', armR: 'down', drop: 1 }, 140], [{ armL: 'out', armR: 'bent', drop: 1, head: 1 }, 140], [{ armL: 'out', armR: 'down', drop: 1, fx: 'notes' }, 140]],
  victory: [[{ drop: 2, armL: 'bent', armR: 'bent' }, 150], [{ armL: 'up', armR: 'up', lift: 4, fx: 'confetti' }, 300], [{ armL: 'up', armR: 'up', lift: 2 }, 200], [{ drop: 2 }, 120], [{}, 200]],
  headBob: [[{ glassesUp: true, head: 1 }, 180], [{ glassesUp: true, drop: 1, head: 1 }, 180], [{ glassesUp: true }, 180], [{ glassesUp: true, drop: 1, armL: 'bent', armR: 'bent' }, 180]],
  spin: 'turn: idle front, three-quarter right, back, three-quarter left (jacket flare = 1 px wider hem)',
  levelUp: [ // secret dance (five fast clicks): stripes and hair flash gold
    [{ drop: 2 }, 150],
    [{ armL: 'up', armR: 'up', lift: 3, recolor: { X: 'Y', x: 'y', R: 'Y', r: 'y' }, fx: 'burst' }, 200],
    [{ armL: 'up', armR: 'up', lift: 3 }, 120],
    [{ armL: 'up', armR: 'up', lift: 3, recolor: { X: 'Y', x: 'y', R: 'Y', r: 'y' } }, 200],
    [{ armL: 'out', armR: 'out' }, 300],
  ],
}

// Spin: front, three-quarter right, back, three-quarter left, with the hem flaring.
function spinFrames() {
  const flare = (c) => { // widen the jacket hem by 1 px each side
    for (let y = 30; y <= 33; y++) {
      const row = c.px.slice(y * c.w, (y + 1) * c.w)
      const first = row.findIndex(Boolean), last = c.w - 1 - [...row].reverse().findIndex(Boolean)
      if (first > 0) c.px[y * c.w + first - 1] = 'O'
      if (last < c.w - 1 && last >= 0) c.px[y * c.w + last + 1] = 'O'
    }
    return c
  }
  return [front({}), flare(sideFrame({ ...anims.walk[3], bob: 0 })), flare(frame(idle.back(0))), flare(flipX(sideFrame({ ...anims.walk[3], bob: 0 }, { left: true })))]
}

if (process.argv.includes('--batch3')) {
  mkdirSync('docs/mascot/previews/frames', { recursive: true })
  const out = {}
  for (const [k, v] of Object.entries({ ...fidgets, ...dances, wake }))
    if (Array.isArray(v)) out[k] = v.map(([o]) => front(o))
  out.spin = spinFrames()
  for (const [k, fr] of Object.entries(out)) fr.forEach((f, n) => writeFileSync(`docs/mascot/previews/frames/b3-${k}-${n}.png`, toPng(f, 1)))
  writeFileSync('docs/mascot/previews/frames/b3-index.json', JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, fr]) => [k, fr.length]))))
  console.log(Object.keys(out).join(' '))
}

// Sleep, lying face-down on the floor, seen from the side. Built from the
// right-facing profile turned a quarter clockwise: head to the right, face
// to the floor, feet to the left. Breathing lifts the back 1 px.
function cropTo(c) {
  let x0 = c.w, y0 = c.h, x1 = -1, y1 = -1
  c.px.forEach((ch, i) => { if (ch) { const x = i % c.w, y = Math.floor(i / c.w); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) } })
  const o = canvas(x1 - x0 + 1, y1 - y0 + 1)
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) o.px[(y - y0) * o.w + x - x0] = c.px[y * c.w + x]
  return o
}
// Same length as his standing arm (12 px shoulder to fingertips): the upper
// arm drops from the shoulder to the floor, the forearm lies forward under his face.
const SLEEP_ARM = [
  '.OOOO...........',
  'OnXnO...........',
  'OnXnXOOOOOOOO...',
  'OnXnXXXXXXXXdO..',
  'OnnnnnnnnnnndLLO',
  'OnXXXXXXXXXXdLSO',
  '.OnnnnnnnnnndSO.',
  '..OOOOOOOOOOOO..',
]
function proneFrame({ breath = 0, left = false } = {}) {
  // body and hair are turned separately so the hair can settle on the floor
  // the near arm is taken off the side so it can be drawn around his head
  const noArm = body.bodyRight.map((r, y) => {
    if (y < 3 || y > 12) return r
    const fill = y >= 11 ? 'd' : 'n'
    return r.slice(0, 13) + fill.repeat(6) + r.slice(19)
  })
  const layers = idle.right(0).map((l) => (l[0] === body.bodyRight ? [noArm, l[1], l[2]] : l))
  const hairLayer = layers.find(([g]) => g === head.hairSide)
  const base = frame(layers.filter((l) => l !== hairLayer))
  const hair = frame([hairLayer])
  for (const c of [base, hair]) if (breath) shift(c, 0, 0, FRAME_W - 1, body.BODY_Y + 9 + TOP, -1, 0)
  const rb = rotate90(base, 1), rh = rotate90(hair, 1)
  // Gravity on the hair: lying down, loose strands drop until they rest on
  // his back, the floor or other hair, instead of standing out in the air.
  // Hair over the skull stays put. The floor is the lowest body pixel.
  let floor = 0
  rb.px.forEach((ch, i) => { if (ch) floor = Math.max(floor, Math.floor(i / rb.w)) })
  const both = canvas(rb.w, rb.h)
  rb.px.forEach((ch, i) => { both.px[i] = ch })
  for (let x = 0; x < rh.w; x++) {
    for (let y = rh.h - 1; y >= 0; y--) {
      const ch = rh.px[y * rh.w + x]
      if (!ch) continue
      if (rb.px[y * rb.w + x] && y <= floor) { both.px[y * rb.w + x] = ch; continue } // on the skull
      let ny = Math.min(y, floor)
      while (ny < floor && !both.px[(ny + 1) * rb.w + x]) ny++
      while (ny > 0 && both.px[ny * rb.w + x]) ny--
      both.px[ny * rb.w + x] = ch
    }
  }
  const lying = cropTo(both)
  // near arm folded forward on the floor, his cheek resting on the forearm
  // (covers the lower face); facing left it's his left arm, so it has the watch
  const arm = SLEEP_ARM.map((r) => (left ? r.replace('dLL', 'YLL').replace('dLS', 'wLS').replace('dSO', 'YSO') : r))
  stamp(lying, arm, 21, lying.h - arm.length) // shoulder at x 21
  return left ? flipX(lying) : lying
}

if (process.argv.includes('--prone')) {
  if (process.argv.includes('--dump')) { const f = proneFrame(); for (let y = 0; y < f.h; y++) console.log(String(y).padStart(2) + ' ' + f.px.slice(y * f.w, (y + 1) * f.w).map((c) => c || '.').join('')) }
  mkdirSync('docs/mascot/previews/frames', { recursive: true })
  for (const left of [false, true]) {
    const side = left ? 'left' : 'right'
    ;[0, 1].forEach((b) => writeFileSync(`docs/mascot/previews/frames/prone-${side}-${b}.png`, toPng(proneFrame({ breath: b, left }), 1)))
  }
  console.log('prone frames written')
}

// ---------- sprite sheet + atlas for the site (npm run build:mascot) ----------
// Every animation becomes a tag. Each frame stores its rect in the sheet and an
// anchor (ax, ay): the point that sits on the ground (feet), or for special
// poses the point the runtime pins (hand on a line or a ledge, card edge).
function bbox(c) {
  let x0 = c.w, y0 = c.h, x1 = -1, y1 = -1
  c.px.forEach((ch, i) => { if (ch) { const x = i % c.w, y = Math.floor(i / c.w); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) } })
  return { x0, y0, x1, y1 }
}
function buildSheet() {
  const tags = {}
  const add = (name, frames, extra = {}) => { tags[name] = { frames, ...extra } }
  // f(canvas, ms, anchor?) -> frame record; default anchor: feet, bottom centre
  const F = (c, ms, a = {}) => ({ c, ms, ax: a.ax ?? 16, ay: a.ay ?? FRAME_H, ...a })
  const bottomCentre = (c, ms, a = {}) => { const b = bbox(c); return F(c, ms, { ax: Math.round((b.x0 + b.x1 + 1) / 2), ay: b.y1 + 1, ...a }) }
  const sides = [['r', false], ['l', true]]
  const sf = (f, left) => (left ? flipX(sideFrame(f, { left: true })) : sideFrame(f))
  const standSide = (left) => sf({ ...anims.walk[3], bob: 0 }, left)

  add('idle', anims.idleBreath.map((st) => F(idleFrame(st), st.ms)), { loop: true })
  add('glint', anims.glint.map((g) => F(idleFrame(anims.idleBreath[0], g), 70)))
  for (const [s, left] of sides) {
    add(`stand-${s}`, [F(standSide(left), 1000)], { loop: true })
    add(`walk-${s}`, anims.walk.map((f) => F(sf(f, left), f.ms)), { loop: true })
    add(`casual-${s}`, anims.walkCasual.map((f) => F(sf(f, left), f.ms)), { loop: true })
    add(`run-${s}`, anims.run.map((f) => F(sf(f, left), f.ms)), { loop: true })
    const j = anims.jump
    add(`jump-${s}`, [j.crouch, j.launch, j.rise].map((f) => F(sf(f, left), f.ms)))
    add(`peak-${s}`, [F(sf(j.peak, left), j.peak.ms)], { loop: true })
    add(`fall-${s}`, [F(sf(j.fall, left), j.fall.ms)], { loop: true })
    add(`land-${s}`, anims.land.map((f) => F(sf(f, left), f.ms)))
    add(`tuck-${s}`, [F(sf(j.tuck, left), j.tuck.ms)], { loop: true })
    const tuck = sf(j.tuck, left)
    const turns = left ? [1, 2, 3, 0].map((t) => (4 - t) % 4) : [1, 2, 3, 0]
    add(`roll-${s}`, turns.map((t) => { const c = cropTo(rotate90(tuck, t)); return bottomCentre(c, 60) }), { px: 8 })
    add(`tumble-${s}`, [0, 1, 2, 3].map((t) => (left ? (4 - t) % 4 : t)).map((t) => { const c = rotate90(tuck, t); return F(c, 70, { ax: c.w / 2, ay: c.h / 2 + 16 }) }), { loop: true })
    add(`climbSide-${s}`, [
      climbSideFrame('reach', { left }), climbSideFrame('pull', { left, lift: 1 }),
    ].map((c) => { const b = bbox(c); return F(c, 160, { ax: left ? b.x0 : b.x1 + 1 }) }), { loop: true })
    add(`mantle-${s}`, [
      ...mantle.map((o) => { const c = poseFrame(o, left); const b = bbox(c); return F(c, o.ms, { ax: left ? b.x0 : b.x1 + 1, hy: o.handY + TOP }) }),
    ])
    add(`hardLand-${s}`, hardLand.map((o) => F(hardFrame(o, left), o.ms, o.dust ? { fx: 'bigDust' } : {})))
    add(`swing-${s}`, swing.map((o) => F(hardFrame(o, left), o.ms, { hx: left ? FRAME_W - 1 - SWING_HAND.x : SWING_HAND.x, hy: SWING_HAND.y + TOP + o.tb })))
    add(`kneel-${s}`, [F(hardFrame(hardLand[5], left), 220)])
    add(`sleep-${s}`, [0, 1].map((b) => bottomCentre(proneFrame({ breath: b, left }), 1100, b ? {} : { fx: 'z' })), { loop: true })
  }
  add('climb', [climbFrame('L'), climbFrame('L', 1), climbFrame('R'), climbFrame('R', 1)].map((c) => F(c, 120)), { loop: true })
  add('dangle', [dangleFrame(0), dangleFrame('L'), dangleFrame(0), dangleFrame('R')].map((c) => F(c, 140, { ay: 8 })), { loop: true })
  add('peek', [peekFrame(0), peekFrame(-1), peekFrame(1), peekFrame('blink')].map((c) => F(c, 100, { ay: poses.PEEK_EDGE_Y + TOP })))
  const steps = (list) => list.map(([o, ms]) => F(front(o), ms, o.fx ? { fx: o.fx } : {}))
  for (const [k, v] of Object.entries(fidgets)) if (Array.isArray(v)) add(`fidget-${k}`, steps(v))
  for (const [k, v] of Object.entries(dances)) if (Array.isArray(v)) add(`dance-${k}`, steps(v), { loop: true })
  add('dance-spin', spinFrames().map((c) => F(c, 120)), { loop: true })
  add('wake', steps(wake))
  add('wave', steps([[{ armR: 'up' }, 200], [{ armR: 'out' }, 160], [{ armR: 'up' }, 200], [{}, 200]]))

  // shelf-pack every frame (trimmed to its pixels) into one sheet
  const all = []
  for (const t of Object.values(tags)) for (const f of t.frames) all.push(f)
  const SHEET_W = 512
  let x = 0, y = 0, rowH = 0
  const sorted = [...all].sort((a, b) => b.c.h - a.c.h)
  for (const f of sorted) {
    const b = bbox(f.c)
    f.trim = b
    const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1
    if (x + w > SHEET_W) { x = 0; y += rowH + 1; rowH = 0 }
    f.rect = [x, y, w, h]
    x += w + 1; rowH = Math.max(rowH, h)
  }
  const sheet = canvas(SHEET_W, y + rowH)
  for (const f of all) {
    const [rx, ry, w, h] = f.rect, b = f.trim
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) sheet.px[(ry + yy) * SHEET_W + rx + xx] = f.c.px[(b.y0 + yy) * f.c.w + b.x0 + xx]
  }
  // anchors become relative to the trimmed rect
  const atlas = { image: 'maki-sheet.png', tags: {} }
  for (const [name, t] of Object.entries(tags)) {
    atlas.tags[name] = {
      ...Object.fromEntries(Object.entries(t).filter(([k]) => k !== 'frames')),
      frames: t.frames.map((f) => {
        const o = { r: f.rect, ms: f.ms, ax: f.ax - f.trim.x0, ay: f.ay - f.trim.y0 }
        if (f.hx != null) o.hx = f.hx - f.trim.x0
        if (f.hy != null) o.hy = f.hy - f.trim.y0
        if (f.fx) o.fx = f.fx
        return o
      }),
    }
  }
  mkdirSync('src/mascot/assets', { recursive: true })
  writeFileSync('src/mascot/assets/maki-sheet.png', toIndexedPng(sheet))
  writeFileSync('src/mascot/assets/maki-atlas.json', JSON.stringify(atlas))
  console.log(`sheet ${SHEET_W}x${sheet.h}, ${all.length} frames, ${Object.keys(tags).length} tags`)
}
if (process.argv.length <= 2 || process.argv.includes('--sheet')) buildSheet()
