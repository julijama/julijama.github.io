# Step 7: write the pose images for the site: RGBA WebP at 640 and 320 px wide (and the round head for the
# avatars), plus PNG masters. Usage: DOG_WORK=<workdir> python -I export_poses.py public/images design/dachshund/poses
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import poses as P

OUTW = sys.argv[1].rstrip("/") + "/"
MAST = sys.argv[2].rstrip("/") + "/"
os.makedirs(OUTW, exist_ok=True); os.makedirs(MAST, exist_ok=True)
SC = P.SC
BOX = (47, 141, 1190, 1135)          # the standard dog's crop (dachshund-640.webp)
BOXD = (47, 141, 1345, 1135)         # detective: room for the glass on the right


def to_rgba(L, shadow=None):
    p, a = L
    if shadow is not None:
        p, a = over((p, a), (SC * shadow[..., None], shadow))
    col = np.where(a[..., None] > 1e-5, p / np.maximum(a, 1e-5)[..., None], 0)
    return np.dstack([lin_to_srgb(col), a * 255]).round().clip(0, 255).astype(np.uint8)


def save(name, L, box, shadow=None, widths=(320, 640)):
    rgba = to_rgba(L, shadow)
    H_, W_ = rgba.shape[:2]
    if box[2] > W_:  # pad
        pad = np.zeros((H_, box[2] - W_, 4), np.uint8); rgba = np.concatenate([rgba, pad], 1)
    im = Image.fromarray(rgba, "RGBA").crop(box)
    im.save(MAST + f"{name}.png", optimize=True)
    for w in widths:
        r = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        r.save(OUTW + f"{name}-{w}.webp", quality=88, alpha_quality=100, method=6)
    print(f"{name:28s} {im.size} -> " + ", ".join(f"{w}w {os.path.getsize(OUTW + f'{name}-{w}.webp') // 1024} KB" for w in widths))
    return im.size


def ground_shadow(L, strength=0.55, contact=0.5):
    """A soft floor shadow under whatever touches the floor, for poses the render has no shadow for."""
    a = L[1]
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]].astype(float)  # this pose's canvas (the sitting one is wider)
    floor = np.nonzero(a.any(1))[0].max()
    band = (a > 0.5) & (yy > floor - 40)
    cols = band.any(0)
    sh = np.zeros_like(a)
    # contact: blurred copy of the bottom 40 px, squashed onto the floor line
    c = ndi.gaussian_filter(band.astype(float), (5, 9))
    sh = np.maximum(sh, contact * c * (yy > floor - 30))
    # wide soft shadow under the whole body
    xs = np.nonzero(cols)[0]
    cx, w = (xs.min() + xs.max()) / 2, (xs.max() - xs.min()) / 2
    ell = np.exp(-(((xx - cx) / (w * 0.95)) ** 2 + ((yy - floor + 4) / 16) ** 2))
    sh = np.maximum(sh, strength * 0.45 * ell)
    return np.clip(sh, 0, 1) * (1 - a)


def trim_shadow(sh, a):
    """Keep the render's floor shadow close to the feet (as export.py does), so the picture crops tight
    and compresses well."""
    dog = a > 0.5
    near = ndi.distance_transform_edt(~dog)
    sh = sh * np.clip(1 - (near - 26) / 40, 0, 1) * (yy[:, :sh.shape[1]] > 880)
    return np.where(sh < 0.02, 0, sh)


a_sh = trim_shadow(P.a_sh, P.over(P.ORIG, P.TAIL_UP)[1])
def far_paw_shadow(L):
    """A soft contact shadow under the standing far front paw (the render has none: that paw was up)."""
    sh = np.zeros_like(L[1])
    cx, cy = 1045.0, 1058.0
    sh = 0.55 * np.exp(-(((xx - cx) / 62.0) ** 2 + ((yy - cy) / 9.0) ** 2))
    return sh * (1 - L[1])


body4 = P.level_back(over(P.BODY, P.FAR))      # all four paws, level back
stand4 = P.heal_join(over(body4, P.TAIL_UP))
sh4 = np.clip(a_sh + far_paw_shadow(stand4), 0, 1)
# the body layer of the wagging dog carries the healed join (the page puts the tail under it)
near = (stand4[1] > body4[1] + 1e-3) & (ndi.distance_transform_edt(P.poly(P.JOIN + P.JOIN[::-1], ss=1) < 0.5) < 10)
body4 = (np.where(near[..., None], stand4[0], body4[0]), np.where(near, stand4[1], body4[1]))
# 1. standing on all four paws: the default dog, and the same in two layers so the tail can wag
save("dachshund", stand4, BOX, shadow=sh4)
save("dachshund-wag-body", body4, BOX, shadow=sh4)
save("dachshund-wag-tail", P.TAIL_UP, BOX)
# the round head for avatars (footer, tour guide), from the same picture
rgba = to_rgba(stand4)
head = Image.fromarray(rgba, "RGBA").crop((BOX[0] + 640, BOX[1], BOX[0] + 1143, BOX[1] + 503))
for s_ in (96, 192):
    head.resize((s_, s_), Image.LANCZOS).save(OUTW + f"dachshund-head-{s_}.webp", quality=90, alpha_quality=100, method=6)
# 2. jumping for joy on all four paws (no floor shadow: the page draws one that shrinks as he jumps)
jump = P.head_tilt(body4, -4.0, -2.0)
save("dachshund-jump", jump, BOX)
# 3. worried, on all four paws (the problem picker, before a problem is picked)
W1 = np.load(P.OUT + "worried.npz")
save("dachshund-worried", (W1["p"].astype(float), W1["a"].astype(float)), BOX, shadow=sh4)
# 4. sitting (the home page hero), with a soft floor shadow
S1 = np.load(P.OUT + "sit.npz"); sit = (S1["p"].astype(float), S1["a"].astype(float))
shs = ground_shadow(sit)
ys, xs = np.nonzero((sit[1] > 0.01) | (shs > 0.02))
save("dachshund-sit", sit, (int(xs.min()) - 4, int(ys.min()) - 4, int(xs.max()) + 5, int(ys.max()) + 5), shadow=shs)
# 5. detective: base (dog + floor shadow), the glass, and the paw that holds it
D = np.load(P.OUT + "detective.npz")
base = (D["base_p"].astype(float), D["base_a"].astype(float))
shp = np.zeros_like(base[1]); shp[:, :a_sh.shape[1]] = a_sh
save("dachshund-detective", base, BOXD, shadow=shp)
save("dachshund-detective-glass", (D["mag_p"].astype(float), D["mag_a"].astype(float)), BOXD)
save("dachshund-detective-paw", (D["paw_p"].astype(float), D["paw_a"].astype(float)), BOXD)
print("glass centre (canvas px):", D["Cn"], " grip:", (1080 - BOXD[0], 845 - BOXD[1]), " box", BOXD)
print("tail root (canvas px):", (230 - BOX[0], 625 - BOX[1]))
