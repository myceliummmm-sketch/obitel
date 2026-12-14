"""Иллюстрации лиц карт для шести домов (кроме Zen). Nano Banana Pro по рефам героев.
Запуск: python3 арт/gen_houses.py [номера карт …]   — без номеров делает все, которых ещё нет в арт/raw/cardNN.png
"""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
PY = os.path.expanduser('~/.claude/skills/nano-banana-pro/.venv/bin/python')
GEN = os.path.expanduser('~/.claude/skills/nano-banana-pro/generate_image.py')

def style(palette):
    return ("Art style: exactly the style of the reference character sheet — painterly semi-realistic anime illustration with faceted low-poly "
            "brush planes, thin sketchy construction lines, soft matte colors. Keep the character design identical to the reference: the same face, "
            "hair, outfit and proportions. Mood: 'Night Garden' — deep night, " + palette + ", one warm candle-like light source, soft glow, subtle "
            "paper grain, restrained palette with cream (#f6ead6), peach (#f4b48a) and thin gold accents. Vertical full-bleed composition that fills "
            "the canvas edge to edge, the character fully inside the frame in the upper two thirds, the bottom third dark and calm for text overlay. "
            "No text, no letters, no numbers, no logos, no UI, no white or cream border, no frame, no reference-sheet labels, the character appears only once. The dark painted background continues to all four edges of the image; there are no white bars, margins or letterboxing anywhere.")

HOUSE = {
    'ever': ("The character is Ever Green from the reference sheet: a teenage boy with curly dark-brown hair and freckles, clear safety goggles, "
             "a tan hoodie, dark blue jeans and light sneakers.", "dark forest-green and near-black background (#031407, #072612)"),
    'toxic': ("The character is Toxic from the reference sheet: a figure in a black hoodie and black trousers covered with thin glowing turquoise "
              "circuit lines, a round black hood-mask with two small horns, round glowing turquoise eyes and a stitched smile, teal and purple smoke "
              "rising from the head, black gloves and boots.", "dark teal and near-black background (#001414, #002727)"),
    'prisma': ("The character is Prisma from the reference sheet: an anthropomorphic black panther woman with amber eyes, a lilac long-sleeve top, "
               "blue jeans, bare panther paws and a long tail, holding a tablet.", "deep night-blue and near-black background (#031020, #06203a)"),
    'tech': ("The character is Tech Priest from the reference sheet: a bearded man with tousled pale-blond hair, a dark tech visor over his eyes, "
             "a long silver ornate embossed robe with a black scarf collar, fingerless black gloves and heavy metal boots.",
             "dark graphite-steel and near-black background (#0c1015, #192028)"),
    'virgilia': ("The character is Virgilia from the reference sheet: a girl with very long pale-pink hair, big dark eyes and freckles, a spiky gold "
                 "crown, a white draped dress under a long cloak that is deep teal on one side and dark purple on the other with gold star sparkles, "
                 "barefoot, holding a thin wand.", "deep violet and near-black background (#110b20, #22183a)"),
    'fenix': ("The character is Phoenix from the reference sheet: a boy with tall spiky pale-blond hair that burns with small flames, round pink "
              "glasses, a white fluffy hooded jacket with little flames on it, gold chains, white trousers and white-gold sneakers.",
              "dark ember-red-brown and near-black background (#1e0705, #38110c)"),
}

