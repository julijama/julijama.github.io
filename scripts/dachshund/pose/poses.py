# Step 6: build the poses that need more than layering (worried, sitting, the detective) from the
# layers (layers.py). Usage: DOG_WORK=<workdir> python -I poses.py   (writes <workdir>/poses/*.npz)
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
from mls import mls_field, sample, mls_warp
import tail as T

OUT = os.path.join(WORK, "poses") + os.sep
os.makedirs(OUT, exist_ok=True)
d = np.load(os.path.join(WORK, "layers.npz"))
Lget = lambda k: (d[k + "_p"].astype(float), d[k + "_a"].astype(float))
tail_m = d["tail_m"].astype(float)
a_sh = d["a_sh"].astype(float); SC = d["SC"]
TAIL, RLEG, BASE, FAR = Lget("tail"), Lget("rleg"), Lget("base"), Lget("far")


# where the tail meets the rump: the rump's outline over the tail in the render (as in layers.py)
JOIN = [(266, 580), (262, 585), (248, 590), (235, 600), (222, 612), (212, 625), (204, 638), (196, 650), (188, 662)]


def solid_inside(L, depth=3):
    """The render's matte is a little see-through along the rump's outline where it crosses the tail, which
    showed as a faint light line where the tail meets the body. Inside the tail (more than `depth` px from
    its edge) it is made fully opaque, and along the join the dips in the matte are closed; elsewhere the
    edge keeps its soft matte."""
    p, a = L
    inside = ndi.binary_erosion(a > 0.5, iterations=depth)
    F_ = np.where(a[..., None] > 1e-4, p / np.maximum(a, 1e-4)[..., None], 0)
    a2 = np.where(inside, 1.0, a)
    near_join = ndi.distance_transform_edt(poly(JOIN + JOIN[::-1], ss=1) < 0.5) < 12
    a2 = np.where(near_join, np.maximum(a2, ndi.grey_closing(a2, size=(7, 7))), a2)
    # colour for pixels that were almost empty: the tail's colour around them
    known = a > 0.9
    den = ndi.gaussian_filter(known.astype(float), 2)
    avg = np.stack([ndi.gaussian_filter(F_[..., k] * known, 2) for k in range(3)], -1) / np.maximum(den, 1e-6)[..., None]
    F_ = np.where((a < 0.9)[..., None] & (a2 > a)[..., None], avg, F_)
    return (F_ * a2[..., None], a2)


TAIL = solid_inside(TAIL)


def heal_join(L, band=8.0):
    """Where the tail meets the rump, the tail's cut and the body's soft edge leave a thin dip in the
    picture's matte at both ends of the join (a faint light line on a light page). Close it there."""
    p, a = L
    Hh, Ww = a.shape
    pts = smooth_poly(JOIN, n=200, closed=False)
    m = Image.new("L", (Ww, Hh), 0)
    ImageDraw.Draw(m).line(pts, fill=255, width=1)
    near = ndi.distance_transform_edt(np.asarray(m) == 0) < band
    disk = np.hypot(*np.mgrid[-5:6, -5:6]) <= 5.2   # round, so the corner gets a smooth fillet
    a2 = np.where(near, np.maximum(a, ndi.grey_closing(a, footprint=disk)), a)
    F_ = np.where(a[..., None] > 1e-4, p / np.maximum(a, 1e-4)[..., None], 0)
    known = a > 0.95
    den = ndi.gaussian_filter(known.astype(float), 2)
    avg = np.stack([ndi.gaussian_filter(F_[..., k] * known, 2) for k in range(3)], -1) / np.maximum(den, 1e-6)[..., None]
    F_ = np.where(((a < 0.95) & (a2 > a + 1e-3))[..., None], avg, F_)
    return (F_ * a2[..., None], a2)
cut = lambda L, m: (L[0] * (1 - m)[..., None], L[1] * (1 - m))
BODY = cut(BASE, tail_m)            # body, no tail, no raised leg
ORIG = over(RLEG, BODY)             # body with the raised leg, no tail

# The render's tail is short for a dachshund (about two thirds of his height at the shoulder; a real
# one's is about as long as that height). Every pose draws it out to about 1.4 times its length
# (tail.remap keeps the root and stretches the rest). Standing, it is held up in a gentle curve,
# within the picture's left edge.
UP = [(262, 648), (232, 632), (212, 620), (176, 601), (140, 577), (114, 548), (98, 515), (88, 478), (83, 440), (81, 400),
      (81, 360), (84, 322), (90, 286), (98, 254)]
