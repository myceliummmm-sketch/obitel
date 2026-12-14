"""Детали предметов карт для экранов ввода, итога и сторис: parts/<ключ>.png без фона.
Запуск: python3 арт/gen_parts.py [ключи…]  — без ключей делает все, которых ещё нет."""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from gen_houses import PY, GEN
STYLE = ("Painterly semi-realistic illustration with faceted brush planes, thin sketchy construction lines, soft matte colors, warm light "
         "from the upper left (no candle, no lamp, no visible light source), real tactile materials, richly detailed, cream, peach and thin gold accents. A single isolated item on a perfectly flat "
         "solid {K} chroma-key background: no table, no floor, no scenery, no cast shadow, no vignette, no gradient. Centered, fully inside the frame "
         "with a small margin. No people, no hands, no text, no letters, no numbers, no logos, no labels, no frame. The background color must not appear on the item.")
# ключ: (описание, пропорции, сцена-исходник или None, ключ «после» для редактирования или None)
P = {
 '01-bowl': ("the large brass oracle bowl on three short legs from this image, empty, no flame, seen slightly from above so the dark inside is visible", '4:3', '01'),
 '01-flame': ("only a tall warm flame of fire floating alone with a few rising sparks, no bowl, no container, no candle, no wood, just the flame tongue, its bottom edge soft", '3:4', None),
 '02-film': ("perfectly flat, straight, horizontal, not tilted, seen exactly from the front: a long horizontal strip of dark 35mm film celluloid with sprocket holes along the top and bottom edges and three large empty rectangular frame windows, slightly glossy, perfectly straight and level", '16:9', None),
 '03-sand': ("one square swatch of coarse sandpaper with slightly frayed edges", '1:1', None),
 '03-silk': ("one square swatch of soft lilac-pink silk fabric with gentle folds and sheen", '1:1', None),
 '03-stone': ("one square flat tile of grey granite stone", '1:1', None),
 '03-wool': ("one square swatch of cream knitted wool with a soft texture", '1:1', None),
 '03-ice': ("one square slab of clear blue ice with frosty edges", '1:1', None),
 '03-clay': ("one square tile of terracotta clay with fingerprints", '1:1', None),
 '04-board': ("a square board of warm wood with visible grain and slightly burnt edges, completely blank, no mark, seen straight from the front", '1:1', None),
 '04-stamp': ("the wooden-handled brass branding stamp from this image, alone, tilted, round head facing down-left", '1:1', '04'),
 '05-ticket': ("a wide thick cream lottery ticket card with a thin gold embossed border, a striped red-and-cream header band, and a large empty area, completely blank, no printing", '16:9', None),
 '05-coin': ("one gold coin seen straight on, embossed rim, a small star in the centre", '1:1', None),
 '06-back': ("one playing card seen straight from the front, back side: deep dark-brown and black with a fine thin gold line pattern of circles and a small gold paw print in the centre, rounded corners, cream border", '2:3', None),
 '06-mid': ("one playing card seen straight from the front, back side: warm caramel-brown leopard-spot pattern drawn with fine gold lines and a small gold paw print in the centre, rounded corners, cream border", '2:3', None),
 '06-light': ("one playing card seen straight from the front, back side: pale cream and soft sand colour with a faint fine gold line pattern of circles and a small gold paw print in the centre, rounded corners, cream border", '2:3', None),
 '03-velvet': ("one square swatch of deep crimson velvet with a soft sheen", '1:1', None),
 '03-thorn': ("one square swatch of pale green felt covered with small thorny burrs", '1:1', None),
 '07-on': ("a small brass bowl on three tiny legs with a warm orange flame burning in it, no glow halo around it", '1:1', None),
 '07-off': ("a small brass bowl on three tiny legs, cold and dark, empty, a thin wisp of smoke", '1:1', None),
 '08-pot': ("the terracotta flower pot with dark soil and a small green sprout from this image, alone, no watering can", '3:4', '08'),
 '08-can': ("the brass watering can from this image, alone, tilted as if pouring", '1:1', '08'),
 '09-reg': ("the ornate brass cash register from this image, alone, its paper slot on top empty, no paper receipt", '4:3', '09'),
 '10-board': ("the cork board from this image with many small pinned blank cream notes, alone, seen straight from the front", '4:3', '10'),
 '11-door': ("the green front door with a warm glowing window and the brass bell hanging beside it, from this image, alone, seen straight from the front", '3:4', '11'),
 '12-flask': ("the round-bottom glass flask on its brass stand from this image, alone, filled with warm glowing peach liquid and bubbles", '3:4', '12'),
 '12-empty': ("the round-bottom glass flask on its brass stand from this image, alone, completely empty and clear", '3:4', '12'),
 '13-stone': ("the rounded stone slab from this image, alone, seen straight from the front, its face blank and smooth", '3:4', '13'),
 '14-gate': ("a small classical stone portal with two columns and a triangular pediment and tall open wooden double doors with warm light inside, the whole portal fully visible, straight front view, no stairs", '1:1', None),
 '15-fire': ("the small campfire of stacked birch logs from this image, burning brightly with warm flames and sparks, alone, no blanket, no matchbox", '4:3', '15'),
 '15-box': ("an open cardboard matchbox with a few matches, seen from above", '4:3', None),
 '16-badge': ("a round enamel pin badge with a gold rim and a plain cream enamel centre, completely blank centre, seen straight from the front", '1:1', None),
 '17-kettle': ("the red enamel whistling kettle on a small gas burner from this image, alone, with a short puff of steam close to the spout, steam well inside the frame", '1:1', '17'),
 '18-closed': ("a closed cardboard box tied with twine, seen from the front and slightly above", '4:3', None),
 '18-open': ("the same kind of cardboard box opened, flaps folded out, empty inside, seen from the front and slightly above", '4:3', None),
 '19-tree': ("a small green cardboard pine-tree car air freshener hanging on a short string, seen straight from the front", '3:4', None),
 '21-blue': ("a glass bottle with deep blue liquid and a cork, plain cream paper label without any writing", '3:4', None),
 '21-wine': ("a glass bottle with deep wine-red liquid and a cork, plain cream paper label without any writing", '3:4', None),
 '21-shaker': ("the silver cocktail shaker from this image, alone, upright", '3:4', '21'),
 '21-glass': ("a crystal coupe cocktail glass filled with a peach-coloured drink", '3:4', None),
 '23-badge': ("an empty conference badge holder: a clear plastic sleeve with a brass top clip on a dark grey lanyard, empty inside", '3:4', None),
 '25-book': ("one thick old hardcover book standing upright, brown leather, front view", '3:4', None),
 '25-game': ("one board game box standing upright, dark blue, front view, no text", '3:4', None),
 '25-film': ("one round metal film reel can standing on its edge, front view", '3:4', None),
 '26-cookie': ("a golden fortune cookie broken in two halves", '4:3', None),
 '31-capsule': ("a round plastic toy capsule opened into two halves, one half coral-orange and one half cream, seen slightly from the side", '4:3', None),
 '34-jar': ("the glass jar of dark berry jam with a lilac cloth lid tied with string from this image, alone, with a plain blank cream paper label", '3:4', '34'),
 '34-empty': ("an empty clean glass jar without a lid", '3:4', None),
 '35-book': ("the thick purple cloth-bound book from this image, alone, seen straight from the front, completely blank cover with a thin gold border", '3:4', '35'),
 '36-box': ("the red wall-mounted letterbox from this image, alone, straight front view, its brass plate blank", '3:4', '36'),
 '37-env': ("a kraft paper envelope with a red wax seal and a small postage stamp, seen straight from the front, blank, no writing", '4:3', None),
 '41-clap': ("a black-and-white striped film clapperboard, slightly open, its slate a blank black board, straight front view", '4:3', None),
 '42-wallet': ("a closed brown leather wallet with stitched edges and a small brass clasp, straight front view", '4:3', None),
}
def key(k): return 'magenta' if k.split('-')[0] in ('08', '09', '10', '11', '12', '14', '19') or k in ('03-silk', '01-flame') else 'green'
def run(k):
    desc, ar, src = P[k]
    raw = os.path.join(HERE, 'parts', 'raw', k + '.png'); out = os.path.join(HERE, 'parts', k + '.png')
    os.makedirs(os.path.dirname(raw), exist_ok=True)
    kc = key(k); st = STYLE.replace('{K}', 'pure magenta (#FF00FF)' if kc == 'magenta' else 'pure green (#00FF00)')
    if src:
        prompt = f"Take {desc}. Draw only that item, the exact same design, materials and colors, alone. Remove the character and everything else completely, including hands and feet. {st}"
        args = [PY, GEN, prompt, '-o', raw, '--aspect-ratio', ar, '--size', '2K', '--input', os.path.join(HERE, 'stick', 'raw', f'card{src}.png')]
    else:
        args = [PY, GEN, f"{desc}. {st}", '-o', raw, '--aspect-ratio', ar, '--size', '2K']
    for _ in range(3):
        r = subprocess.run(args, capture_output=True, text=True)
        if r.returncode == 0: break
        if '402' in r.stderr + r.stdout: return k, 'FAIL кредиты'
    else: return k, 'FAIL'
    subprocess.run(['python3', os.path.join(HERE, 'key.py'), raw, out, kc])
    return k, 'ok'
if __name__ == '__main__':
    ks = sys.argv[1:] or [k for k in P if not os.path.exists(os.path.join(HERE, 'parts', k + '.png'))]
    with ThreadPoolExecutor(max_workers=6) as ex:
        for r in ex.map(run, ks): print(*r, flush=True)
