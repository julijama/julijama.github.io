# Step 2: cut the dog out of its flat cream background (usage: python -I matte.py <source.png> <workdir>).
# Output: alpha (dog coverage), F (un-mixed dog colour, linear RGB), shadow strength of the ground shadow.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from oklab import rgb_to_oklab, to_lch, srgb_to_lin
SRC, OUT = sys.argv[1], sys.argv[2]
rgb = np.asarray(Image.open(SRC).convert("RGB")).astype(float)
lin = srgb_to_lin(rgb)
lab = rgb_to_oklab(rgb); L, C, h = to_lch(lab)
B = srgb_to_lin(np.array([252, 246, 232.]))
W = np.array([0.2126, 0.7152, 0.0722])
Y = lin @ W; YB = B @ W
# background or ground shadow: cream hue, low chroma, light
bgish = (h > 62) & (h < 125) & (C < 0.055) & (L > 0.62)
print("darkest bg/shadow L:", L[bgish].min().round(3))
S = np.clip(Y / YB, 0, 1.05)
# fill the shadow level under the dog from the surrounding background
wgt = ndi.binary_erosion(bgish, iterations=2).astype(float)
num = ndi.gaussian_filter(S * wgt, 10); den = ndi.gaussian_filter(wgt, 10)
S_fill = np.where(wgt > 0, S, num / np.maximum(den, 1e-6))
S_fill = np.where(den < 1e-4, 0.85, S_fill)
Bs = S_fill[..., None] * B  # local (shadowed) background colour
labBs = rgb_to_oklab(np.clip(Bs, 0, 1) ** (1/2.2) * 255)  # approx, only used for a distance
dE = np.linalg.norm(lab - labBs, axis=-1)
fg_def = ndi.binary_erosion(dE > 0.16, iterations=2)
fg_def = ndi.binary_opening(fg_def, iterations=1)
bg_def = ndi.binary_erosion(dE < 0.02, iterations=1) & bgish
unknown = ~fg_def & ~bg_def
# estimate the dog colour near edges from nearby certain dog pixels
fw = fg_def.astype(float)
Fest = np.stack([ndi.gaussian_filter(lin[..., k] * fw, 3) for k in range(3)], -1) / np.maximum(ndi.gaussian_filter(fw, 3), 1e-6)[..., None]
# fall back further out
Fest2 = np.stack([ndi.gaussian_filter(lin[..., k] * fw, 8) for k in range(3)], -1) / np.maximum(ndi.gaussian_filter(fw, 8), 1e-6)[..., None]
den3 = ndi.gaussian_filter(fw, 3)
Fest = np.where((den3 > 0.02)[..., None], Fest, Fest2)
d = Fest - Bs
alpha_u = np.clip(np.sum((lin - Bs) * d, -1) / np.maximum(np.sum(d * d, -1), 1e-6), 0, 1)
alpha = np.where(fg_def, 1.0, np.where(bg_def, 0.0, alpha_u))
# kill isolated specks far from the dog
core = ndi.binary_dilation(fg_def, iterations=6)
alpha = np.where(core, alpha, 0.0)
# un-mix the foreground colour at the edges
F = np.where(fg_def[..., None], lin, Fest)
a3 = alpha[..., None]
Fu = (lin - (1 - a3) * Bs) / np.maximum(a3, 1e-3)
ok = (alpha > 0.15) & unknown
F = np.where(ok[..., None], np.clip(Fu, 0, 1), F)
# the ground shadow, as a warm dark colour over the page
SC = srgb_to_lin(np.array([92, 62, 34.]))
YSC = SC @ W
a_sh = np.clip((YB - S_fill * YB) / (YB - YSC), 0, 1)
print("alpha coverage", (alpha > 0.5).sum(), "unknown px", unknown.sum(), "max shadow", a_sh.max().round(3))
np.savez_compressed(OUT + "/matte.npz", alpha=alpha.astype(np.float32), F=F.astype(np.float32), a_sh=a_sh.astype(np.float32), SC=SC)