TAIL_UP = T.remap(TAIL, UP)


def local_mls(L, handles, box, step=2):
    """MLS restricted to a window: handles = [(src, dst)], anchors are handles with src == dst."""
    x0, y0, x1, y1 = box
    # pin the window's frame so nothing moves at its edges
    frame = [(x, y0) for x in np.linspace(x0, x1, 12)] + [(x, y1) for x in np.linspace(x0, x1, 12)] + \
            [(x0, y) for y in np.linspace(y0, y1, 12)] + [(x1, y) for y in np.linspace(y0, y1, 12)]
    handles = list(handles) + [(q, q) for q in frame]
    p, a = L
    sub = (p[y0:y1, x0:x1], a[y0:y1, x0:x1])
    src = np.array([h[0] for h in handles], float) - [x0, y0]
    dst = np.array([h[1] for h in handles], float) - [x0, y0]
    sy, sx = mls_field(src, dst, sub[1].shape, step)
    sp, sa = sample((p, a), sy + y0, sx + x0, order=3)  # sample the whole picture: no edge effects
    p2, a2 = p.copy(), a.copy()
    p2[y0:y1, x0:x1] = sp; a2[y0:y1, x0:x1] = sa
    return p2, a2


def rotate_pts(pts, c, deg):
    t = np.radians(deg); cs, sn = np.cos(t), np.sin(t)
    out = []
    for x, y in pts:
        dx, dy = x - c[0], y - c[1]
        out.append((c[0] + cs * dx - sn * dy, c[1] + sn * dx + cs * dy))
    return out


def ring(c, r, n=12):
    return [(c[0] + r * np.cos(2 * np.pi * k / n), c[1] + r * np.sin(2 * np.pi * k / n)) for k in range(n)]


def worried_face(L, brow=30.0, frown=14.0):
    """Inner ends of the tan eyebrow spots up (worry), the smile flattened."""
    h = []
    # near brow (centre 858,232): rotate anticlockwise so its inner (right) end rises
    c1 = (858, 232)
    for s_, d_ in zip([(834, 238), (882, 228), (858, 214), (858, 249)], rotate_pts([(834, 238), (882, 228), (858, 214), (858, 249)], c1, -brow)):
        h.append((s_, (d_[0], d_[1] - 3)))
    # far brow (centre 972,190): rotate clockwise so its inner (left) end rises
    c2 = (986, 199)
    for s_, d_ in zip([(970, 205), (1002, 193), (986, 182), (986, 217)], rotate_pts([(970, 205), (1002, 193), (986, 182), (986, 217)], c2, brow)):
        h.append((s_, (d_[0], d_[1] - 3)))
    # anchors around the brows: the eyes and the head outline stay
    for q in ring(c1, 46, 10) + ring(c2, 38, 10) + ring((860, 300), 52, 10) + ring((1017, 258), 40, 8):
        h.append((q, q))
    # mouth: left corner down, middle up a little -> a flat, unsure mouth
    mouth = [((904, 436), (905, 436 + frown)), ((925, 449), (925, 452)), ((960, 458), (960, 456)),
             ((1000, 456), (1000, 455)), ((1040, 442), (1040, 444))]
    h += mouth
    for q in [(880, 410), (930, 412), (985, 405), (1040, 410), (870, 470), (930, 488), (990, 488), (1050, 470), (860, 440)]:
        h.append((q, q))
    return local_mls(L, h, (760, 120, 1110, 540))


HEAD = [(820, 180), (900, 168), (980, 168), (1040, 230), (1062, 330), (1030, 420), (960, 472), (880, 440),
        (800, 330), (760, 250), (930, 300), (1000, 360)]
EAR_TIPS = [(720, 705), (650, 640), (1150, 590), (1185, 520)]
BODY_ANCHORS = [(830, 610), (950, 640), (1060, 610), (1068, 700), (500, 600), (650, 640), (1000, 800), (900, 900),
                (300, 700), (160, 1020), (400, 980), (870, 1080), (1080, 850), (700, 900), (560, 800), (420, 700)]


