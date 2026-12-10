"""Builds Maki's idle body grids (32 wide, rows 20-47 of the 32 x 48 frame).

Front and back are drawn as the left half of the picture and mirrored, then the
asymmetric parts are redrawn: shading falls on the right (light is top left),
the zipper is one pixel, and the watch sits on his LEFT wrist.
Run: python scripts/mascot/body.py  -> rewrites the generated block in src/mascot/art/body.ts
"""
import pathlib, re
NL = chr(10)

def mirror(half_rows, shade=None):
    rows = []
    for h in half_rows:
        assert len(h) == 16, (h, len(h))
        right = h[::-1]
        if shade:
            right = ''.join(shade.get(c, c) for c in right)
        rows.append(h + right)
    return rows

def setpx(rows, y, x, s):
    r = list(rows[y]); r[x:x + len(s)] = s; rows[y] = ''.join(r)

SHADE_RIGHT = {'N': 'n', 'f': 'v', 'v': 'J', 'L': 'S', 'E': 'e', 'x': 'x'}
# the faded wash: soft grey-yellow, brightest (f) only in the middle of the thigh and knee
SOFT = {'F': 'f', 'f': 'v'}

# rows 20..47
FRONT_HALF = [
 '...........OXxxx',  # 20 stand collar, white trim
 '..........OXNnnn',  # 21
 '........OOONnnnn',  # 22 shoulders
 '.......ONXNnBBbb',  # 23 sleeve stripes start at the shoulder; black chest panel
 '......ONXNXOBbbb',  # 24
 '......OnXnXOBbbb',  # 25
 '......OnXnXOnBbb',  # 26 panel's lower edge dips to a V
 '......OnXnXOnnBb',  # 27
 '......OnXnXOnnnB',  # 28
 '......OnXnXOnnnn',  # 29
 '......OnXnXONnnn',  # 30
 '......OdddOOdddd',  # 31 elastic cuffs and hem
 '......OLLSOOdddd',  # 32 hands
 '.......OsOOJjjjj',  # 33 jeans waist
 '.........OJFfjjj',  # 34 faded thighs
 '........OJFFfjjj',  # 35
 '........OJFFfjjj',  # 36
 '........OjFfjjjO',  # 37 legs part
 '........OjfFfjjO',  # 38 faded knees
 '.......OjjFFfjjO',  # 39
 '.......OjjfFjjjO',  # 40 wide legs
 '.......OjjjjjjjO',  # 41
 '.......OtjtjtjtO',  # 42 light hem stitching
 '.......OjjjjjjjO',  # 43 hems bunch over the shoes
 '.......OEEEEeeO.',  # 44 chunky sneakers
 '......OEEEEEeeO.',  # 45
 '......OPPPPPPPO.',  # 46 light sole
 '.......OOOOOOO..',  # 47
]

BACK_HALF = [
 '...........OXxxx',
 '..........OXNnnn',
 '........OOONnnnn',
 '.......ONXNOBBBB',  # black panel straight across the upper back
 '......ONXNXOBbbb',
 '......OnXnXObbbb',
 '......OnXnXOnnnn',
 '......OnXnXOnnnn',
 '......OnXnXOnnnn',
 '......OnXnXOnnnn',
 '......OnXnXONnnn',
 '......OdddOOdddd',
 '......OLLSOOdddd',
 '.......OsOOJjjjj',
 '.........OJttttj',  # back pocket
 '........OJjtjjtj',
 '........OJjttttj',
 '........OjFfjjjO',
 '........OjfFfjjO',
 '.......OjjFFfjjO',
 '.......OjjfFjjjO',
 '.......OjjjjjjjO',
 '.......OtjtjtjtO',
 '.......OjjjjjjjO',
 '.......OEEEEeeO.',
 '......OEEEEEeeO.',
 '......OPPPPPPPO.',
 '.......OOOOOOO..',
]

