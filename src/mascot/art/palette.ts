// Maki's palette. One character per colour so sprites can be drawn as text grids.
// '.' is transparent. Light comes from the top left.
export const PALETTE: Record<string, string> = {
  O: '#140E12', // outline
  // hair, black
  H: '#3A2A30', h: '#29181C', k: '#160D10',
  // hair, red streaks
  R: '#D4364A', r: '#A3283A', m: '#6E1C2A',
  // skin
  L: '#D3A898', S: '#BA8B79', s: '#966B5C',
  // sunglasses
  W: '#F2EEEE', g: '#2D1E21', G: '#5A4A4D',
  // jacket
  N: '#56626F', n: '#3F4A56', d: '#2A3137', B: '#1E2428', b: '#0C1012',
  X: '#F2F5FA', x: '#D9DEE6', z: '#CFD1D2', // off-white with a slight blue tint, never pure white
  // jeans
  J: '#454A54', j: '#1F2430', i: '#151821',
  F: '#B5B59F', f: '#9B9C89', v: '#6D6F69', t: '#E2E3DC',
  // watch
  Y: '#EDCD80', y: '#DCA946', w: '#332A1E',
  // shoes
  E: '#5B5F66', e: '#3A3D43', P: '#D9D6CC',
}

export type Grid = readonly string[]
