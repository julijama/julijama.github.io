# Shared helpers for the dachshund pose rig (works in source-image pixels, 1254 x 1254, linear RGB).
# DOG_WORK (environment) is the work folder of the dressing steps (dog_final.npz); the rig writes there too.
import os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))  # oklab.py, one folder up
WORK = os.environ["DOG_WORK"]
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from oklab import lin_to_srgb, srgb_to_lin
H = W = 1254
yy, xx = np.mgrid[0:H, 0:W].astype(float)

def poly(pts, ss=4, blur=0.0):
    """Anti-aliased polygon mask (supersampled)."""
    im = Image.new("L", (W * ss, H * ss), 0)
    ImageDraw.Draw(im).polygon([(x * ss, y * ss) for x, y in pts], fill=255)
    m = np.asarray(im.resize((W, H), Image.BOX)) / 255.0
    return ndi.gaussian_filter(m, blur) if blur else m

def smooth_poly(pts, n=400, closed=True):
    """Catmull-Rom spline through the points, as a dense polygon."""
    p = np.array(pts, float)
    if closed: p = np.vstack([p[-1], p, p[0], p[1]])
    else: p = np.vstack([p[0], p, p[-1]])
    out = []
    segs = len(p) - 3
    for i in range(segs):
        p0, p1, p2, p3 = p[i], p[i + 1], p[i + 2], p[i + 3]
        for t in np.linspace(0, 1, max(2, n // segs), endpoint=False):
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    return [tuple(q) for q in out]

def load(path=None):
    d = np.load(path or os.path.join(WORK, "dog_final.npz"))
    return d["alpha"].astype(float), d["F"].astype(float), d["a_sh"].astype(float), d["SC"]

def layer(F, a):
    """Premultiplied layer."""
    return (F * a[..., None], a)

def over(top, bot):
    (tp, ta), (bp, ba) = top, bot
    return (tp + bp * (1 - ta)[..., None], ta + ba * (1 - ta))

def unpremul(L):
    p, a = L
    return np.where(a[..., None] > 1e-5, p / np.maximum(a, 1e-5)[..., None], 0), a

def warp(L, M, order=1):
    """Apply a 2x3 affine map (destination <- source given as forward map M: src -> dst) to a premultiplied layer."""
    p, a = L
    A = np.vstack([M, [0, 0, 1]])
    inv = np.linalg.inv(A)
    sx = inv[0, 0] * xx + inv[0, 1] * yy + inv[0, 2]
    sy = inv[1, 0] * xx + inv[1, 1] * yy + inv[1, 2]
    coords = [sy, sx]
    pa = np.stack([ndi.map_coordinates(p[..., k], coords, order=order, mode="constant") for k in range(3)], -1)
    aa = ndi.map_coordinates(a, coords, order=order, mode="constant")
    return (pa, np.clip(aa, 0, 1))

def rot(cx, cy, deg, tx=0.0, ty=0.0, s=1.0):
    """Forward affine: rotate by deg (positive = clockwise on screen) about (cx, cy), scale s, then translate."""
    t = np.radians(deg)
    c, si = np.cos(t) * s, np.sin(t) * s
    return np.array([[c, -si, cx - c * cx + si * cy + tx], [si, c, cy - si * cx - c * cy + ty]])

def preview(L, path, box=None, bg=(236, 240, 232), shadow=None, SC=None, scale=1.0):
    p, a = L
    if shadow is not None:
        sh = (SC * shadow[..., None], shadow)
        p, a = over((p, a), sh)
    rgb = lin_to_srgb(np.where(a[..., None] > 1e-5, p / np.maximum(a, 1e-5)[..., None], 0))
    bgc = np.array(bg, float)
    out = rgb * a[..., None] + bgc * (1 - a[..., None])
    im = Image.fromarray(out.clip(0, 255).astype(np.uint8))
    if box: im = im.crop(box)
    if scale != 1: im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    im.save(path)
    return im
