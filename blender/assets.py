"""Prépare public/ : photos en deux tailles et modèles compressés. python blender/assets.py [images|models]"""
import sys, glob, os, subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); pub = os.path.join(here, '..', 'public'); what = sys.argv[1:] or ['images', 'models']
if 'images' in what:
    for f in glob.glob(os.path.join(here, 'out', 'final', '*.webp')):
        n = os.path.basename(f)[:-5]; im = Image.open(f).convert('RGB')
        if im.width == 1920: n = 'scene-' + n
        im.save(f'{pub}/images/{n}.webp', quality=84, method=6)
        im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(f'{pub}/images/{n}-s.webp', quality=80, method=6)
if 'models' in what:
    def go(f):
        out = os.path.join(pub, 'models', os.path.basename(f))
        r = subprocess.run(f'npx --no-install gltf-transform optimize "{f}" "{out}" --compress meshopt --texture-compress webp --texture-size 512 --palette false --simplify false', shell=True, capture_output=True, text=True, encoding='utf8')
        return os.path.basename(f), os.path.getsize(f) // 1024, os.path.getsize(out) // 1024 if r.returncode == 0 else r.stderr[-300:]
    with ThreadPoolExecutor(3) as ex:
        for r in ex.map(go, glob.glob(os.path.join(here, 'out', '*.glb'))): print(*r)
