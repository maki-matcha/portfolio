"""Shades a hair silhouette into messy, wavy strands for Maki's halo cut.

Usage: python scripts/mascot/hair.py   -> prints TS grids to paste into src/mascot/art/head.ts
The silhouettes below are hand-drawn ('#' = hair). Colour comes from:
  - band: black roots, then a red ring, then maroon/black tips (halo dye)
  - strands: clumps follow a wavy flow line away from the part, lit from the top left
"""
import math, random

W = 24
CX = 11.5

def band(y, x, ring_top, ring_bot):
    wob = math.sin(x * 1.3) * 0.8 + math.sin(x * 0.5 + 1) * 0.6
    yy = y + wob
    if yy < ring_top: return 'root'
    if yy < ring_bot: return 'ring'
    return 'tip'

FAM = {  # highlight, base, shadow, gap
    'root': ('H', 'h', 'k', 'k'),
    'ring': ('R', 'r', 'm', 'k'),
    'tip':  ('m', 'h', 'k', 'O'),
}

def shade(mask, ring_top, ring_bot, part_rows, seed, flow=0.55, back=False, cx=None, face=(5, 18)):
    rnd = random.Random(seed)
    H = len(mask)
    hair = [[c == '#' for c in row.ljust(W, '.')] for row in mask]
    out = [['.'] * W for _ in range(H)]
    for y in range(H):
        for x in range(W):
            if not hair[y][x]: continue
            def empty(xx, yy):
                return not (0 <= xx < W and 0 <= yy < H) or not hair[yy][xx]
            side_edge = empty(x - 1, y) or empty(x + 1, y) or empty(x, y - 1)
            bottom_edge = empty(x, y + 1)
            in_face = face[0] <= x <= face[1] and y >= 10
            if side_edge or (bottom_edge and not in_face):
                out[y][x] = 'O'; continue
            fam = FAM[band(y, x, ring_top, ring_bot)]
            C0 = CX if cx is None else cx
            if y in part_rows and C0 - 0.5 <= x <= C0 + 0.5:
                out[y][x] = 'k'; continue
            # strand coordinate: clumps run down and away from the part, with a wave
            s = 1 if x >= C0 else -1
            u = (x - C0) - s * flow * y + 0.9 * math.sin(y * 0.8 + (x > C0) * 2.1)
            u += rnd.uniform(-0.18, 0.18)
            ph = u % 3.6
            light = (x < C0) * 0.25 + (y < 8) * 0.15  # top-left light
            if ph < 0.5: c = fam[3]           # gap between clumps
            elif ph < 1.4 + light: c = fam[0] # lit edge of a clump
            elif ph < 2.9: c = fam[1]
            else: c = fam[2]
            if bottom_edge and in_face: c = fam[2] if c != fam[3] else c
            out[y][x] = c
    return [''.join(r) for r in out]

FRONT = {
 'base': [
  '.....#...#.##.#...#.....',
  '....###.##########.##...',
  '..#.###############.#.#.',
  '..#####################.',
  '.######################.',
  '.#######################',
  '########################',
  '########################',
  '########################',
  '########################',
  '########################',
 ],
 'A': [
  '######.##.###.##.#######',
  '#####.#..#..#..#..######',
 ],
 'B': [
  '######.##.###.##.#######',
  '#####.##.#.##.#.#.######',
  '#####.#..#..#..#...#####',
 ],
 'C': [
  '########################',
  '#####.#.##.##.#.##.#####',
 ],
 'sides': [
  '#####..............#####',
  '######............######',
  '.######..........######.',
  '..#####..........#####..',
  '..#####..........#####..',
  '..####............####..',
  '..####............####..',
  '..####............####..',
  '..####............####..',
  '.#####............#####.',
  '######............######',
  '#####..............#####',
  '.###................###.',
 ],
}


