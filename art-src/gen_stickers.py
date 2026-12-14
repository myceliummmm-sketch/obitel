"""Стикеры сцены карт: герой + предмет карты одной картинкой без фона (фон вырезается ./cutout).
Запуск: python3 арт/gen_stickers.py [номера]  — без номеров: все, которых нет в stick/cardNN.png
"""
import os, subprocess, sys, re
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from gen_houses import HOUSE, CARDS as HC, PY, GEN
ZEN = ("The character is Zen from the reference sheet: a quiet teenage girl with long wavy light-brown hair and big calm eyes, wearing a beige "
       "fluffy hooded jacket with small round bear ears on the hood, olive-green jogger trousers and soft slippers.")
HOUSE = dict(HOUSE, zen=(ZEN, ''))
# сцены для стикера: (дом, предмет, что делает герой)
S = {
 '01': ('zen', "a large brass oracle bowl on three short legs with a warm flame", "gently lowers a small folded cream paper note into the flame"),
 '02': ('zen', "a small glowing brass oil lantern", "holds the lantern up, walking calmly, a few dark fern leaves and a tiny stone path at her feet"),
 '03': ('zen', "an open fabric swatch book with wool, linen, velvet and silk samples on a small wooden stool", "touches one swatch with her fingertips, eyes half closed"),
 '04': ('zen', "a wooden-handled brass branding stamp and a small wooden signboard with a glowing round mark", "has just pressed the stamp into the signboard, a thin wisp of smoke"),
 '05': ('zen', "a small round wooden stool and a small plain cream paper ticket with a silver scratch-off strip and no printing at all", "holds up the small ticket and scratches the silver strip with a gold coin, standing next to the stool"),
 '06': ('zen', "a calm large leopard lying down and three face-down playing cards with gold line backs", "kneels facing the leopard, the three cards on the ground between them"),
 '27': ('tech', "an old film camera on a wooden tripod with a big brass focus ring", "stands beside the tripod, full body from head to boots, one gloved hand turning the focus ring, looking through the viewfinder"),
 '34': ('virgilia', "a small round wooden table with a glass jar of dark berry jam with a blank paper label and a lit candle", "stands next to the table, full body, tasting jam from a small spoon with eyes closed"),
 '07': ('zen', "three brass bowls in a row with small fires of different heights", "holds her hands toward the warmth"),
}
OBJ = {  # для остальных карт — предмет коротко
 '08': "a terracotta pot with a small sprout and a brass watering can", '09': "an old brass cash register with a long cream paper receipt",
 '10': "a cork board with many small pinned cream paper notes", '11': "a small green front door with a brass bell hanging beside it",
 '12': "a round-bottom glass flask of softly glowing liquid on a stand and a glass pipette", '13': "a plain rounded blank stone slab",
 '14': "a small classical gate with two columns and opening doors, and a student card", '15': "a small campfire of stacked logs, a matchbox and a folded plaid blanket",
 '16': "a round enamel yin-yang badge", '17': "a red whistling kettle on a small gas stove with a knob", '18': "a cardboard box, a printed instruction sheet and neat wooden parts",
 '19': "a car steering wheel and a small green pine-tree air freshener", '20': "two large wooden jigsaw puzzle pieces", '21': "a small bar counter with a silver cocktail shaker and two bottles",
 '22': "a vintage heart-monitor machine with a long cream paper tape", '23': "a conference name badge on a lanyard", '24': "a wire wastepaper basket with crumpled paper balls",
 '25': "a small dark bookshelf with books, film reels and game boxes and one gap", '26': "a fortune cookie with a paper slip, a candle and a tiny tea cup on a small table",
 '27': "an old film camera with a focus ring", '28': "a dark control console with a row of chunky toggle switches", '29': "a tall arched fogged-up mirror on a stand",
 '30': "a large gold coin with a sun and a moon", '31': "a vintage capsule vending machine with a glass globe full of coloured capsules and a crank handle",
 '32': "a wide-open newspaper", '33': "a calm grey wolf sitting and a small notepad with a quill", '34': "a glass jar of dark berry jam with a blank label and a small spoon",
 '35': "a thick purple cloth-bound book with a blank cover", '36': "a red wall-mounted letterbox on a short post", '37': "a cream envelope, a postage stamp and a pen on a small desk",
 '38': "a long strip of printer paper and a turquoise marker", '39': "a paper notice with tear-off tabs on a small cork board on a post",
 '40': "a microphone on a stand and a small cue card", '41': "a black-and-white film clapperboard and a director's chair", '42': "a brown leather wallet with a folded cream note",
}
def spec(n):
    if n in S: return S[n]
    house, scene = HC[n]
    return house, OBJ[n], scene
STYLE = ("Art style: exactly the style of the reference character sheet — painterly semi-realistic anime illustration with faceted low-poly brush planes, "
         "thin sketchy construction lines, soft matte colors, warm candle-like rim light, cream, peach and thin gold accents. Keep the character design "
         "identical to the reference: same face, hair, outfit and proportions. Composition: the character and the object as one group on a perfectly flat, uniform, solid " + '{KEY}' + " chroma-key background "
         "with nothing else — no floor, no scenery, no cast shadow, no horizon, no vignette, no gradient. No outline, no white border, no stroke around the figures; they are not stickers. The object stands on the left "
         "and is large and richly detailed like a real tactile thing (real materials: brass, wood, glass, paper, enamel); the character stands on the right, "
         "full body from head to feet, turned toward the object and interacting with it. Both fully inside the frame with a small margin, nothing cropped. "
         "No text, no letters, no numbers, no logos, no UI, no frame, no labels, the character appears only once — exactly one person in the image, never two copies.")
def gen(n):
    house, obj, act = spec(n)
    who = HOUSE[house][0]
    raw = os.path.join(HERE, 'stick', 'raw', f'card{n}.png'); out = os.path.join(HERE, 'stick', f'card{n}.png')
    os.makedirs(os.path.dirname(raw), exist_ok=True)
    key = 'magenta' if house == 'ever' or n == '19' else 'green'
    prompt = f"{who} The object: {obj}. The character {act}. " + STYLE.replace('{KEY}', 'pure magenta (#FF00FF)' if key == 'magenta' else 'pure green (#00FF00)') + " The background color must not appear anywhere on the character or the object."
    err = ''
    for _ in range(4):
        r = subprocess.run([PY, GEN, prompt, '-o', raw, '--aspect-ratio', '4:3', '--size', '2K', '--input', os.path.join(HERE, 'refs', house + '.png')], capture_output=True, text=True)
        if r.returncode == 0 and os.path.exists(raw): break
        err = ((r.stderr or r.stdout).strip().splitlines() or ['?'])[-1][:160]
    else:
        return n, 'FAIL ' + err
    c = subprocess.run(['python3', os.path.join(HERE, 'key.py'), raw, out, key], capture_output=True, text=True)
    return n, 'ok' if c.returncode == 0 else 'CUT FAIL ' + c.stdout + c.stderr
if __name__ == '__main__':
    ids = sys.argv[1:] or [n for n in sorted(OBJ.keys() | S.keys()) if not os.path.exists(os.path.join(HERE, 'stick', f'card{n}.png'))]
    with ThreadPoolExecutor(max_workers=5) as ex:
        for n, res in ex.map(gen, ids): print(n, res, flush=True)
