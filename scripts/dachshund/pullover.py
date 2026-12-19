# Step 3: take the bandana off the clay dachshund and knit him a dark burgundy pullover.
# usage: python -I pullover.py <source.png> <workdir> [--debug]
# Works on the cut-out from matte.py (alpha + un-mixed colour), so edges stay clean.
# Coordinates below are pixels of the 1254 x 1254 source image.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from scipy.interpolate import PchipInterpolator
from oklab import rgb_to_oklab, oklab_to_rgb, to_lch, from_lch, srgb_to_lin, lin_to_srgb

SRC, WORK = sys.argv[1], sys.argv[2]
DEBUG = "--debug" in sys.argv
rgb = np.asarray(Image.open(SRC).convert("RGB")).astype(float)
H, W_ = rgb.shape[:2]
m = np.load(WORK + "/matte.npz")
alpha, F, a_sh, SC = m["alpha"], m["F"], m["a_sh"], m["SC"]
bandana = np.load(WORK + "/bandana.npy")
lab = rgb_to_oklab(rgb); L, C, h = to_lch(lab)
yy, xx = np.mgrid[0:H, 0:W_].astype(float)
sil = alpha > 0.5


def curve(pts):
    p = np.array(pts, float)
    return PchipInterpolator(p[:, 0], p[:, 1], extrapolate=True)


def poly_mask(pts):
    im = Image.new("L", (W_, H), 0)
    ImageDraw.Draw(im).polygon([tuple(p) for p in pts], fill=255)
    return np.asarray(im) > 127


# ---------------------------------------------------------------- geometry
# Collar: a ribbed crew neck where the bandana sat, top edge just above the bandana's.
col_top = curve([(818, 553), (835, 555), (850, 563), (865, 573), (880, 579), (900, 584), (920, 589), (940, 593),
                 (960, 595), (980, 595), (1000, 593), (1010, 590), (1016, 584), (1020, 571), (1023, 552), (1026, 530)])
col_bot = curve([(818, 590), (850, 604), (880, 615), (910, 623), (940, 628), (970, 630), (1000, 628), (1025, 621),
                 (1045, 612), (1070, 604)])
COL_CX, COL_A, COL_N = 944.0, 126.0, 40  # ring centre / half-width in x, ribs over the visible half

# Hem: a ribbed band round the waist, just in front of the hind legs (bulges toward the tail:
# the body is turned a little toward us).
hem_x = curve([(520, 501), (560, 495), (600, 486), (650, 477), (700, 472), (750, 472), (800, 478), (850, 489), (900, 500)])
HEM_HW, HEM_YC, HEM_R, HEM_N = 16.0, 717.0, 150.0, 46

# Cuffs: where the brown fur turns tan on each front leg.
cuf1 = curve([(760, 957), (776, 962), (800, 967), (830, 970), (860, 968), (888, 961), (905, 955)])
CUF1_HW, CUF1_CX, CUF1_R, CUF1_N = 13.0, 831.0, 58.0, 26
cuf2 = curve([(1015, 798), (1022, 795), (1045, 781), (1070, 774), (1095, 775), (1118, 782), (1140, 794)])
CUF2_HW, CUF2_CX, CUF2_R, CUF2_N = 12.0, 1080.0, 60.0, 24

# The near ear hangs in front of the pullover.
EAR = [(540, 380), (560, 520), (600, 540), (640, 552), (668, 572), (684, 594), (695, 603), (710, 610), (725, 616),
       (740, 619.5), (755, 620), (767, 618), (780, 614), (792, 608), (803, 600), (813, 590), (821, 578), (827, 565),
       (830, 552), (831, 540), (832, 520), (831, 500), (827, 486), (822, 470), (812, 446), (804, 430), (760, 300),
       (600, 250)]
ear = poly_mask(EAR)

# Body cylinder for the knit rows: back line and belly line.
back = curve([(440, 565), (500, 574), (550, 585), (600, 593), (660, 600), (720, 606), (780, 610), (840, 608), (900, 604),
              (960, 600), (1020, 596), (1080, 592)])
belly = curve([(440, 845), (470, 851), (520, 871), (570, 893), (620, 912), (670, 926), (720, 935), (770, 938), (830, 934),
               (890, 915), (950, 892), (1010, 870), (1080, 850)])

