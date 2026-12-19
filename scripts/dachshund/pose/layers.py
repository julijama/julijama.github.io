# Step 5: split the dressed dachshund into layers so he can change pose (usage: DOG_WORK=<workdir> python -I layers.py):
#   tail (pivots at the rump), raised far front leg (sleeve + paw), the body with the chest rebuilt
#   behind that leg, and a standing far front leg (a darker copy of the near one) for "all four paws".
import numpy as np
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

alpha, F, a_sh, SC = load()
from brow import fix_far_brow
F = fix_far_brow(F, alpha)
from oklab import rgb_to_oklab, to_lch
srgb = lin_to_srgb(F)
L_ok, C_ok, h_ok = to_lch(rgb_to_oklab(srgb))
dog = (F * alpha[..., None], alpha)

# ---------------------------------------------------------------- tail
TAIL = [(15, 360), (120, 360), (160, 470), (210, 535), (250, 565), (266, 580),   # outside, over the top
        (262, 585), (248, 590), (235, 600), (222, 612), (212, 625), (204, 638),        # the rump's own outline,
        (196, 650), (188, 662),                                                           # which overlaps the tail
        (150, 690), (60, 600), (12, 470)]
tail_m = poly(TAIL)
# feather only along the junction, not the silhouette: blur the mask, keep it hard where the dog ends anyway
tail_soft = np.maximum(ndi.gaussian_filter(tail_m, 1.2), tail_m * (alpha < 0.999))
# the tail layer also carries a little of the rump around its root, so the root stays covered when the
# tail turns; but only well inside the body (never near its outline, where it would show)
body_only = (alpha > 0.5) & (tail_m < 0.5)
from_bg = ndi.distance_transform_edt(alpha > 0.5)          # distance to the background (the tail counts as dog)
near_root = ndi.distance_transform_edt(tail_m < 0.5) < 45
tail_ext = np.clip(tail_m + (body_only & near_root & (from_bg >= 14)), 0, 1)
L_tail = (F * (alpha * tail_ext)[..., None], alpha * tail_ext)

# ---------------------------------------------------------------- raised far front leg
# The chest's outline where the leg comes out of it (hidden in the render, so drawn here).
right_of_chest = poly([(1066, 700), (1070, 735), (1073, 760), (1071, 790), (1065, 815), (1055, 838), (1042, 856),
                       (1028, 864), (1010, 935), (1200, 935), (1200, 700)])
right_of_chest *= (yy >= 735)  # above the sleeve the chest edge is real
# the cuff band (same curve the pullover script used) and the tan paw with its dark toes
from scipy.interpolate import PchipInterpolator
cpts = np.array([(1015, 798), (1022, 795), (1045, 781), (1070, 774), (1095, 775), (1118, 782), (1140, 794)], float)
cuf2 = PchipInterpolator(cpts[:, 0], cpts[:, 1], extrapolate=True)
cuff = (xx >= 1024) & (xx <= 1150) & (np.abs(yy - cuf2(np.clip(xx, 1015, 1140))) <= 15)
paw = (xx > 1024) & (yy > 772) & (yy < 940) & (alpha > 0.02) & ((L_ok > 0.36) | (C_ok > 0.06) & (h_ok > 40) & (h_ok < 95))
paw = ndi.binary_closing(paw, iterations=3)
paw = ndi.binary_fill_holes(paw | cuff)
paw = ndi.binary_dilation(paw, iterations=2) & (xx > 1022)
rleg = np.clip(np.maximum(right_of_chest, ndi.gaussian_filter(paw.astype(float), 0.8)), 0, 1)
L_rleg = (F * (alpha * rleg)[..., None], alpha * rleg)