# Right-facing: we see his RIGHT side, so the watch (left wrist) is out of view.
RIGHT = [
 '.............OXxxxxO............',  # 20
 '............OnXnnnnnO...........',  # 21
 '...........OnnNNNNNnnO..........',  # 22
 '...........ObONXNXNOBO..........',  # 23 arm in front of the body, two stripes
 '...........ObONXNXNOBO..........',  # 24
 '...........ObOnXnXnObO..........',  # 25
 '...........OnOnXnXnOnO..........',  # 26
 '...........OnOnXnXnOnO..........',  # 27
 '...........OnOnXnXnOnO..........',  # 28
 '...........OnOnXnXnOnO..........',  # 29
 '...........OnOnXnXnOnO..........',  # 30 (facing right we see his right arm: no watch)
 '...........OdOdddddOdO..........',  # 31 cuff
 '...........OdddOLLSOddO.........',  # 32 hand
 '............OjjjOSOjjO..........',  # 33
 '...........OjjjjjjFFfO..........',  # 34 faded thigh
 '...........OjjjjjFFFfO..........',  # 35
 '...........OjjjjjFFfjO..........',  # 36
 '...........OjjjjjjFfjO..........',  # 37
 '...........OjjjjjfFFjO..........',  # 38 knee
 '...........OjjjjjFFfjO..........',  # 39
 '..........OjjjjjjjfjjO..........',  # 40
 '..........OjjjjjjjjjjO..........',  # 41
 '..........OtjtjtjtjtjO..........',  # 42
 '..........OjjjjjjjjjjO..........',  # 43
 '...........OEEEEEEEeO...........',  # 44
 '...........OEEEEEEEEeeO.........',  # 45
 '...........OPPPPPPPPPPO.........',  # 46
 '............OOOOOOOOOO..........',  # 47
]


# ---- Side-view parts for walking and running (right-facing; left is mirrored) ----
# Torso without the near arm, rows 20-33.
TORSO_SIDE = [
 '.............OXxxxxO............',  # 20
 '............OnXnnnnnO...........',  # 21
 '...........OnnnnnnnnnO..........',  # 22
 '...........ObbbbbbbbBO..........',  # 23 black panel round the chest
 '...........ObbbbbbbbBO..........',  # 24
 '...........OnbbbbbbBnO..........',  # 25
 '...........OnnnnnnnnnO..........',  # 26
 '...........OnnnnnnnnnO..........',  # 27
 '...........OnnnnnnnnnO..........',  # 28
 '...........OnnnnnnnnnO..........',  # 29
 '...........OnnnnnnnnnO..........',  # 30
 '...........OdddddddddO..........',  # 31 hem band
 '...........OdddddddddO..........',  # 32
 '............OjjjjjjjO...........',  # 33 jeans waist
]

# Near arm, 7 wide, drawn at x=13 from row 22. Facing right it's his right arm (no
# watch); facing left it's his left arm and ARM_WATCH replaces rows 30-31.
# Rows from ARM_PIVOT down swing forward or back.
ARM_SIDE = [
 '.NNNNN.',  # 22
 'ONXNXNO',  # 23 two white stripes down the sleeve
 'ONXNXNO',  # 24
 'OnXnXnO',  # 25
 'OnXnXnO',  # 26
 'OnXnXnO',  # 27
 'OnXnXnO',  # 28
 'OnXnXnO',  # 29
 'OnXnXnO',  # 30
 'OdddddO',  # 31 cuff
 '.OLLSO.',  # 32 hand
 '..OSO..',  # 33
]
ARM_X, ARM_Y, ARM_PIVOT = 13, 22, 25
ARM_WATCH = ['OdYwYdO', 'OdyyydO']  # rows 30-31 of the arm when it's his left arm