def head_tilt(L, deg, dy=0.0, pivot=(905, 560)):
    src = HEAD + EAR_TIPS + BODY_ANCHORS
    dst = [(x, y + dy) for x, y in rotate_pts(HEAD, pivot, deg)] + EAR_TIPS + BODY_ANCHORS
    return mls_warp(L, src, dst, step=4)


# ---------------------------------------------------------------- props
def srgb_hex(h):
    h = h.lstrip("#")
    return srgb_to_lin(np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float))


def shade_cyl(dist, radius, base, light=(-0.55, -0.6, 0.58), amb=0.42, spec=0.45, shin=28):
    """Colour of a cylinder seen side-on: dist = signed distance from the axis (px), with the
    across-axis direction's screen vector baked into `light` by the caller."""
    t = np.clip(dist / radius, -1, 1)
    nz = np.sqrt(1 - t * t)
    ndl = np.clip(t * light[0] + nz * light[2], 0, 1)
    h = np.array([light[0], 0, light[2] + 1.0]); h /= np.linalg.norm(h)
    sp = np.clip(t * h[0] + nz * h[2], 0, 1) ** shin
    return base[None, None, :] * (amb + (1 - amb) * ndl)[..., None] + spec * sp[..., None]


def magnifier(G=(1080.0, 845.0), ang=-55.0, Wc=1380, Hc=1254):
    """A magnifying glass: wine rim, glass with a highlight, ink handle with a butter ring.
    Returned as a premultiplied linear layer on a Wc x Hc canvas, handle end at G."""
    yy_, xx_ = np.mgrid[0:Hc, 0:Wc].astype(float)
    u = np.array([np.cos(np.radians(ang)), np.sin(np.radians(ang))])
    nrm = np.array([-u[1], u[0]])
    G = np.array(G)
    B = G - 118 * u
    E = G + 165 * u
    R_out, R_in = 102.0, 84.0
    Cn = E + (16 + R_out - 2) * u
    lightdir2 = np.array([-0.6, -0.8])
    P = np.zeros((Hc, Wc, 3)); A = np.zeros((Hc, Wc))

    def put(col, a):
        nonlocal P, A
        P = col * a[..., None] + P * (1 - a)[..., None]
        A = a + A * (1 - a)

    def aa(sd, w=1.0):
        return np.clip(0.5 - sd / w, 0, 1)

    rel = np.stack([xx_ - B[0], yy_ - B[1]], -1)
    s = rel @ u; dn = rel @ nrm
    L_len = np.linalg.norm(E - B)
    # handle: a capsule, radius 15, lit from the upper left
    rad = 15.0
    sc = np.clip(s, 0, L_len)
    dist_cap = np.hypot(s - sc, dn)
    handle_a = aa(dist_cap - rad)
    lsgn = float(nrm @ lightdir2)
    col = shade_cyl(dn * np.sign(lsgn), rad, srgb_hex("#2b1b22"), light=(-0.75, 0, 0.66), amb=0.5, spec=0.35)
    put(col, handle_a)
    # a butter cap on the end of the handle
    cap_a = aa(np.maximum(np.abs(dn) - 16.5, np.maximum(-(s + 4), s - 14)), 1.2)
    put(shade_cyl(dn * np.sign(lsgn), 16.5, srgb_hex("#f2cf5e"), light=(-0.75, 0, 0.66), amb=0.55, spec=0.5), cap_a)
    # butter ring where handle meets the rim
    ring_s0, ring_s1 = L_len - 6, L_len + 18
    ring_a = aa(np.maximum(np.abs(dn) - 18, np.maximum(ring_s0 - s, s - ring_s1)), 1.2)
    colr = shade_cyl(dn * np.sign(lsgn), 18, srgb_hex("#f2cf5e"), light=(-0.75, 0, 0.66), amb=0.55, spec=0.5)
    put(colr, ring_a)
    # glass: a faint warm tint, darker towards the rim, with a soft crescent highlight
    rr = np.hypot(xx_ - Cn[0], yy_ - Cn[1])
    glass_a = aa(rr - R_in) * (0.05 + 0.20 * (rr / R_in) ** 4)
    put(np.broadcast_to(srgb_hex("#f4f7fb"), (Hc, Wc, 3)), glass_a)
    ang_ = np.arctan2(yy_ - Cn[1], xx_ - Cn[0])
    crescent = np.exp(-((rr - R_in * 0.72) / 9.0) ** 2) * np.clip(np.cos(ang_ - np.radians(-135)) * 1.6 - 0.35, 0, 1)
    put(np.broadcast_to(np.array([1.0, 1.0, 1.0]), (Hc, Wc, 3)), np.clip(crescent * 0.75, 0, 1) * aa(rr - R_in))
    dot = np.exp(-(np.hypot(xx_ - (Cn[0] + 0.42 * R_in), yy_ - (Cn[1] + 0.40 * R_in)) / 5.0) ** 2)
    put(np.broadcast_to(np.array([1.0, 1.0, 1.0]), (Hc, Wc, 3)), np.clip(dot * 0.7, 0, 1))
    # rim: a torus band, wine, lit from the upper left
    band_c = (R_out + R_in) / 2; band_h = (R_out - R_in) / 2
    t = np.clip((rr - band_c) / band_h, -1, 1)
    radial = np.stack([(xx_ - Cn[0]) / np.maximum(rr, 1e-6), (yy_ - Cn[1]) / np.maximum(rr, 1e-6)], -1)
    nz = np.sqrt(np.clip(1 - t * t, 0, 1))
    Lv = np.array([-0.5, -0.62, 0.6]); Lv /= np.linalg.norm(Lv)
    ndl = np.clip((radial[..., 0] * t) * Lv[0] + (radial[..., 1] * t) * Lv[1] + nz * Lv[2], 0, 1)
    Hv = Lv + np.array([0, 0, 1.0]); Hv /= np.linalg.norm(Hv)
    spc = np.clip((radial[..., 0] * t) * Hv[0] + (radial[..., 1] * t) * Hv[1] + nz * Hv[2], 0, 1) ** 30
    wine = srgb_hex("#871f3e")
    colrim = wine[None, None, :] * (0.38 + 0.75 * ndl)[..., None] + 0.5 * spc[..., None]
    rim_a = aa(np.abs(rr - band_c) - band_h)
    put(colrim, rim_a)
    return (P * A[..., None], A), Cn, R_out