# ---------------------------------------------------------------- regions
hx = hem_x(yy)
behind_hem = xx < hx - HEM_HW
ct = np.where(xx > 1026, -1e9, col_top(np.clip(xx, 818, 1026)))
above_collar = (xx >= 818) & (yy < ct)
# left of the collar: the neck behind the ear is covered from the back line down (the ear masks the rest)
above_back = (xx < 818) & (yy < 548)
below_cuf1 = (xx > 735) & (xx < 1000) & (yy > cuf1(np.clip(xx, 760, 905)) + CUF1_HW)
below_cuf2 = (xx > 1031) & (yy > cuf2(np.clip(xx, 1015, 1140)) + CUF2_HW)
# the raised paw: tan, left of the cuff's start
paw2 = (xx > 1026) & (yy > 790) & (L > 0.40)
paw2 = ndi.binary_dilation(ndi.binary_opening(paw2, iterations=2), iterations=2)
covered = (sil | ndi.binary_dilation(bandana, iterations=2)) & ~behind_hem & ~above_collar & ~above_back & ~ear \
    & ~below_cuf1 & ~below_cuf2 & ~paw2
covered &= sil | bandana
lbl, n = ndi.label(covered); sizes = ndi.sum(covered, lbl, range(1, n + 1))
covered = lbl == (np.argmax(sizes) + 1)

# The pullover has some thickness: it stands about 2 px proud of the fur along its outline and owns
# the anti-aliased edge pixels it covers (they still carry fur or bandana colour).
near_ear = ndi.binary_dilation(ear, iterations=3)
ring = ndi.binary_dilation(covered, iterations=4) & ~sil & ~near_ear
covered_x = covered | ring
# bands
col_band = covered_x & (xx >= 818) & (yy <= col_bot(np.clip(xx, 818, 1070)))
hem_band = covered_x & (np.abs(xx - hx) <= HEM_HW)
c1 = cuf1(np.clip(xx, 760, 905)); cuf1_band = covered_x & (xx > 735) & (xx < 1000) & (np.abs(yy - c1) <= CUF1_HW)
c2 = cuf2(np.clip(xx, 1015, 1140)); cuf2_band = covered_x & (xx > 1031) & (np.abs(yy - c2) <= CUF2_HW) & (yy > 740)
bands = col_band | hem_band | cuf1_band | cuf2_band
body = covered_x & ~bands

# whatever is left of the bandana outside the pullover must go
left_over = bandana & ~covered
print("bandana px left outside the pullover:", int(left_over.sum()), "of which in the ear:", int((left_over & ear).sum()))

if DEBUG:
    vis = rgb.copy()
    for msk, col in ((body, (255, 0, 120)), (col_band, (0, 200, 255)), (hem_band, (255, 220, 0)), (cuf1_band, (0, 255, 0)),
                     (cuf2_band, (0, 255, 0)), (ear, (255, 255, 255)), (left_over, (0, 0, 255))):
        vis[msk] = vis[msk] * 0.45 + np.array(col) * 0.55
    Image.fromarray(vis.astype(np.uint8)).crop((380, 400, 1180, 1100)).save(WORK + "/d_regions.png")

# ---------------------------------------------------------------- shading taken from the dog's own lighting
# Use only plain brown fur as the light probe: the bandana (and the shadow it cast), the tan chest patch
# and the tan throat would read as blotches on the knit.
holes = ndi.binary_dilation(bandana, iterations=16)
tan = (C > 0.092) & (L > 0.43) & (yy > 480) & (xx > 800)
tan = ndi.binary_dilation(ndi.binary_opening(tan, iterations=1), iterations=8)
holes |= tan
Lsh = ndi.gaussian_filter(L, 2.0)
valid = covered & ~holes & (alpha > 0.98)
valid = ndi.binary_erosion(valid, iterations=2)
def nconv(v, w, sg):
    return ndi.gaussian_filter(v * w, sg) / np.maximum(ndi.gaussian_filter(w, sg), 1e-6)
wv = valid.astype(float)
low = nconv(Lsh, wv, 22)
low_wide = nconv(Lsh, wv, 60)
low = np.where(ndi.gaussian_filter(wv, 22) > 0.03, low, low_wide)
mid = nconv(Lsh, wv, 6)
detail_w = ndi.gaussian_filter(wv, 5)
shade = low + (mid - low) * np.clip(detail_w * 1.3, 0, 1)
shade = shade + (Lsh - mid) * np.clip(detail_w * 1.3, 0, 1) * 0.35  # keep a little of the form detail
shade = ndi.gaussian_filter(shade, 1.0)
np.save(WORK + "/shade.npy", shade.astype(np.float32))