# Three-quarter torso facing right, rows 20-33: jacket front visible with the
# zipper right of centre and the chest panel's V; the far arm (his left, with
# the watch) is a sliver at the front edge. The near arm is a separate layer.
TORSO_34 = [
 '............OXxxxxXO............',  # 20 collar
 '...........OXnnnnzXnO...........',  # 21
 '..........OnnnnnnznnnO..........',  # 22 shoulders
 '..........ONbbbbbzbbBOO.........',  # 23 chest panel
 '..........OnBbbbbzbBnOxO........',  # 24 far arm: stripe
 '..........OnnBbbbzBnnOxO........',  # 25 panel dips to a V
 '..........OnnnBbbzbnnOxO........',  # 26
 '..........OnnnnBbznnnOxO........',  # 27
 '..........OnnnnnnznnnOxO........',  # 28
 '..........OnnnnnnznnnOxO........',  # 29
 '..........OnnnnnnznnnOYO........',  # 30 watch on his left wrist
 '..........OddddddddddOSO........',  # 31 hem; far hand
 '..........OddddddddddOO.........',  # 32
 '...........OjjjjjjjjO...........',  # 33
]
TORSO34_X = 0

# Near arm with the hand tucked in the jacket pocket (casual walk), 8 wide at x=6.
ARM_POCKET = [
 '..NNNNN.',  # 22
 '.ONXNXNO',  # 23
 '.ONXNXNO',  # 24
 'OnXnXnO.',  # 25 elbow out
 'OnXnXnO.',  # 26
 'OnXnXnO.',  # 27
 '.OnXnXnO',  # 28 forearm back in
 '..OddddO',  # 29 cuff going into the pocket
 '...OOOO.',  # 30 pocket edge
]

def pad(rows):
    for r in rows: assert len(r) <= 32, (r, len(r))
    return [r.ljust(32, '.') for r in rows]

# Jump poses (three-quarter, facing right), drawn from LEGS_Y.
# Crouch: anticipation before take-off and the squash on landing. The body
# drops 2 px (two empty rows on top), knees push forward, feet stay planted.
LEGS_CROUCH = pad([
 '',
 '',
 '...........OjjjjjjffvO',
 '...........OiiijjjjfvjO',
 '...........OiiiiijjjjfjO',
 '............OiiiiOjjjjjjO',
 '............OiiiiO.OjjjjjO',
 '...........OiiiiO..OjjjjO',
 '...........OviviO..OtjtjO',
 '..........OiiiiiO.OjjjjjO',
 '.........OeeeeeO.OEEEEEeO',
 '.........OeeeeeeOEEEEEEEeO',
 '.........OvvvvvvOPPPPPPPPO',
 '..........OOOOOO.OOOOOOOO',
])
# Stretch: legs straight and 1 px longer, toes pointed (take-off and rise).
_st = [
 '...........OjjjjjjffvO', '...........OjjjjjfffvO', '...........OjjjjjffvjO',
 '...........OjjjjjjfvjO', '...........OjjjjjvffjO', '...........OjjjjjffvjO',
 '..........OjjjjjjjfjjO', '..........OjjjjjjjjjjO', '..........OtjtjtjtjtjO',
 '..........OjjjjjjjjjjO',
]
LEGS_DANGLE = pad(_st[:6] + [_st[5]] + _st[6:10] + [
 '...........OEEEEEEEeO',
 '............OEEEEEEeeO',
 '.............OPPPPPPO',
 '..............OOOOOO',
])
# Hard landing (three-quarter, facing right): far foot planted forward, near
# knee down with the shin along the ground. Hips on row 7 (body drops 7 px).
LEGS_KNEEL = pad([
 '', '', '', '', '', '', '',
 '...........OjjjjjjffvO',
 '..........OjjjjjjjjjiiiO',
 '..........OjjjjjjOiiiiiiO',
 '...OOOOOOOjjjjjO..OiiiiO',
 '..OEEEjjjjjjjjjO..OeeeeeO',
 '..OPPPjjjjjjjjjO..OvvvvvvO',
 '...OOOOOOOOOOOOO..OOOOOOOO',
])

# Tuck: knees pulled up to the chest (double jump).
LEGS_TUCK = pad([
 '...........OjjjjjjffvOOO',
 '...........OjjjjjjjjjjjjO',
 '...........OiiiiiiiijjjjjO',
 '...........OiiiiiiiOOjjjjO',
 '............OOOOOOOO.OjjjO',
 '.....................OEEEO',
 '....................OEEEEEO',
 '....................OPPPPPO',
 '.....................OOOOO',
])


