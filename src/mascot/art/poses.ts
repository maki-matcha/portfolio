import type { Grid } from './palette.ts'

// Extra parts for climbing, being grabbed and peeking. Coordinates are in the
// 32 x 48 frame (before the 1 px headroom) unless noted.

// Back view, his left arm raised to climb (picture left, watch on the wrist).
// 9 wide, drawn at x = 1, y = 9. The right arm is this mirrored, without the watch.
export const ARM_UP_BACK_X = 1, ARM_UP_BACK_Y = 9
export const armUpBack: Grid = [
  '.OLLO....',
  'OLLSSO...',
  'OSLLSO...',
  'OYyYdO...',
  'OyyydO...',
  '.OnXnXO..',
  '.OnXnXO..',
  '.OnXnXO..',
  '..OnXnXO.',
  '..OnXnXO.',
  '..OnXnXO.',
  '..ONXNXO.',
  '...ONXNXO',
  '...ONXNXO',
]

// Surprised mouth (head coordinates, rows 18-19) for when he's grabbed.
export const mouthO: Grid = [
  '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '',
  '...........OO...........',
  '...........OO...........',
]

// Peeking over a card edge: a hand gripping the edge, 6 x 3.
export const hand: Grid = [
  'OLSLSO',
  'OLLLLO',
  '.OOOO.',
]
export const PEEK_EDGE_Y = 25 // nothing is drawn below this row

// Sideways climb up the side of a card (three-quarter view, card to his
// right). Near arm reaching up along the edge, 12 wide at x = 16, y = 6.
export const ARM_REACH_X = 16, ARM_REACH_Y = 6
export const armReach: Grid = [
  '.......OLO..',
  '......OLLSO.',
  '......OSLLO.',
  '......OdddO.',
  '.....OnXnXO.',
  '.....OnXnXO.',
  '.....OnXnXO.',
  '....OnXnXO..',
  '....OnXnXO..',
  '....OnXnXO..',
  '...OnXnXO...',
  '...OnXnXO...',
  '..OnXnXO....',
  '..ONXNXO....',
  '.ONXNXO.....',
  'ONXNXO......',
  'ONXNXO......',
]
// Near arm pulling: elbow bent down, hand gripping lower on the edge.
export const ARM_PULL_X = 14, ARM_PULL_Y = 13
export const armPull: Grid = [
  '..........OLO.',
  '.........OLLSO',
  '.........OSLLO',
  '.........OdddO',
  '.........OnXnO',
  '.........OnXnO',
  '........OnXnXO',
  '.......OnXnXO.',
  '.....OnXnXnO..',
  '...ONXNXNO....',
  '..ONXNXO......',
]
// Far hand gripping the edge, peeking out past his head.
export const farHand: Grid = [
  'OSO',
  'OSO',
  '.O.',
]

// Hard landing: near arm reaching down to plant the hand on the ground, drawn
// at x = 9 from the shoulder (row 22 + body drop). 19 rows for a 7 px drop;
// add a sleeve row for each pixel less.
export const ARM_PLANT_X = 9
export const armPlant: Grid = [
  '.NNNNN......',
  'ONXNXNO.....',
  '.ONXNXNO....',
  '.OnXnXnO....',
  '..OnXnXnO...',
  '..OnXnXnO...',
  '...OnXnXnO..',
  '...OnXnXnO..',
  '....OnXnXnO.',
  '....OnXnXnO.',
  '....OnXnXnO.',
  '....OnXnXnO.',
  '....OnXnXnO.',
  '....OdddddO.',
  '....OdddddO.',
  '....OLLLLSO.',
  '...OLLLLLLSO',
  '...OLLLLLLSO',
  '...OOOOOOOOO',
]

// Hero landing: the far hand planted on the ground between the legs (his left
// hand when facing right, so the watch shows), 6 x 7 at x = 15, y = 41.
export const FAR_PLANT_X = 15, FAR_PLANT_Y = 41
export const farPlant: Grid = [
  '..OndO',
  '..OndO',
  '.OnndO',
  '.OdddO',
  '.OYwYO',
  'OLLLSO',
  'OOOOOO',
]

// ---------- front-view arm poses (picture-left arm = his right arm) ----------
// The picture-right arm is the mirror image, with the watch added on its cuff.
// Each pose has its own anchor (x, y) for the picture-left arm.
export const armFront = {
  up: { x: 1, y: 8, g: [ // raised straight up beside the head
    '..OLLO.',
    '.OLLLSO',
    '.OLLLSO',
    '.OdddO.',
    '.OdddO.',
    '.OnXnXO',
    '.OnXnXO',
    '.OnXnXO',
    '.OnXnXO',
    '.OnXnXO',
    '..OnXnO',
    '..ONXNO',
    '..ONXNO',
    '...ONXO',
    '...ONNO',
    '....OO.',
  ] },
  out: { x: 0, y: 22, g: [ // straight out to the side, stripes along the arm
    '..OOOOOOOO',
    'OLOdnnnnnN',
    'OLOdXXXXXN',
    'OSOdnnnnnN',
    'OLOdXXXXXN',
    '.OOOOOOOOO',
  ] },
  bent: { x: 6, y: 23, g: [ // upper arm down, forearm across the chest
    'ONXNXO......',
    'OnXnXO......',
    'OnXnXO......',
    'OnXnXO......',
    'OnXnXO......',
    '.OnnnnnnOO..',
    'OnXXXXXXdLLO',
    '.OOOOOOOdLSO',
    '........OOO.',
  ] },
}
// where the watch goes on each pose's cuff (picture-right arm only): [row, from, to]
export const watchOn = { up: [[3, 'OdddO', 'OYwYO'], [4, 'OdddO', 'OyyyO']], out: [], bent: [[6, 'd', 'Y'], [7, 'd', 'y']] }

// Props (original pixel art).
export const consoleProp: Grid = [ // tiny handheld game console, held at the chest
  'OOOOOOOOO',
  'OeOOOOOeO',
  'OeOxgxOeO',
  'OeOgxgOeO',
  'OeOOOOOeO',
  'OeeYeRreO',
  'OOOOOOOOO',
]
export const greatsword: Grid = [ // oversized, planted point-down beside him
  '...OOO...',
  '..OyYyO..',
  '..OyYyO..',
  '.OOOOOOO.',
  'OBBBBBBBO',
  '.OOOOOOO.',
  '..OxXzO..',
  '..OxXzO..',
  '..OxXzO..',
  '..OxXzO..',
  '..OxXzO..',
  '..OxXzO..',
  '..OxXzO..',
  '..OxXzO..',
  '..OxXzO..',
  '..OxXzO..',
  '..OxXzO..',
  '..OxXzO..',
  '..OxXzO..',
  '..OxXzO..',
  '..OxXzO..',
  '...OXO...',
  '...OzO...',
  '....O....',
]
