"""Portrait background removal for the hero.

Run with the project venv:  .tools/venv/Scripts/python.exe -I scripts/cutout.py <mode> [options]

Modes
  key      Quick chroma-key against a plain backdrop (no model download). Interim only.
  models   Run rembg models (with / without alpha matting) -> work/<name>.png
  export   Clean up one result and export src/assets/me-cutout.webp + .png and previews.

Clean-up for every result: fill wrongly transparent holes inside the body, keep hair alpha
soft, then de-fringe colours with pymatting's estimate_foreground_ml so no blue halo remains.
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src', 'assets', 'original', 'me.jpg')
WORK = os.path.join(ROOT, '.tools', 'cutout-work')
PREVIEWS = os.path.join(ROOT, 'docs', 'cutout-previews')
OUT = os.path.join(ROOT, 'src', 'assets')
IVORY = (0xFF, 0xFC, 0xF6)
BLUE = (0x2E, 0x5B, 0xFF)


def load_rgb():
    return np.asarray(Image.open(SRC).convert('RGB')).astype(np.float64) / 255.0


def fill_holes(alpha):
    """Make fully-enclosed transparent regions inside the subject opaque (face, clothing)."""
    from scipy import ndimage  # scipy ships with pymatting

    solid = alpha > 0.5
    filled = ndimage.binary_fill_holes(solid)
    holes = filled & ~solid
    # only fill small enclosed holes, never real gaps (arm/body) that touch the background
    labels, n = ndimage.label(holes)
    out = alpha.copy()
    for i in range(1, n + 1):
        region = labels == i
        if region.sum() < alpha.size * 0.01:
            out[region] = 1.0
    return out


def defringe(rgb, alpha):
    from pymatting import estimate_foreground_ml

    return np.clip(estimate_foreground_ml(rgb, alpha), 0, 1)


def key_alpha(rgb, soft=(0.10, 0.22)):
    """Distance from the backdrop colour (sampled at the top corners) -> soft alpha."""
    h, w, _ = rgb.shape
    s = max(8, w // 40)
    samples = np.concatenate([rgb[:s, :s].reshape(-1, 3), rgb[:s, -s:].reshape(-1, 3)])
    bg = np.median(samples, axis=0)
    d = np.sqrt(((rgb - bg) ** 2).sum(axis=2))
    lo, hi = soft
    a = np.clip((d - lo) / (hi - lo), 0, 1)
    # Keep only the component connected to the bottom edge (the subject), remove specks.
    from scipy import ndimage

    labels, _ = ndimage.label(a > 0.5)
    bottom = set(np.unique(labels[-1, :])) - {0}
    keep = np.isin(labels, list(bottom))
    keep = ndimage.binary_dilation(keep, iterations=3)
    return np.where(keep, a, 0.0)


def save_rgba(rgb, alpha, path):
    rgba = np.dstack([rgb, alpha])
    Image.fromarray((rgba * 255).round().astype(np.uint8), 'RGBA').save(path)


def composite(path_rgba, bg, out):
    im = Image.open(path_rgba).convert('RGBA')
    if bg == 'checker':
        base = Image.new('RGB', im.size, (255, 255, 255))
        px = base.load()
        c = 24
        for y in range(im.size[1]):
            for x in range(im.size[0]):
                if (x // c + y // c) % 2:
                    px[x, y] = (204, 204, 204)
    else:
        base = Image.new('RGB', im.size, bg)
    base.paste(im, mask=im.split()[3])
    base.save(out, quality=90)


def previews(rgba_path, tag):
    os.makedirs(PREVIEWS, exist_ok=True)
    for name, bg in (('ivory', IVORY), ('blue', BLUE), ('checker', 'checker')):
        composite(rgba_path, bg, os.path.join(PREVIEWS, f'{tag}-on-{name}.jpg'))


def cmd_key(args):
    os.makedirs(WORK, exist_ok=True)
    rgb = load_rgb()
    a = key_alpha(rgb, (args.lo, args.hi))
    a = fill_holes(a)
    fg = defringe(rgb, a)
    p = os.path.join(WORK, 'key.png')
    save_rgba(fg, a, p)
    print('wrote', p)


def cmd_models(args):
    from rembg import new_session, remove

    os.makedirs(WORK, exist_ok=True)
    src = Image.open(SRC).convert('RGB')
    for model in args.models:
        todo = [m for m in (False, True) if not os.path.exists(os.path.join(WORK, f'{model}{"-am" if m else ""}.png'))]
        if not todo:
            continue
        sess = new_session(model)
        for matting in todo:
            kw = {}
            if matting:
                kw = dict(alpha_matting=True, alpha_matting_foreground_threshold=args.fg,
                          alpha_matting_background_threshold=args.bg, alpha_matting_erode_size=args.erode)
            out = remove(src, session=sess, **kw)
            p = os.path.join(WORK, f'{model}{"-am" if matting else ""}.png')
            out.save(p)
            print('wrote', p)


def cmd_export(args):
    p = os.path.join(WORK, args.result + '.png')
    im = Image.open(p).convert('RGBA')
    rgb = load_rgb()
    a = np.asarray(im.split()[3]).astype(np.float64) / 255.0
    a = fill_holes(a)
    fg = defringe(rgb, a)
    clean = os.path.join(WORK, args.result + '-clean.png')
    save_rgba(fg, a, clean)
    previews(clean, args.result)
    if args.preview_only:
        print('previews in', PREVIEWS)
        return
    out = Image.open(clean)
    bbox = out.split()[3].point(lambda v: 255 if v > 8 else 0).getbbox()
    pad = int(max(out.size) * 0.03)
    x0, y0, x1, y1 = bbox
    out = out.crop((max(0, x0 - pad), max(0, y0 - pad), min(out.size[0], x1 + pad), out.size[1]))
    if out.size[1] > 1600:
        out = out.resize((round(out.size[0] * 1600 / out.size[1]), 1600), Image.LANCZOS)
    out.save(os.path.join(OUT, 'me-cutout.webp'), 'WEBP', quality=90, method=6)
    out.save(os.path.join(OUT, 'me-cutout.png'), optimize=True)
    print('exported', out.size)


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='cmd', required=True)
    k = sub.add_parser('key'); k.add_argument('--lo', type=float, default=0.10); k.add_argument('--hi', type=float, default=0.22)
    m = sub.add_parser('models')
    m.add_argument('--models', nargs='+', default=['birefnet-portrait', 'birefnet-general', 'isnet-general-use'])
    m.add_argument('--fg', type=int, default=240); m.add_argument('--bg', type=int, default=10); m.add_argument('--erode', type=int, default=10)
    e = sub.add_parser('export'); e.add_argument('result'); e.add_argument('--preview-only', action='store_true')
    args = ap.parse_args()
    {'key': cmd_key, 'models': cmd_models, 'export': cmd_export}[args.cmd](args)


if __name__ == '__main__':
    sys.exit(main())