# ---------------------------------------------------------------- knit texture
# body: stockinette rows running nose-to-tail around a cylinder (rows bunch up toward the back and belly)
T = back(xx); B = belly(xx)
v = np.clip((yy - T) / np.maximum(B - T, 1), 0, 1)
theta = np.arcsin(2 * v - 1)
ROWS = 34
r = (theta + np.pi / 2) / (np.pi / ROWS)
COLW = 10.5
c = xx / COLW
fr = r - np.floor(r); fc = c - np.floor(c)
# a "<" V per cell, its tip pointing at the tail: two slanted yarn legs
def seg_dist(px, py, ax, ay, bx, by):
    abx, aby = bx - ax, by - ay
    t = np.clip(((px - ax) * abx + (py - ay) * aby) / (abx * abx + aby * aby), 0, 1)
    return np.hypot(px - ax - t * abx, py - ay - t * aby)
# use cell units scaled so legs look round
d1 = seg_dist(fc * 1.0, fr * 1.2, 0.15, 0.6, 0.85, 0.12)
d2 = seg_dist(fc * 1.0, fr * 1.2, 0.15, 0.6, 0.85, 1.08)
dleg = np.minimum(d1, d2)
height = np.sqrt(np.clip(1 - (dleg / 0.38) ** 2, 0, 1))
# light from the upper left: brighten the up-facing side of each leg
gy_, gx_ = np.gradient(height)
knit = 0.75 * (height - 0.55) - 0.5 * (gx_ * 0.6 + gy_ * 0.8)
knit = ndi.gaussian_filter(knit, 0.6)
# fade the stitch texture where rows bunch up near the silhouette (it would alias)
fade = np.clip(np.cos(theta) * 1.4, 0, 1)

# ribs for the bands
def rib(phase):
    p = phase - np.floor(phase)
    r = np.abs(np.cos(np.pi * p)) ** 0.8  # 1 on the ridge, 0 in the groove
    gy, gx = np.gradient(phase)
    period = 1 / np.maximum(np.hypot(gx, gy), 1e-6)
    return 0.6 + (r - 0.6) * np.clip((period - 3.0) / 4.0, 0, 1)

# collar
slope_c = np.gradient(col_top(np.arange(818, 1071)))
sl = np.interp(xx, np.arange(818, 1071), slope_c)
mid_c = (np.where(xx > 1026, col_top(1026), col_top(np.clip(xx, 818, 1026))) + col_bot(np.clip(xx, 818, 1070))) / 2
x0c = xx + (yy - mid_c) * sl * 0.6
psi_c = np.arccos(np.clip((x0c - COL_CX) / COL_A, -1, 1))
rib_c = rib(psi_c / (np.pi / COL_N))
tcol = np.clip((yy - np.where(xx > 1026, 560, col_top(np.clip(xx, 818, 1026)))) /
               np.maximum(col_bot(np.clip(xx, 818, 1070)) - np.where(xx > 1026, 560, col_top(np.clip(xx, 818, 1026))), 1), 0, 1)
# hem
dhx = np.gradient(hem_x(np.arange(0, H)))[yy.astype(int)]
y0h = yy + (xx - hx) * dhx
psi_h = np.arcsin(np.clip((y0h - HEM_YC) / HEM_R, -1, 1))
rib_h = rib(psi_h / (np.pi / HEM_N))
th = (xx - (hx - HEM_HW)) / (2 * HEM_HW)  # 0 at the back edge, 1 where the body knit starts
# cuffs
dc1 = np.gradient(cuf1(np.arange(700, 1000)))[np.clip(xx.astype(int) - 700, 0, 299)]
psi_1 = np.arccos(np.clip((xx - (yy - c1) * dc1 - CUF1_CX) / CUF1_R, -1, 1))
rib_1 = rib(psi_1 / (np.pi / CUF1_N)); t1 = np.clip((yy - (c1 - CUF1_HW)) / (2 * CUF1_HW), 0, 1)
dc2 = np.gradient(cuf2(np.arange(1000, 1160)))[np.clip(xx.astype(int) - 1000, 0, 159)]
psi_2 = np.arccos(np.clip((xx - (yy - c2) * dc2 - CUF2_CX) / CUF2_R, -1, 1))
rib_2 = rib(psi_2 / (np.pi / CUF2_N)); t2 = np.clip((yy - (c2 - CUF2_HW)) / (2 * CUF2_HW), 0, 1)