# Right-facing profile: the fringe falls over the front of the glasses, the
# side lock flicks back at the jaw, and the foxtails point down at the nape.
SIDE = [
  '.........#..#.#..#......',
  '.......###.#########....',
  '.....#.##############...',
  '....##################..',
  '....##################..',
  '....###################.',
  '...####################.',
  '...####################.',
  '...####################.',
  '...####################.',
  '...####################.',
  '...####################.',
  '...#######.###.###.##...',
  '...######...#..##..#....',
  '....######..............',
  '.....#####..............',
  '.....#####..............',
  '.....######.............',
  '.....######.............',
  '......#####.............',
  '......#####.............',
  '......#####.............',
  '......#####.............',
  '......#####.............',
  '.....###.##.............',
  '.....#....#.............',
]

# Three-quarter view facing right: near side lock hugs the cheek, the back of
# the hair falls to the shoulders on the left, the far lock peeks out behind the face.
THREEQ = [
  '.......#..#.##.#..#.....',
  '......###.##########....',
  '....#.###############...',
  '...####################.',
  '..#####################.',
  '#######################.',
  '#######################.',
  '#######################.',
  '#######################.',
  '#######################.',
  '#######################.',
  '#########.##.###.#####..',
  '########..#.##.#.#.###..',
  '########...#..#...#.##..',
  '########............##..',
  '.#######............##..',
  '.#######............#...',
  '..######............#...',
  '..######................',
  '..#####.................',
  '..#####.................',
  '..#####.................',
  '..######................',
  '.#######................',
  '.##.###.................',
  '.#....#.................',
]

BACK = [
  '.....#...#.##.#...#.....',
  '....###.##########.##...',
  '..#.###############.#.#.',
  '..#####################.',
  '.######################.',
  '.#######################',
  '########################',
  '########################',
  '########################',
  '########################',
  '########################',
  '########################',
  '########################',
  '.######################.',
  '..####################..',
  '..####################..',
  '..####################..',
  '..####################..',
  '..####################..',
  '..####################..',
  '..####################..',
  '..#####.########.#####..',
  '.#####....####....#####.',
  '######....####....######',
  '#####......##......#####',
  '.###................###.',
]

def trim(mask, rows, left=1, right=1):
    """Shave the outermost hair pixels off each side of the given rows."""
    out = []
    for y, r in enumerate(mask):
        r = list(r)
        if y in rows:
            idx = [i for i, c in enumerate(r) if c == '#']
            if len(idx) > left + right + 2:
                for i in idx[:left] + (idx[-right:] if right else []): r[i] = '.'
        out.append(''.join(r))
    return out

def ts(name, rows):
    return f'const {name}: Grid = [\n' + '\n'.join(f"  '{r}'," for r in rows) + '\n]\n'

if __name__ == '__main__':
    import re, pathlib
    NL = chr(10)
    parts = ['// <generated hair> (scripts/mascot/hair.py; hand edits below this line get overwritten)']
    # Fringe B (strands over the glasses) was chosen.
    mask = FRONT['base'] + FRONT['B'] + FRONT['sides'][1:]
    parts.append('export ' + ts('hairFront', shade(mask, ring_top=5.5, ring_bot=11.5, part_rows=range(0, 6), seed=7)))
    parts.append('export ' + ts('hairSide', shade(SIDE, ring_top=5.5, ring_bot=11.5, part_rows=range(0, 6), seed=5, flow=0.45, cx=9, face=(10, 21))))
    parts.append('export ' + ts('hair34', shade(THREEQ, ring_top=5.5, ring_bot=11.5, part_rows=range(0, 6), seed=9, flow=0.5, cx=13, face=(9, 20))))
    back = shade(BACK, ring_top=5.5, ring_bot=11.5, part_rows=range(0, 6), seed=11, flow=0.35, back=True)
    parts.append('export ' + ts('headBack', back))
    parts.append('// </generated hair>')
    f = pathlib.Path('src/mascot/art/head.ts')
    src = f.read_text(encoding='utf-8')
    src = re.sub(r'// <generated hair>.*// </generated hair>', lambda m: NL.join(parts), src, flags=re.S)
    f.write_text(src, encoding='utf-8', newline=NL)
    print('updated head.ts')
