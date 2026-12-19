# Step 4: check the result and write the web images (RGBA WebP), the round head, and an RGBA master.
# usage: python -I export.py <workdir> <outdir>
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from oklab import lin_to_srgb, rgb_to_oklab, to_lch
WORK, OUTDIR = sys.argv[1], sys.argv[2]
d = np.load(WORK + ("/dog_final.npz" if os.path.exists(WORK + "/dog_final.npz") else "/dog_sweater.npz"))
alpha, F, a_sh, SC = d["alpha"], d["F"], d["a_sh"], d["SC"]
H, W = alpha.shape
# any bandana colour left on the dog?
srgb = lin_to_srgb(F)
L, C, h = to_lch(rgb_to_oklab(srgb))
coral = (alpha > 0.3) & (h < 44) & (C > 0.1) & (L > 0.5)
ys, xs = np.nonzero(coral)
print("coral px on the dog:", coral.sum(), (xs.min(), ys.min(), xs.max(), ys.max()) if coral.any() else "")
# keep the ground shadow close to the feet so the picture crops tight
dog = alpha > 0.5
feet_y = np.nonzero(dog.any(1))[0].max()
yy, xx = np.mgrid[0:H, 0:W]
near = ndi.distance_transform_edt(~dog)
a_sh = a_sh * np.clip(1 - (near - 26) / 40, 0, 1) * (yy > 880)
a_sh = np.where(a_sh < 0.02, 0, a_sh)
# premultiplied "dog over shadow"
A = alpha + a_sh * (1 - alpha)
col = (F * alpha[..., None] + SC * (a_sh * (1 - alpha))[..., None]) / np.maximum(A, 1e-6)[..., None]
rgba = np.dstack([lin_to_srgb(col), A * 255]).round().clip(0, 255).astype(np.uint8)
ys, xs = np.nonzero(A > 0.01)
pad = 3
box = (max(xs.min() - pad, 0), max(ys.min() - pad, 0), min(xs.max() + pad + 1, W), min(ys.max() + pad + 1, H))
im = Image.fromarray(rgba, "RGBA").crop(box)
print("crop box", box, "size", im.size, "aspect", round(im.width / im.height, 4))
os.makedirs(OUTDIR, exist_ok=True)
im.save(OUTDIR + "/dachshund-master.png", optimize=True)
for w in (320, 640):
    r = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    r.save(OUTDIR + f"/dachshund-{w}.webp", quality=88, alpha_quality=100, method=6)
    print(w, r.size, os.path.getsize(OUTDIR + f"/dachshund-{w}.webp"), "bytes")
# head and ears, square, for the round avatars (footer, tour guide)
head = im.crop((640, 0, 1143, 503))
for s_ in (96, 192):
    head.resize((s_, s_), Image.LANCZOS).save(OUTDIR + f"/dachshund-head-{s_}.webp", quality=90, alpha_quality=100, method=6)
