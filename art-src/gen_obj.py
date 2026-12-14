"""Предметы шага «без слов» (до касания и, где результат чисто визуальный, после): obj/objNN.png, obj/objNN-b.png без фона."""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from gen_houses import PY, GEN
O = {
 '04': ("the wooden-handled brass branding stamp lifted above the round wooden board; the board is still completely blank and unmarked, no glow, no mark yet", None),
 '08': ("a terracotta pot with dark soil and a tiny pale sprout, a brass watering can tilted beside it", None),
 '09': ("an old ornate brass cash register with big round keys and a short curl of blank cream paper receipt", None),
 '10': ("a cork board with many small pinned blank cream paper notes and one empty spot, a brass push pin", None),
 '11': ("the brass bell by the door", "the same bell tilted strongly to one side mid-swing, its clapper striking, with three soft golden arcs of sound beside it"),
 '12': ("a round-bottom glass flask of clear liquid on a brass stand with a glass pipette above it", "the same flask now glowing warm peach, bubbles rising and a little vapour"),
 '13': ("a plain rounded blank grey stone slab with a small chisel and wooden mallet leaning on it", None),
 '14': ("a small classical stone gate with two columns and closed tall wooden doors", None),
 '15': ("a small unlit campfire of stacked birch logs with an open matchbox and one match beside it", "the same campfire now burning with warm flames and sparks"),
 '16': ("a round enamel badge with a yin-yang symbol and a pin on the back", None),
 '17': ("the red kettle on its small gas burner with a tall blue flame and a short compact puff of steam close to the spout, the steam well inside the frame", "the same red kettle quiet on the burner, the flame now tiny, a thin curl of steam"),
 '18': ("the box from the image, but fully closed with its lid shut and tied with twine, nothing visible inside", None),
 '20': ("two large wooden jigsaw puzzle pieces lying apart", None),
 '21': ("a closed silver cocktail shaker", None),
 '27': ("an old film camera with a big focus ring on the lens", None),
 '29': ("a tall arched fogged-up mirror in a carved wooden frame on a stand", None),
 '30': ("a large gold coin standing on its edge, a sun engraved on its face", "the same large gold coin lying flat, showing a crescent moon engraved on its face"),
 '31': ("a vintage capsule vending machine with a brass body, a wooden base, a glass globe full of coloured capsules and a crank handle", None),
 '40': ("the vintage microphone on its stand, with no smoke, no glow cloud, no lamp behind it", None),
 '41': ("a black-and-white film clapperboard, open, with blank slate", None),
}
MAG = {'08', '09', '10', '11', '12', '14'}  # дом Ever — на пурпурном ключе
STYLE = ("Painterly semi-realistic illustration with faceted brush planes, thin sketchy construction lines, soft matte colors, warm candle-like light from "
         "the upper left, real tactile materials (brass, wood, glass, paper, enamel), richly detailed, cream, peach and thin gold accents. A single object "
         "isolated on a perfectly flat plain light grey background (#c8c8c8): no table, no floor, no scenery, no cast shadow, no vignette. Centered, fully "
         "inside the frame with a margin. No people, no hands, no text, no letters, no numbers, no logos, no labels, no frame.")
def run(args):
    for _ in range(4):
        r = subprocess.run(args, capture_output=True, text=True)
        if r.returncode == 0: return True
    return False
def gen(n):
    a, b = O[n]
    os.makedirs(os.path.join(HERE, 'obj', 'raw'), exist_ok=True)
    raw = os.path.join(HERE, 'obj', 'raw', f'obj{n}.png')
    key = 'magenta' if n in MAG else 'green'
    KS = STYLE.replace('a perfectly flat plain light grey background (#c8c8c8)', 'a perfectly flat solid ' + ('pure magenta (#FF00FF)' if key == 'magenta' else 'pure green (#00FF00)') + ' chroma-key background')
    stick = os.path.join(HERE, 'stick', 'raw', f'card{n}.png')
    if not os.path.exists(raw):
        ok = run([PY, GEN, f"Take the object from this image — {a} — and draw only that object, exactly the same design, materials, colors and details, alone and centered, a little closer. Remove the character completely, including feet, hands and any part of the body or clothes. {KS}", '-o', raw, '--aspect-ratio', '1:1', '--size', '2K', '--input', stick])
        if not ok: return n, 'FAIL a'
    subprocess.run(['python3', os.path.join(HERE, 'key.py'), raw, os.path.join(HERE, 'obj', f'obj{n}.png'), key])
    if b:
        rb = os.path.join(HERE, 'obj', 'raw', f'obj{n}-b.png')
        if not run([PY, GEN, f"Redraw this exact object in the exact same style, size, angle, framing and background color, changed so that it now shows {b}. {KS}", '-o', rb, '--aspect-ratio', '1:1', '--size', '2K', '--input', raw]): return n, 'FAIL b'
        subprocess.run(['python3', os.path.join(HERE, 'key.py'), rb, os.path.join(HERE, 'obj', f'obj{n}-b.png'), key])
    return n, 'ok'
if __name__ == '__main__':
    ids = sys.argv[1:] or sorted(O)
    with ThreadPoolExecutor(max_workers=4) as ex:
        for n, r in ex.map(gen, ids): print(n, r, flush=True)