def pad_canvas(L, Wc=1380):
    p, a = L
    P = np.zeros((p.shape[0], Wc, 3)); A = np.zeros((p.shape[0], Wc))
    P[:, :p.shape[1]] = p; A[:, :a.shape[1]] = a
    return P, A


def level_back(L):
    """The render's dachshund has a small hump over his hips; a dachshund's back is level. Pull the top line
    straight from the root of the tail (300, 576) to his shoulders (600, 591), easing off into the body."""
    xs = np.arange(320, 600, 40)
    top = np.interp(xs, [300, 320, 360, 400, 440, 480, 520, 560, 600], [576, 570, 563, 561, 565, 569, 576, 584, 591])
    line = 576 + (xs - 300) * 0.05
    src = [(x, t) for x, t in zip(xs, top)] + [(x, t + 90) for x, t in zip(xs, top)]
    dst = [(x, l) for x, l in zip(xs, line)] + [(x, t + 90 + 0.45 * (l - t)) for x, t, l in zip(xs, top, line)]
    fixed = HEAD + EAR_TIPS + [(260, 589), (280, 584), (300, 576), (230, 640), (200, 700), (620, 600), (660, 600), (700, 610),
                               (720, 690), (600, 400), (650, 550), (900, 750), (1000, 800), (1060, 700)] + \
            [(x, 850) for x in range(320, 720, 60)] + [(160, 1020), (400, 980), (870, 1080), (1030, 1050), (830, 960), (1000, 950)]
    return mls_warp(L, src + fixed, dst + fixed, step=4)


def build_detective():
    """Holding a magnifying glass in the raised paw; a curious head tilt. Layers: base, glass, paw."""
    body = head_tilt(level_back(BODY), -5.0, -2.0)  # level back; nose up a touch: curious
    base = pad_canvas(heal_join(over(body, TAIL_UP)))
    mag, Cn, R = magnifier()
    paw = pad_canvas(RLEG)
    return base, mag, paw, Cn


# ---------------------------------------------------------------- worried
DROOP = [(262, 648), (232, 632), (212, 622), (195, 640), (172, 668), (152, 705), (136, 748), (122, 792), (110, 836), (100, 880),
         (92, 924), (86, 966), (82, 1000)]