# ---------------------------------------------------------------- tone: dog shading -> burgundy knit
Lk = 0.035 + 0.82 * shade
L_out = Lk.copy()
L_out += np.where(body, 0.04 * knit * fade, 0)
def band_tone(ribv, t, edge_soft):
    # rolled band: round across its width, ridges along it, a dark crease at both edges
    across = np.sin(np.pi * np.clip(t, 0, 1)) ** 0.6
    return 0.075 * (ribv - 0.6) + 0.035 * (across - 0.7) - 0.05 * np.exp(-((np.minimum(t, 1 - t) * edge_soft) ** 2))
L_out += np.where(col_band, band_tone(rib_c, tcol, 9), 0)
L_out += np.where(hem_band, band_tone(rib_h, th, 7), 0)
L_out += np.where(cuf1_band, band_tone(rib_1, t1, 7), 0)
L_out += np.where(cuf2_band, band_tone(rib_2, t2, 7), 0)
# the body knit sits a little lower than the bands: soft shadow next to each band
dist_band = ndi.distance_transform_edt(~bands)
L_out -= np.where(body, 0.045 * np.exp(-dist_band / 4.0), 0)
# a little wool fuzz
rng = np.random.default_rng(7)
fuzz = ndi.gaussian_filter(rng.standard_normal((H, W_)), 0.7) * 0.012
L_out += np.where(covered_x, fuzz, 0)
ear_sh = ndi.shift(ear.astype(float), (10, 6), order=0)
ear_sh = ndi.gaussian_filter(ear_sh, 7) * (1 - ndi.gaussian_filter(ear.astype(float), 1.0))
L_out -= np.where(covered_x, 0.06 * ear_sh + 0.07 * ndi.gaussian_filter(ndi.shift(ear.astype(float), (6, 3), order=0), 3.0) * (1 - ndi.gaussian_filter(ear.astype(float), 1.0)), 0)
L_out = np.clip(L_out, 0.12, 0.62)

# colour: dark burgundy, a touch warmer in the light
HUE = 8 + 9 * np.clip((L_out - 0.28) / 0.2, 0, 1)
CH = np.clip(0.03 + 0.32 * (L_out - 0.12), 0.03, 0.13)
sw_lab = from_lch(L_out, CH, HUE)
sw_lin = srgb_to_lin(np.clip(oklab_to_rgb(sw_lab), 0, 255))

# ---------------------------------------------------------------- composite
cov = ndi.gaussian_filter(covered.astype(float), 0.7)
cov = np.where(covered | (cov > 0.5), np.maximum(cov, covered.astype(float)), cov)
cov = np.where(ring, 1.0, np.clip(cov, 0, 1))
# never paint over the ear
cov *= 1 - ndi.gaussian_filter(ear.astype(float), 0.6)
# fur next to the pullover gets a soft contact shadow (hem, cuffs, collar top)
fur = sil & ~covered
dist_cov = ndi.distance_transform_edt(~covered)
contact = np.where(fur & ~ear, np.exp(-dist_cov / 4.5) * 0.38, 0)
# the ear casts no new shadow; the neck above the collar gets a bit more
contact = np.where(above_collar, contact * 1.25, contact)
Fn = F * (1 - contact[..., None])
Fn = Fn * (1 - cov[..., None]) + sw_lin * cov[..., None]

# the knot hid the ear's lower corner: rebuild it from the ear's own fur
knot_in_ear = ndi.binary_dilation(bandana, iterations=3) & ear
if knot_in_ear.any():
    import cv2
    srgb8 = np.clip(lin_to_srgb(Fn), 0, 255).astype(np.uint8)
    fixed = cv2.inpaint(srgb8, knot_in_ear.astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA)
    Fn = np.where(knot_in_ear[..., None], srgb_to_lin(fixed.astype(float)), Fn)
    print("rebuilt ear px:", int(knot_in_ear.sum()))

# alpha: the bandana stuck out past the neck on the right; keep only what the pullover covers
alpha_n = alpha.copy()
out_of_sweater = ndi.binary_dilation(bandana, iterations=3) & ~ndi.binary_dilation(covered, iterations=1) & ~ear
alpha_n = np.where(out_of_sweater & (yy < 640) & (xx > 1020), 0, alpha_n)

disk = np.hypot(*np.mgrid[-2:3, -2:3]) <= 2.2
a_sw = alpha * np.clip(ndi.gaussian_filter(covered.astype(float), 0.7) * 1.4, 0, 1)
a_thick = ndi.grey_dilation(a_sw, footprint=disk)
a_thick = np.where(near_ear, a_sw, a_thick)
alpha_n = np.maximum(alpha_n, a_thick)
np.savez_compressed(WORK + "/dog_sweater.npz", alpha=alpha_n.astype(np.float32), F=Fn.astype(np.float32), a_sh=a_sh, SC=SC)

