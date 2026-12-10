import type { Grid } from './palette.ts'

// Front-facing head, 24 x 22. Layers are drawn back to front:
// hairBack, face, eyes or glasses, mouth, hairFront.

export const HEAD_W = 24
export const HEAD_H = 22

export const face: Grid = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '......OLLLLLLLLLLO......',
  '.....OLLLLLLLLLLLLO.....',
  '.....OLLLLLLLLLLLLO.....',
  '.....OLLLLLLLLLLLSO.....',
  '....OSLLLLLLLLLLLSSO....',
  '....OSLLLLLLLLLLLSSO....',
  '....OsSLLLLLLLLLLSsO....',
  '.....OSLLLLLLLLLSSO.....',
  '.....OLLLLLLLLLLSSO.....',
  '......OLLLLLLLLSSO......',
  '.......OLLLLLLSSO.......',
  '........OOSSSSOO........',
  '..........OOOO..........',
]

export const glasses: Grid = [
  '', '', '', '', '', '', '', '', '', '', '', '', '',
  '....WWWWWWWWWWWWWWWW....',
  '....WGgggggWWgggggGW....',
  '....WgggggW..WgggggW....',
  '.....WWWWW....WWWWW.....',
]

export const eyes: Grid = [
  '', '', '', '', '', '', '', '', '', '', '', '', '', '',
  '.......OO......OO.......',
  '.......OH......OH.......',
]

export const mouth: Grid = [
  '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '',
  '...........ss...........',
]

// Right-facing profile layers (same 24 x 22 box). Left-facing is mirrored,
// then the asymmetric details are redrawn.
export const faceSide: Grid = [
  '', '', '', '', '', '', '', '', '',
  '..........OLLLLLLLO.....',
  '.........OLLLLLLLLLO....',
  '.........OLLLLLLLLLO....',
  '.........OLLLLLLLLLO....',
  '.........OSLLLLLLLLLO...',
  '.........OSLLLLLLLLLO...',
  '.........OSSLLLLLLLLLO..',
  '.........OsSLLLLLLLLO...',
  '..........OSLLLLLLLLO...',
  '..........OSLLLLLLLO....',
  '...........OSLLLLLO.....',
  '............OSSSSO......',
  '.............OOOO.......',
]

export const glassesSide: Grid = [
  '', '', '', '', '', '', '', '', '', '', '', '', '',
  '..............WWWWWW....',
  '............WWggggGW....',
  '..............WggggW....',
  '...............WWWW.....',
]

export const eyesSide: Grid = [
  '', '', '', '', '', '', '', '', '', '', '', '', '', '',
  '.................O......',
  '.................H......',
]

export const mouthSide: Grid = [
  '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '',
  '...................s....',
]

// Three-quarter view facing right (walk and run): the body is turned toward
// the viewer, so the face, glasses and jacket front stay visible. We see his
// right side; his left wrist (watch) is on the far arm.
export const face34: Grid = [
  '', '', '', '', '', '', '', '', '',
  '.........OLLLLLLLLO.....',
  '........OLLLLLLLLLLO....',
  '........OLLLLLLLLLLO....',
  '........OLLLLLLLLLLO....',
  '.......OSLLLLLLLLLLLO...',
  '.......OSLLLLLLLLLLLO...',
  '.......OsSLLLLLLLLLLLO..',
  '........OSLLLLLLLLLLO...',
  '........OSLLLLLLLLLO....',
  '.........OSLLLLLLLSO....',
  '..........OSLLLLLSO.....',
  '...........OOSSSOO......',
  '.............OOO........',
]

export const glasses34: Grid = [
  '', '', '', '', '', '', '', '', '', '', '', '', '',
  '..........WWWWWWWWWWW...',
  '........WWWGgggggWggW...',
  '..........WggggggWgW....',
  '...........WWWWW.WW.....',
]

export const eyes34: Grid = [
  '', '', '', '', '', '', '', '', '', '', '', '', '', '',
  '.............OO....O....',
  '.............OH....H....',
]

export const mouth34: Grid = [
  '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '',
  '................ss......',
]

// Halo cut: black roots at the crown, then one unbroken ring of red all the
// way round, fading to maroon and black at the tips.

// Hair behind the face (fills the gap under the side locks).
export const hairBack: Grid = [
  '', '', '', '', '', '', '', '', '', '', '', '',
  '..OhhO............OhhO..',
  '.OhhhO............OhhhO.',
]

