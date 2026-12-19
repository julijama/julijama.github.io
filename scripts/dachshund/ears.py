# Step 3b: give the dachshund longer ears. Each ear is stretched downwards (the tip keeps its round
# shape) and the near ear casts a soft shadow on the pullover where it now hangs lower. The far ear
# hangs behind his face: only its free part below the chin is stretched, and the face is drawn back
# over it, so the longer ear never covers his cheek or chin (an earlier version stretched it from
# eye level and laid it over the muzzle, with a torn-looking tan edge).
# usage: python -I ears.py <workdir> [near_px far_px]   (reads dog_sweater.npz, writes dog_final.npz)
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

WORK = sys.argv[1]
NEAR = float(sys.argv[2]) if len(sys.argv) > 2 else 90.0  # how much longer the near (left) ear gets, in px
FAR = float(sys.argv[3]) if len(sys.argv) > 3 else 75.0  # and the far (right) ear
d = np.load(WORK + "/dog_sweater.npz")
alpha, F, a_sh, SC = d["alpha"].astype(float), d["F"].astype(float), d["a_sh"], d["SC"]
H, W = alpha.shape


def poly(pts):
    im = Image.new("L", (W, H), 0)
    ImageDraw.Draw(im).polygon([tuple(p) for p in pts], fill=255)
    return np.asarray(im) / 255.0


# The near ear hangs in front of the shoulder (same outline the pullover tucks behind).
EAR_NEAR = [(540, 330), (560, 520), (600, 540), (640, 552), (668, 572), (684, 594), (695, 603), (710, 610), (725, 616),
            (740, 619.5), (755, 620), (767, 618), (780, 614), (792, 608), (803, 600), (813, 590), (821, 578), (827, 565),
            (830, 552), (831, 540), (832, 520), (831, 500), (827, 486), (822, 470), (812, 446), (804, 430), (786, 330)]
# The far ear hangs behind the face. Its inner edge follows the outline of the head, the muzzle and
# the chin (the face is in front of it) down to the chin, then the ear's own free edge below it.
EAR_FAR = [(1062, 170), (1100, 150), (1160, 200), (1198, 300), (1200, 430), (1190, 505), (1160, 532), (1120, 538),
           (1102, 528), (1090, 510), (1080, 490), (1070, 466), (1064, 448), (1068, 442), (1080, 434), (1090, 424),
           (1097, 412), (1101, 400), (1102, 380), (1099, 362), (1093, 342), (1082, 320), (1074, 300), (1068, 270),
           (1062, 230), (1058, 190)]
FAR_FROM, FAR_TIP = 440, 540  # the far ear stretches only below his chin (y 440), down to its tip


def stretch(mask, y_attach, y_tip, delta):
    """The masked layer with rows pulled down: nothing moves above y_attach, the tip moves by delta,
    and the stretch in between eases in and out (smoothstep), so the outline has no kinks."""
    ys = np.arange(H, dtype=float)
    t = np.clip((ys - y_attach) / (y_tip - y_attach), 0, 1)
    fwd = ys + delta * t * t * (3 - 2 * t)
    src = np.interp(ys, fwd, ys)  # the inverse map (fwd is increasing)
    y0 = np.floor(src).astype(int)
    y1 = np.minimum(y0 + 1, H - 1)
    w = (src - y0)[:, None]
    m = ndi.gaussian_filter(mask, 0.8)
    a = alpha * m
    p = F * a[..., None]
    out_a = a[y0] * (1 - w) + a[y1] * w
    out_p = p[y0] * (1 - w[..., None]) + p[y1] * w[..., None]
    return out_p, out_a


def over(top_p, top_a, p, a):
    return top_p + p * (1 - top_a)[..., None], top_a + a * (1 - top_a)


P, A = F * alpha[..., None], alpha.copy()

# near ear: a soft shadow on the pullover under its new outline, then the ear itself
near_p, near_a = stretch(poly(EAR_NEAR), 330, 622, NEAR)
shadow = ndi.gaussian_filter(ndi.shift(near_a, (9, 6), order=1), 6) * (1 - near_a)
P *= (1 - 0.42 * np.clip(shadow, 0, 1) * (alpha > 0.5))[..., None]
P, A = over(near_p, near_a, P, A)

# far ear: the stretched ear, then everything that isn't the far ear (his face, neck, pullover) back
# in front of it
far = poly(EAR_FAR)
far_p, far_a = stretch(far, FAR_FROM, FAR_TIP, FAR)
front = 1 - ndi.gaussian_filter(far, 0.8)
front_p, front_a = P * front[..., None], A * front
P, A = over(far_p, far_a, P, A)
P, A = over(front_p, front_a, P, A)

F_out = np.where(A[..., None] > 1e-4, P / np.maximum(A, 1e-4)[..., None], F)
np.savez_compressed(WORK + "/dog_final.npz", alpha=A.astype(np.float32), F=np.clip(F_out, 0, 1).astype(np.float32), a_sh=a_sh, SC=SC)
print(f"ears longer by {NEAR:.0f} px (near) and {FAR:.0f} px (far)")