# the chest behind it. In the render the paw also shades the chest, so the whole front of the chest
# (x > 975) is rebuilt: knit detail (colour / local average) from the render where it is visible and
# from 48 px to the left under the paw, times a shading extrapolated from the chest further left,
# darkening towards the new outline.
CHEST = [(1066, 700), (1070, 735), (1073, 760), (1071, 790), (1065, 815), (1055, 838), (1042, 855), (1030, 861), (1018, 861)]
CH_IN = poly(CHEST + [(1000, 862), (985, 859), (960, 866), (940, 700)])
def normconv(img, w, sig):
    den = ndi.gaussian_filter(w.astype(float), sig)
    return np.stack([ndi.gaussian_filter(img[..., k] * w, sig) for k in range(3)], -1) / np.maximum(den, 1e-6)[..., None]
vis = (alpha > 0.995) & (rleg < 0.01) & (L_ok < 0.45) & (xx > 880) & (yy > 640) & (yy < 880)
tex = F / np.maximum(normconv(F, vis, 4), 1e-4)
tex_s = np.roll(tex, 48, axis=1)
vis_s = np.roll(vis, 48, axis=1)
tex = np.where(vis[..., None], tex, np.where(vis_s[..., None], tex_s, 1.0))
tex = np.clip(tex, 0.6, 1.5)
known = vis & ((xx < 975) | (yy < 728))
den16 = ndi.gaussian_filter(known.astype(float), 16)
shade = normconv(F, known, 16)
shade40 = normconv(F, known, 40)
wsh = np.clip(den16 / 0.05, 0, 1)[..., None]
shade = shade * wsh + shade40 * (1 - wsh)
edge = ndi.distance_transform_edt(CH_IN > 0.5)
rim = 1 - 0.30 * np.exp(-edge / 8.0)
F_rec = shade * tex * rim[..., None]
t = np.clip((xx - 975) / 18, 0, 1); w = (t * t * (3 - 2 * t)) * (yy > 728) * (yy < 880)
keep = 1 - rleg
base_a = alpha * keep
F_body = F * (1 - w[..., None]) + F_rec * w[..., None]
hole = CH_IN * (xx >= 1018) * (1 - base_a)
L_base = (F_body * base_a[..., None] + F_rec * hole[..., None], np.clip(base_a + hole, 0, 1))

# ---------------------------------------------------------------- standing far front leg
LEG = [(772, 925), (776, 985), (792, 1010), (796, 1060), (806, 1095), (840, 1110), (900, 1108), (950, 1098),
       (972, 1060), (958, 1035), (925, 1018), (890, 1000), (888, 975), (893, 900), (896, 858), (860, 880), (820, 905)]
leg_m = poly(LEG)
DX, DY = 158, -44
L_leg = (F * (alpha * leg_m)[..., None], alpha * leg_m)
L_far = warp(L_leg, np.array([[1, 0, DX], [0, 1, DY]], float))
# farther away and under the chest: darker, a little cooler, with occlusion at the top
p, a = L_far
occl = 1 - 0.45 * np.clip(1 - (yy - 860) / 70, 0, 1)
p = p * (0.74 * occl)[..., None]
L_far = (p, a)

np.savez_compressed(os.path.join(WORK, "layers.npz"),
                    tail_p=L_tail[0].astype(np.float32), tail_a=L_tail[1].astype(np.float32),
                    tail_m=tail_soft.astype(np.float32),
                    rleg_p=L_rleg[0].astype(np.float32), rleg_a=L_rleg[1].astype(np.float32),
                    base_p=L_base[0].astype(np.float32), base_a=L_base[1].astype(np.float32),
                    far_p=L_far[0].astype(np.float32), far_a=L_far[1].astype(np.float32),
                    a_sh=a_sh.astype(np.float32), SC=SC)

# check: the layers put back together give the dressed dog again (up to the rebuilt chest under the paw)
body_noTail = (L_base[0] * (1 - tail_soft)[..., None], L_base[1] * (1 - tail_soft))
orig = over(L_rleg, over(body_noTail, L_tail))
diff = np.abs(unpremul(orig)[0] * orig[1][..., None] - F * alpha[..., None]).max()
print("layers written; recomposed vs dressed dog, max premultiplied difference:", round(float(diff), 4))
