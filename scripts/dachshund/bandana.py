# Step 1: find the coral bandana (by colour, near the neck) so the pullover can replace it.
# usage: python -I bandana.py <source.png> <workdir>
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from oklab import rgb_to_oklab, to_lch
SRC, OUT = sys.argv[1], sys.argv[2]
rgb = np.asarray(Image.open(SRC).convert("RGB")).astype(float)
lab = rgb_to_oklab(rgb); L, C, h = to_lch(lab)
bg = rgb_to_oklab(np.array([252, 246, 232.]))
dE = np.linalg.norm(lab - bg, axis=-1)
# bandana score
band = np.clip((44 - h) / 5, 0, 1) * np.clip((C - 0.08) / 0.04, 0, 1)
box = np.zeros_like(band, bool); box[520:800, 720:1080] = True
band = band * box
bm = band > 0.5
bm = ndi.binary_closing(bm, iterations=3)
bm = ndi.binary_fill_holes(bm)
lab_, n = ndi.label(bm); sizes = ndi.sum(bm, lab_, range(1, n + 1))
bm = lab_ == (np.argmax(sizes) + 1)
np.save(OUT + "/bandana.npy", bm)
print("bandana px:", int(bm.sum()))