def row(start, content):
    r = '.' * start + content
    assert len(r) <= 32, (content, len(r))
    return r.ljust(32, '.')

# Legs, rows 34-47. The fade sits on the near (lighter) leg.
LEGS_STAND = None  # filled from RIGHT below
LEGS_STRIDE = [  # back leg on the left of the picture, front leg on the right
 row(11, 'OjjjjjjjfvO'),
 row(10, 'OjjjjjjjjfvO'),
 row(9,  'OjjjjjOOjjfvjO'),
 row(8,  'OjjjjjO..OjfvjO'),
 row(7,  'OjjjjjO....OjfvjO'),
 row(6,  'OjjjjjO.....OjvfjO'),
 row(5,  'OjjjjjO......OjjvjjO'),
 row(4,  'OjjjjjjO......OjjjjjjO'),
 row(4,  'OtjtjtjO......OtjtjtjO'),
 row(4,  'OjjjjjjO......OjjjjjjO'),
 row(3,  'OEEEEeO........OEEEEEEeO'),
 row(3,  'OEEEEEeO.......OEEEEEEEEeO'),
 row(3,  'OPPPPPPO.......OPPPPPPPPPO'),
 row(4,  'OOOOOO.........OOOOOOOOO'),
]
LEGS_KNEE = [  # running: standing leg under the body, the other knee driven forward
 row(11, 'OjjjjjjjjjO'),
 row(11, 'OjjjjjjjjfvjO'),
 row(11, 'OjjjjjjOjjfvjO'),
 row(11, 'OjjjjjO..OjvjjO'),
 row(11, 'OjjjjjO...OjjjO'),
 row(10, 'OjjjjjjO...OjjjO'),
 row(10, 'OjjjjjjO...OEEEEO'),
 row(10, 'OjjjjjjO...OPPPPO'),
 row(10, 'OtjtjtjO....OOOO'),
 row(10, 'OjjjjjjjO'),
 row(10, 'OEEEEEEEeO'),
 row(10, 'OEEEEEEEEeeO'),
 row(10, 'OPPPPPPPPPPO'),
 row(11, 'OOOOOOOOOO'),
]

LEGS_MID = [  # "down" pose after contact: legs closing, body at its lowest
 row(11, 'OjjjjjjjfvO'),
 row(10, 'OjjjjjjjjfvO'),
 row(10, 'OjjjjjOjjfvjO'),
 row(9,  'OjjjjjOOjfvjO'),
 row(9,  'OjjjjjO.OjfvjO'),
 row(8,  'OjjjjjO..OjvfjO'),
 row(8,  'OjjjjjjO.OjjvjjO'),
 row(7,  'OjjjjjjO..OjjjjjjO'),
 row(7,  'OtjtjtjO..OtjtjtjO'),
 row(7,  'OjjjjjjO..OjjjjjjO'),
 row(6,  'OEEEEeO....OEEEEEEeO'),
 row(6,  'OEEEEEeO...OEEEEEEEEeO'),
 row(6,  'OPPPPPPO...OPPPPPPPPPO'),
 row(7,  'OOOOOO....OOOOOOOOO'),
]
LEGS_LIFT = [  # passing pose: weight on one leg, the back foot lifts behind
 row(11, 'OjjjjjjjfvO'),
 row(11, 'OjjjjjjjfvO'),
 row(10, 'OjjjjjjjjfvO'),
 row(9,  'OjjjOjjjjjfvO'),
 row(8,  'OjjjO.OjjjjvjO'),
 row(7,  'OjjjO..OjjjjjjO'),
 row(6,  'OEEjO...OjjjjjjO'),
 row(6,  'OPPO....OjjjjjjjO'),
 row(7,  'OO.....OtjtjtjtO'),
 row(14, 'OjjjjjjjO'),
 row(13, 'OEEEEEEEeO'),
 row(13, 'OEEEEEEEEeeO'),
 row(13, 'OPPPPPPPPPPO'),
 row(14, 'OOOOOOOOOO'),
]