def build_worried():
    """Worried, on all four paws: back level, brows up, head low, tail hanging down behind him."""
    body = head_tilt(worried_face(level_back(over(BODY, FAR))), 6.0, 6.0)
    return heal_join(over(body, T.remap(TAIL, DROOP)))


# ---------------------------------------------------------------- sitting
# The rump folds down onto the floor (a free-form warp), the back follows one smooth, gently rounded
# line, the lower hind legs come off and the paws tuck under the haunch with a little shadow, and the
# tail lies on the floor behind him.
from skimage.morphology import convex_hull_image


def fill_tail_root(L):
    p, a = L
    F_ = np.where(a[..., None] > 1e-4, p / np.maximum(a, 1e-4)[..., None], 0)
    zone = (xx < 380) & (yy > 540) & (yy < 760)
    hull = convex_hull_image((a > 0.5) & zone) & zone & (xx > 150)
    hole = ndi.gaussian_filter((hull & (a < 0.99)).astype(float), 0.8) * (1 - a)
    known = (a > 0.99) & (xx < 420) & (yy < 780) & (yy > 560)
    den = ndi.gaussian_filter(known.astype(float), 10)
    col = np.stack([ndi.gaussian_filter(F_[..., k] * known, 10) for k in range(3)], -1) / np.maximum(den, 1e-6)[..., None]
    low = np.stack([ndi.gaussian_filter(F_[..., k] * known, 3) for k in range(3)], -1) / np.maximum(ndi.gaussian_filter(known.astype(float), 3), 1e-6)[..., None]
    grain = np.clip(np.roll(F_ / np.maximum(low, 1e-4), (40, 60), axis=(0, 1)), 0.75, 1.3)
    rim = 1 - 0.22 * np.exp(-ndi.distance_transform_edt(hull) / 6.0)
    return (p + (col * grain * rim[..., None]) * hole[..., None], np.clip(a + hole, 0, 1))

# the back: a gentle convex curve from the shoulders (650, 600) down to the haunch (350, 822)
def back_y(x):
    t = (650.0 - x) / 300.0
    straight = 600.0 + t * 222.0
    return straight - 26.0 * np.sin(np.pi * np.clip(t, 0, 1))   # bulges up a little in the middle

SIT_PAD = 160  # extra canvas on the left of the sitting pose, for the tail


