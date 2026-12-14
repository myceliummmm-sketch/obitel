"""Корешки книг полки (book-<дом>) и лицо пробной карты по проводнику (t0-<дом>). Запуск: python3 арт/gen_extra.py [books|t0] [дома…]"""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from gen_houses import HOUSE, PY, GEN, style
from gen_stickers import ZEN
HOUSE = dict(HOUSE, zen=(ZEN, "dark wine-burgundy and near-black background (#1b090d, #32141c)"))
BOOK = {
 'zen': "soft dusty-rose and wine velvet cloth, a tiny embroidered bear-ear motif",
 'ever': "deep forest-green linen cloth, a small tooled sprout and leaf ornament",
 'prisma': "deep night-blue smooth leather, a tooled panther-eye and prism ornament",
 'tech': "dark graphite-grey leather with brushed steel corner caps and rivets, a tooled gear ornament",
 'virgilia': "deep violet leather sprinkled with tiny gold stars, a tooled crescent moon ornament",
 'fenix': "ember-red leather, a tooled flame ornament",
 'toxic': "near-black leather with turquoise stitched seams, a tooled spiral smoke ornament",
}
def book(h):
    return ("Painterly semi-realistic illustration of ONE tall old hardcover book spine standing upright, seen perfectly straight from the front, "
            f"the spine fills the entire canvas edge to edge: {BOOK[h]}, four raised bands across the spine, thin gold-tooled border lines, "
            "an empty round gold-rimmed medallion recess in the upper third, worn edges, soft warm candle light from the left, subtle wear and texture, "
            "rich tactile material. Full-bleed: the spine covers the whole image with no background, no shelf, no other books. "
            "No text, no letters, no numbers, no title, no logo.")
def t0(h):
    who, pal = HOUSE[h]
    return (f"{who} Scene: the character stands at the start of a narrow path that leads into a night garden through a small stone arch, "
            "holding up one glowing card with a thin gold back toward the viewer, a calm inviting gesture, a backpack lies at the start of the path. "
            + style(pal))
def run(kind, h):
    out = os.path.join(HERE, 'extra', f'{kind}-{h}.png'); os.makedirs(os.path.dirname(out), exist_ok=True)
    args = [PY, GEN, book(h) if kind == 'books' else t0(h), '-o', out, '--aspect-ratio', '9:16' if kind == 'books' else '2:3', '--size', '2K']
    if kind == 't0': args += ['--input', os.path.join(HERE, 'refs', h + '.png')]
    for _ in range(3):
        r = subprocess.run(args, capture_output=True, text=True)
        if r.returncode == 0: return kind, h, 'ok'
        if '402' in (r.stderr + r.stdout): return kind, h, 'FAIL кредиты'
    return kind, h, 'FAIL'
if __name__ == '__main__':
    kinds = [a for a in sys.argv[1:] if a in ('books', 't0')] or ['books', 't0']
    hs = [a for a in sys.argv[1:] if a in BOOK] or list(BOOK)
    with ThreadPoolExecutor(max_workers=5) as ex:
        for r in ex.map(lambda kh: run(*kh), [(k, h) for k in kinds for h in hs]): print(*r, flush=True)