# The far leg is drawn a shade darker so the two legs read apart.
FAR = {'j': 'i', 'J': 'j', 'f': 'j', 'v': 'j', 't': 'v', 'E': 'e', 'P': 'v'}
def far(rows, x0, x1):
    return [''.join(FAR.get(c, c) if x0 <= i <= x1 else c for i, c in enumerate(r)) for r in rows]

def soften(rows, lo, hi):
    return [''.join(SOFT.get(c, c) for c in r) if lo <= i <= hi else r for i, r in enumerate(rows)]

def build():
    front = mirror(soften(FRONT_HALF, 14, 20), SHADE_RIGHT)
    for y in range(21, 31):  # one-pixel silver zipper, left of centre
        setpx(front, y - 20, 15, 'z'); setpx(front, y - 20, 16, 'n' if y > 26 else front[y - 20][16])
    setpx(front, 30 - 20, 22, 'YwY')  # his left wrist is on the right of the picture
    setpx(front, 31 - 20, 22, 'yyy')
    back = mirror([r.replace('t', 'J') if 14 <= i <= 16 else r for i, r in enumerate(soften(BACK_HALF, 17, 20))], SHADE_RIGHT)
    setpx(back, 30 - 20, 7, 'YyY')  # seen from behind, his left wrist is on the left
    setpx(back, 31 - 20, 7, 'yyy')
    for r in RIGHT: assert len(r) == 32, (r, len(r))
    right = soften(RIGHT, 14, 19)
    for g in (TORSO_SIDE, ARM_SIDE, LEGS_STRIDE, LEGS_KNEE, LEGS_MID, LEGS_LIFT, TORSO_34, ARM_POCKET, LEGS_CROUCH, LEGS_DANGLE, LEGS_TUCK, LEGS_KNEEL):
        for r in g: assert len(r) in (7, 8, 32), (r, len(r))
    stand = right[14:]
    return {
        'bodyFront': front, 'bodyBack': back, 'bodyRight': right,
        'torsoSide': TORSO_SIDE, 'armSide': ARM_SIDE, 'armWatch': ARM_WATCH,
        'torso34': TORSO_34, 'armPocket': ARM_POCKET,
        'legsCrouch': LEGS_CROUCH, 'legsDangle': LEGS_DANGLE, 'legsTuck': LEGS_TUCK, 'legsKneel': LEGS_KNEEL,
        'legsStand': stand,
        # near leg forward (far leg behind, on the left) / near leg back
        'legsStrideA': far(LEGS_STRIDE, 0, 15),
        'legsStrideB': far(LEGS_STRIDE, 16, 31),
        'legsMidA': far(LEGS_MID, 0, 15),
        'legsMidB': far(LEGS_MID, 16, 31),
        # far foot lifting behind / near foot lifting behind
        'legsLiftA': far(LEGS_LIFT, 0, 13),
        'legsLiftB': far(LEGS_LIFT, 14, 31),
        # near knee up / far knee up
        'legsKneeA': far(LEGS_KNEE, 10, 18),
        'legsKneeB': far(LEGS_KNEE, 19, 31),
    }

if __name__ == '__main__':
    out = ['// <generated body> (scripts/mascot/body.py; edit there, not here)',
           f'export const ARM_X = {ARM_X}, ARM_Y = {ARM_Y}, ARM_PIVOT = {ARM_PIVOT}, LEGS_Y = 34', '']
    for name, rows in build().items():
        out.append(f'export const {name}: Grid = [' + NL + NL.join(f"  '{r}'," for r in rows) + NL + ']' + NL)
    out.append('// </generated body>')
    f = pathlib.Path('src/mascot/art/body.ts')
    head = ("import type { Grid } from './palette.ts'" + NL + NL +
            '// Idle body, 32 wide, drawn from row BODY_Y of the 32 x 48 frame.' + NL +
            'export const BODY_Y = 20' + NL + NL)
    src = f.read_text(encoding='utf-8') if f.exists() else head + '// <generated body>' + NL + '// </generated body>' + NL
    src = re.sub(r'// <generated body>.*// </generated body>', lambda m: NL.join(out), src, flags=re.S)
    f.write_text(src, encoding='utf-8', newline=NL)
    print('updated body.ts')
