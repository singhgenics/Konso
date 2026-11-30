#!/usr/bin/env python3
"""Turn a dish's two clips (vraw/<id>-a.mp4 burst, vraw/<id>-b.mp4 landing) into scroll frames.
usage: python3 src/v3/frames.py <id> [<id> ...]    then it rewrites assets/v3/film/manifest.js from every meta.json
Desktop frames: 1280 wide webp. Phone frames: every second frame, the right 62% of the frame (where the food is), 640 wide.
Each frame's background colour is read from the left edge so the stage can fill around the picture."""
import json, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
OUT = HERE.parent.parent / 'assets' / 'v3' / 'film'
FPS, CROP = 24, 0.38   # every source frame (Veo clips are 24 fps); the page blends between them

def extract(mp4, d):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(mp4), '-vf', f'fps={FPS},hqdn3d=0:0:2.5:2.5', str(d / '%03d.png')], check=True)   # light temporal denoise: no shimmer when scrubbed
    return sorted(d.glob('*.png'))

def build(id_):
    a, b = HERE / 'vraw' / f'{id_}-a.mp4', HERE / 'vraw' / f'{id_}-b.mp4'
    with tempfile.TemporaryDirectory() as t:
        t = Path(t); (t / 'a').mkdir(); (t / 'b').mkdir()
        fa, fb = extract(a, t / 'a'), extract(b, t / 'b')
        frames = fa + fb[1:]                       # the landing clip starts on the burst clip's last frame
        out = OUT / id_; (out / 'd').mkdir(parents=True, exist_ok=True); (out / 'm').mkdir(parents=True, exist_ok=True)
        for old in list((out / 'd').glob('*.webp')) + list((out / 'm').glob('*.webp')): old.unlink()
        bg = []
        mi = 0
        for i, f in enumerate(frames, 1):
            im = Image.open(f).convert('RGB'); im = im.crop((0, 8, im.width, im.height - 8)); W, H = im.size   # Veo clips carry black rows at top and bottom
            patch = im.crop((int(W * .01), int(H * .35), int(W * .04), int(H * .65))).resize((1, 1), Image.LANCZOS).getpixel((0, 0))
            bg.append('#%02x%02x%02x' % patch)
            d = im.resize((1280, round(1280 * H / W)), Image.LANCZOS); d.save(out / 'd' / f'{i:03d}.webp', quality=64, method=6)
            if (i - 1) % 2 == 0:   # phones: every second frame (the page blends the gaps), 640 wide
                mi += 1; m = im.crop((int(W * CROP), 0, W, H)); m = m.resize((640, round(640 * m.height / m.width)), Image.LANCZOS); m.save(out / 'm' / f'{mi:03d}.webp', quality=58, method=6)
        meta = {'dir': f'assets/v3/film/{id_}', 'n': len(frames), 'b': len(fa) - 1, 'dw': d.width, 'dh': d.height, 'mw': m.width, 'mh': m.height, 'nm': mi, 'bm': (len(fa) - 1) // 2, 'crop': CROP, 'bg': bg}
        (out / 'meta.json').write_text(json.dumps(meta))
        size = sum(p.stat().st_size for p in out.rglob('*.webp'))
        print(f'{id_}: {len(frames)} frames, burst ends at {len(fa) - 1}, {size / 1e6:.1f} MB')

def manifest():
    film = {p.parent.name: json.loads(p.read_text()) for p in sorted(OUT.glob('*/meta.json'))}
    (OUT / 'manifest.js').write_text('window.FILM=' + json.dumps(film, separators=(',', ':')) + ';\n')

if __name__ == '__main__':
    for i in sys.argv[1:]: build(i)
    manifest()
