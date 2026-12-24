"""Planche contact : python sheet.py <motif> <sortie> [colonnes] [largeur] [hauteur]"""
import sys, glob
from PIL import Image
pat, out, c, w, h = sys.argv[1], sys.argv[2], *(int(x) for x in (sys.argv[3:] + ['5', '300', '375'][len(sys.argv) - 3:]))
f = sorted(glob.glob(pat)); im = Image.new('RGB', (c * w, -(-len(f) // c) * h), 'white')
for i, p in enumerate(f): im.paste(Image.open(p).convert('RGB').resize((w, h)), (i % c * w, i // c * h)); print(i, p)
im.save(out)