def build_sit(body=None):
    body = BODY if body is None else body
    body = fill_tail_root(body)
    cut = poly(smooth_poly([(40, 800), (70, 832), (100, 850), (140, 870), (180, 878), (220, 874), (255, 862), (295, 846),
                            (335, 826), (372, 818), (410, 828), (445, 845), (470, 868), (490, 885), (500, 1120), (40, 1120)]))
    keep = 1 - cut
    ao = 1 - 0.22 * np.exp(-ndi.distance_transform_edt(keep > 0.5) / 14.0) * (yy > 790) * (xx < 500)
    p, a = body
    legless = (p * (keep * ao)[..., None], a * keep)
    B = lambda x: (float(x), float(back_y(x)))
    rump_src = [(130, 650), (100, 750), (88, 820), (100, 850), (180, 875), (250, 866), (330, 830), (230, 610), (300, 585),
                (380, 575), (215, 730), (330, 790), (160, 790), (280, 690)]
    rump_dst = [(292, 868), (266, 958), (276, 1030), (312, 1074), (410, 1094), (478, 1090), (545, 1050), B(350),
                B(398), B(455), (398, 948), (530, 985), (345, 1010), (450, 880)]
    fixed = HEAD + EAR_TIPS + [(600, 400), (650, 550), (720, 690), (830, 610), (950, 640), (1060, 610), (1068, 700),
                                    (1000, 800), (900, 900), (870, 1080), (1030, 1040), (830, 980), (1000, 950), (720, 600),
                                    (780, 880), (650, 600)]
    mid_src = [(470, 575), (470, 846), (600, 905), (560, 588)]
    mid_dst = [B(522), (585, 985), (668, 950), B(590)]
    bent = mls_warp(legless, rump_src + fixed + mid_src, rump_dst + fixed + mid_dst, step=4)
    # the back follows the curve: nothing above it (left of the ear)
    above = (yy < back_y(xx) - 0.5) & (xx > 300) & (xx < 592)
    sliver = poly(smooth_poly([(566, 974), (616, 962), (618, 1010), (566, 1010)]), blur=0.8)
    clean = ndi.gaussian_filter(np.where(above, 0.0, 1.0), 0.5)
    # the haunch: round where it meets the floor
    outline = poly(smooth_poly([(560, 0), (560, 560), (480, 650), (440, 705), (405, 748), (378, 782), (358, 815), (340, 848),
                                (318, 885), (294, 925), (276, 965), (266, 1005), (282, 1048), (318, 1078), (370, 1092),
                                (470, 1093), (530, 1082), (575, 1052), (640, 1000), (640, 0)], n=600), blur=0.7)
    # only fur goes in the trim, never the pullover
    pb, ab = bent
    Fb = np.where(ab[..., None] > 1e-4, pb / np.maximum(ab, 1e-4)[..., None], 0)
    from oklab import rgb_to_oklab, to_lch
    _, Cb, hb = to_lch(rgb_to_oklab(lin_to_srgb(Fb)))
    knit = (hb < 20) | (hb > 340)
    sliver = sliver * (~ndi.binary_dilation(knit & (ab > 0.5), iterations=2))
    clip = np.where(xx < 600, outline, 1.0) * clean * (1 - sliver)
    bent = (bent[0] * clip[..., None], bent[1] * clip)
    # hind paws tucked under the front of the haunch, a soft shadow where the haunch sits on them
    near = poly(smooth_poly([(85, 992), (112, 972), (170, 965), (226, 972), (258, 998), (262, 1045), (85, 1045)]))
    hp = warp((BODY[0] * near[..., None], BODY[1] * near), np.array([[1, 0, 318.0], [0, 1, 47.0]]))
    farm = poly(smooth_poly([(354, 972), (386, 950), (440, 946), (476, 962), (482, 1004), (354, 1004)]))
    fp = warp((BODY[0] * farm[..., None], BODY[1] * farm), np.array([[1, 0, 168.0], [0, 1, 66.0]]))
    fp = (fp[0] * (0.72 * (1 - 0.6 * np.clip(1 - (yy - 1012) / 34, 0, 1)))[..., None], fp[1])
    haunch = bent[1] > 0.5
    contact = ndi.gaussian_filter(haunch.astype(float), 7) * (1 - haunch)
    hp = (hp[0] * (1 - 0.45 * contact)[..., None], hp[1])
    fp = (fp[0] * (1 - 0.45 * contact)[..., None], fp[1])
    # the tail lies on the floor behind him, the tip curling up a little. It reaches past the render's
    # left edge, so this pose is built on a canvas SIT_PAD px wider on the left.
    padl = lambda L: (np.pad(L[0], ((0, 0), (SIT_PAD, 0), (0, 0))), np.pad(L[1], ((0, 0), (SIT_PAD, 0))))
    floor = [(420, 980), (380, 1010), (330, 1040), (275, 1058), (215, 1065), (160, 1067), (105, 1064), (50, 1056), (-5, 1044),
             (-55, 1026), (-88, 1004)]
    sh = lambda pts: [(x + SIT_PAD, y) for x, y in pts]
    tl = T.remap(padl(TAIL), sh(floor), old_pts=sh(T.OLD), W=W + SIT_PAD)
    return over(padl(bent), over(padl(hp), over(padl(fp), over(padl(FAR), tl))))



if __name__ == "__main__":
    base, mag, paw, Cn = build_detective()
    np.savez_compressed(OUT + "detective.npz", base_p=base[0].astype(np.float32), base_a=base[1].astype(np.float32),
                        mag_p=mag[0].astype(np.float32), mag_a=mag[1].astype(np.float32),
                        paw_p=paw[0].astype(np.float32), paw_a=paw[1].astype(np.float32), Cn=np.array(Cn))
    Lw = build_worried()
    np.savez_compressed(OUT + "worried.npz", p=Lw[0].astype(np.float32), a=Lw[1].astype(np.float32))
    Ls = build_sit()
    np.savez_compressed(OUT + "sit.npz", p=Ls[0].astype(np.float32), a=Ls[1].astype(np.float32))
    print("poses written: detective, worried, sit")
