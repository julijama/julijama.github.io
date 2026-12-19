# Move the far (right) tan eyebrow spot: in the render it runs up into the outline of the head through
# a thin streak, so it reads as out of place. The spot and the streak are painted over with the
# surrounding fur, and the round part of the spot goes back a little lower and to the right, above
# the far eye.
import numpy as np
from scipy import ndimage as ndi
from oklab import lin_to_srgb, rgb_to_oklab, to_lch

BOX = (930, 140, 1010, 222)       # x0, y0, x1, y1 around the spot and its streak (source pixels)
MOVE = (14, 9)                    # where the round part of the spot goes


def fix_far_brow(F, alpha):
    H, W = alpha.shape
    yy, xx = np.mgrid[0:H, 0:W]
    x0, y0, x1, y1 = BOX
    box = (xx >= x0) & (xx < x1) & (yy >= y0) & (yy < y1)
    L, C, h = to_lch(rgb_to_oklab(lin_to_srgb(F)))
    tan = box & (alpha > 0.9) & (L > 0.6) & (C > 0.095) & (h > 45) & (h < 75)
    tan = ndi.binary_opening(tan, iterations=1)
    lab, n = ndi.label(tan)
    sizes = ndi.sum(tan, lab, range(1, n + 1))
    spot = lab == (np.argmax(sizes) + 1) if n else tan
    spot = ndi.binary_fill_holes(ndi.binary_closing(spot, iterations=2))
    hole = ndi.binary_dilation(spot, iterations=2)
    # 1. paint the spot out: fur colour from around it, fur grain from the forehead to its left
    def normconv(img, w, s):
        den = ndi.gaussian_filter(w.astype(float), s)
        return np.stack([ndi.gaussian_filter(img[..., k] * w, s) for k in range(3)], -1) / np.maximum(den, 1e-6)[..., None]
    wide = (alpha > 0.6) & (C < 0.09) & ~hole & (yy > 120) & (yy < 260) & (xx > 880) & (xx < 1040)
    shade = normconv(F, wide, 3.5)
    low = normconv(F, wide, 3)
    grain = np.clip(F / np.maximum(low, 1e-4), 0.75, 1.3)
    grain_src = np.roll(grain, (6, 46), axis=(0, 1))  # fur 46 px to the left, 6 px up
    filled = shade * grain_src
    soft = ndi.gaussian_filter(hole.astype(float), 1.5)
    F2 = F * (1 - soft[..., None]) + filled * soft[..., None]
    # 2. the round part of the spot (not the streak above it), back in a little lower and to the right
    round_part = spot & (yy >= 170)
    # round off its top (where the streak joined it): close the notch and fill it with the spot's own fur
    disk = np.hypot(*np.mgrid[-7:8, -7:8]) <= 7
    rounded = ndi.binary_closing(np.pad(round_part, 10), structure=disk)[10:-10, 10:-10] | round_part
    notch = rounded & ~round_part
    F = F.copy()
    F[notch] = np.roll(F, -9, axis=0)[notch]
    m = ndi.gaussian_filter(rounded.astype(float), 1.2)
    dx, dy = MOVE
    m_s = ndi.shift(m, (dy, dx), order=1)
    F_s = np.stack([ndi.shift(F[..., k], (dy, dx), order=1) for k in range(3)], -1)
    F3 = F2 * (1 - m_s[..., None]) + F_s * m_s[..., None]
    print(f"far brow: {int(spot.sum())} px spot, painted out {int(hole.sum())} px, moved by {MOVE}")
    return F3