// Halo cut with messy, wavy strands. The front and back hair is generated from
// hand-drawn silhouettes, then cleaned up.
// <generated hair> (scripts/mascot/hair.py; hand edits below this line get overwritten)
export const hairFront: Grid = [
  '.....O...O.OO.O...O.....',
  '....OhO.OhOkkOhOOO.OO...',
  '..O.OhkOhkHkkkHhhkO.O.O.',
  '..OOhhkHhkHkkhkHhhkOhOO.',
  '.OkHhhkHhkHkkhkkhhkHhhO.',
  '.OmHhhkHhkHkkhkkrhkHhkkO',
  'OrkRhmRRhkRrRrmRrrkHrmkO',
  'OmRrmkRrmRRrRrmkRrmRrrkO',
  'ORrmRRrkRrmRRRrmRrrkRrmO',
  'OrmRrrkRrmRRrkrrmRrrmRrO',
  'OmRRrmmrmkRrrmkRmmkrrmRO',
  'OkmRrO.OO.OhO.OO.OmkrrkO',
  'OkmhO.OO.O.OO.O.O.OkmhmO',
  'OkOmO.O..O..O..O...OmhkO',
  'OkmhhO............OOhhkO',
  '.OhhOmO..........OhOmhO.',
  '..OmmhO..........OhhOO..',
  '..OhhOO..........OmhhO..',
  '..OhkO............OOhO..',
  '..OhkO............OkmO..',
  '..OhkO............OkOO..',
  '..OhkO............OkmO..',
  '.OhhOO............OkmhO.',
  'OhhOmO............OkOmhO',
  'OhOmO..............OkOhO',
  '.OOO................OOO.',
]

export const hairSide: Grid = [
  '.........O..O.O..O......',
  '.......OOO.OhOHOOHOO....',
  '.....O.OHkOHhhkHhkkHO...',
  '....OHOkHkhkHhhkHhkkHO..',
  '....OHhkHkhkHHhkHhkkHO..',
  '....OHhkkkhmkhhmRhkkHhO.',
  '...OHRrmHkrmRrrkRrkHrrO.',
  '...ORrmRRkrmRrrkRrmkRrO.',
  '...OrmRrrmrrkRrmRrrkRrO.',
  '...OmRrmkkRrrkRrmRrrmRO.',
  '...OkRrmRkmRrrmRrmkrrmO.',
  '...ORRrmRrmkRrmOmrmRrmO.',
  '...OkmhkRO.OmO.OmO.OO...',
  '...OOmhkO...O..OO..O....',
  '....OmhkmO..............',
  '.....OkmhO..............',
  '.....OmhhO..............',
  '.....OhkOOO.............',
  '.....OhkmOO.............',
  '......OkmhO.............',
  '......OkmhO.............',
  '......OkOOO.............',
  '......OkmkO.............',
  '......OmOkO.............',
  '.....OOO.OO.............',
  '.....O....O.............',
]

export const hair34: Grid = [
  '.......O..O.OO.O..O.....',
  '......OhO.OOkkOhOOHO....',
  '....O.OkHOhkHkkkHhkHO...',
  '...OkOhkHhhkHkhkHhhkHOO.',
  '..OhkHhkHHhkHkhhkHhkHhO.',
  'OORhkHhhkHhmHkhmkHhkHhO.',
  'ORrmkRrmHHrkRmrmkrhkRrO.',
  'ORrkRrmRRrmRrmrmkRrmRrO.',
  'OmkRrmRRrkRrmmrrmRrrkRO.',
  'OkRrmRrrkRrmRmkRrmRrrkO.',
  'ORrmRRrmRmrkmmrkmrmkrrO.',
  'OmhmRRrkO.OO.OmO.OmmRO..',
  'OmhkkmhO..O.OO.O.O.OOO..',
  'OmhkOmhO...O..O...O.OO..',
  'OmhkmhhO............OO..',
  '.OkmmhkO............OO..',
  '.OmhkOmO............O...',
  '..OkOmhO............O...',
  '..OkmhkO................',
  '..OkmhO.................',
  '..OkmhO.................',
  '..OkmhO.................',
  '..OOmhkO................',
  '.OOOhkOO................',
  '.OO.OOO.................',
  '.O....O.................',
]

export const headBack: Grid = [
  '.....O...O.OO.O...O.....',
  '....OHO.OhOkkOhOOO.OO...',
  '..O.OhkOHhkkkkHhkHO.O.O.',
  '..OOHhkHhhkkkkkhhkHOhOO.',
  '.OhkHhkkHhkkkkHHhkHhhkO.',
  '.OrkHhhkHhkkkkHRrkHhkHHO',
  'ORrmHrrkHhmRrmRrrkHhmRhO',
  'OrmkRrmRrmkRrmRrmRRrmRrO',
  'OmRRrkRrmRRrrrRRrmRrrkRO',
  'OkRrkRrmkRrmRrmkRrkRrmkO',
  'ORrmRRrmRrmkkRrmRrrmRrmO',
  'OmhmRRrmRrmOmRrhkRrrkRrO',
  'OmhhkmhkRRhkhOmhkmrrOmrO',
  '.OmhOmhhOmhkkmhhkmhhOmO.',
  '..OhOmhkOhhkkmhhOmhkmO..',
  '..OkmhhOmhkmkmhhOmhkOO..',
  '..OmhkOmhkmhhOmhkmhhOO..',
  '..OhhOmhkmhhhkOmhkmhhO..',
  '..OhkmhhkmhkmhhOmhkmhO..',
  '..OhkmmhkmhkOmhkmhhkmO..',
  '..OhhOmkkmmhOmhkOhhkmO..',
  '..OhhkO.OOmhmhkO.OhOmO..',
  '.OmhkO....OhmO....OOhhO.',
  'OmhhOO....OkmO....OOmhkO',
  'OhhOO......OO......OmhhO',
  '.OOO................OOO.',
]

// </generated hair>