# номер карты → (дом, сцена)
CARDS = {
    '08': ('ever', "kneels in a night garden beside a terracotta pot with a small green sprout and waters it from a brass watering can; a small wooden plant label stuck in the soil"),
    '09': ('ever', "stands at an old brass cash register in a tiny night shop; a long cream paper receipt unrolls from the register into his hands, a warm desk lamp beside it"),
    '10': ('ever', "stands before a large cork board covered with many small pinned cream paper notes, pinning one new note into the only empty spot; a warm lamp above the board"),
    '11': ('ever', "stands at the green front door of a small house at night and reaches up to ring a brass bell hanging by the door; soft rings of sound in the air, warm light from the door window"),
    '12': ('ever', "in a small night laboratory holds a glass pipette over a round-bottom flask of softly glowing liquid, one drop falling in, bubbles rising; shelves with glassware in the dark"),
    '13': ('toxic', "stands calmly beside a plain rounded stone slab in a quiet moonlit garden, one gloved hand resting on top of the blank stone; soft teal glow, respectful and peaceful, not scary"),
    '14': ('ever', "walks up the steps of a small classical university building with columns whose tall doors are opening with warm light, holding up a small student card; mushrooms and fine glowing mycelium threads along the steps"),
    '15': ('prisma', "crouches by a small campfire at night and strikes a match from an open matchbox, a folded warm plaid blanket on a log beside her; sparks rising"),
    '16': ('prisma', "pins a round enamel badge with a yin-yang symbol onto her lilac top, looking down at it; a single warm lamp nearby"),
    '17': ('prisma', "stands in a small night kitchen beside a red kettle with a whistle steaming on a gas stove, one paw reaching calmly to turn the flame down; steam curling up"),
    '18': ('prisma', "sits at a workbench under a lamp with a printed assembly instruction sheet spread out and a few neat wooden parts and tools laid in order, placing one part"),
    '19': ('prisma', "sits in the driver's seat of a parked car at night, lifting her nose to smell a small green pine-tree air freshener hanging from the mirror; dashboard glow"),
    '20': ('prisma', "holds one large wooden jigsaw puzzle piece and fits it into a second matching piece lying on a table; the two pieces glow softly at the seam"),
    '21': ('prisma', "stands behind a small bar counter at night shaking a silver cocktail shaker, two different coloured bottles standing beside her; a warm bar lamp"),
    '22': ('tech', "stands beside a vintage heart-monitor machine from which a long cream paper tape with a single coral pulse line unrolls through his gloved hands"),
    '23': ('tech', "holds up a conference name badge on a lanyard; the job-title line of the badge is covered with a strip of coral tape; he studies it thoughtfully"),
    '24': ('toxic', "bends over a wire wastepaper basket full of crumpled paper balls and lifts out one crumpled sheet that glows warmly, smoothing it open in gloved hands"),
    '25': ('tech', "stands before a tall dark bookshelf of books, film reels and game boxes, pulling out one glowing item from the only gap on the shelf"),
    '26': ('tech', "sits at a small table and cracks open a fortune cookie; a thin cream paper slip slides out of it; a candle and a tiny tea cup on the table"),
    '27': ('tech', "raises an old film camera to his visor and turns the focus ring; in front of him a soft rectangle of light like a viewfinder frame with corner marks"),
    '28': ('tech', "stands at a dark control console with a row of chunky toggle switches and one brass plate, flipping a single switch with one finger; small indicator lights"),
    '29': ('virgilia', "stands before a tall arched fogged-up mirror and wipes a clear streak across it with her hand; her reflection begins to show in the cleared stripe; candlelight"),
    '30': ('virgilia', "flips a large gold coin into the air with her thumb; the coin spins above her open palm with a sun on one side and a moon on the other, sparkles around it"),
    '31': ('virgilia', "turns the crank handle of a vintage capsule vending machine with a glass globe full of coloured capsules; one capsule rolls out into her waiting hand"),
    '32': ('virgilia', "sits reading a wide-open newspaper by candlelight, one small article on the page softly glowing; the printed lines are abstract and unreadable"),
    '33': ('virgilia', "writes on a small notepad with a quill beside a calm grey wolf that sits next to her watching; moonlit grass, a small lantern on the ground"),
    '34': ('virgilia', "holds a glass jar of dark berry jam with a blank paper label and lifts a small spoon to taste it, eyes closed; a candle and a cloth-covered lid on the table"),
    '35': ('virgilia', "holds a thick purple cloth-bound book with a blank cover against her chest and touches the empty cover with her wand, gold sparks beginning to draw on it"),
    '36': ('fenix', "drops a small folded paper note into a red wall-mounted letterbox with a blank white plate on it; other folded notes peek from the slot; warm lamp above"),
    '37': ('fenix', "sits at a small desk and presses a postage stamp onto a cream envelope with his thumb, mouth closed, calm focused face; a pen and a sheet of paper beside it; warm desk lamp"),
    '38': ('toxic', "holds a long strip of printer paper with one handwritten-looking line of abstract unreadable marks and draws a glowing turquoise marker stroke over one word"),
    '39': ('fenix', "pins a paper notice with tear-off tabs along its bottom edge onto a cork board on a night street and tears off one tab; the notice lines are abstract and unreadable"),
    '40': ('fenix', "stands on a small stage at a microphone on a stand, holding a small cue card, a single warm spotlight on him and a dark empty hall behind"),
    '41': ('fenix', "snaps a black-and-white film clapperboard shut in front of him on a night film set; a film light on a stand and a director's chair in the dark behind"),
    '42': ('fenix', "opens a brown leather wallet and takes out a small folded cream paper note that glows warmly, looking at it with a slight smile"),
}

def gen(n):
    house, scene = CARDS[n]
    who, palette = HOUSE[house]
    out = os.path.join(HERE, 'raw', f'card{n}.png')
    prompt = f"{who} Scene: the character {scene}. {style(palette)}"
    for attempt in range(4):
        r = subprocess.run([PY, GEN, prompt, '-o', out, '--aspect-ratio', '2:3', '--size', '2K', '--input', os.path.join(HERE, 'refs', house + '.png')],
                           capture_output=True, text=True)
        if r.returncode == 0 and os.path.exists(out):
            return n, 'ok'
        err = (r.stderr or r.stdout).strip().splitlines()[-1][:160] if (r.stderr or r.stdout) else 'нет вывода'
    return n, 'FAIL ' + err

if __name__ == '__main__':
    ids = sys.argv[1:] or [n for n in sorted(CARDS) if not os.path.exists(os.path.join(HERE, 'raw', f'card{n}.png'))]
    with ThreadPoolExecutor(max_workers=4) as ex:
        for n, res in ex.map(gen, ids):
            print(n, res, flush=True)
