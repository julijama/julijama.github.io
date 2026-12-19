# Re-pose the tail along a new centre line ("tube remap"): every pixel keeps its arc length along the
# tail and its signed distance from the centre line, so the fur and shading bend with it. A longer
# centre line makes a longer tail (the render's is short for a dachshund): see _arc_map.
import numpy as np
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
from scipy import ndimage as ndi

OLD = [(262, 648), (232, 632), (212, 620), (176, 601), (140, 576), (108, 540), (88, 505), (76, 469), (70, 437), (67, 400), (66, 380)]

def _dense(pts, n=1200):
    p = np.asarray(pts, float)
    seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    cs = CubicSpline(seg, p, bc_type="natural")
    s = np.linspace(0, seg[-1], n)
    c = cs(s); t = cs(s, 1); t /= np.linalg.norm(t, axis=1, keepdims=True)
    nrm = np.stack([-t[:, 1], t[:, 0]], -1)
    return s, c, t, nrm

def _arc_map(s_n, L_o, root, ramp):
    """Arc length along the new line -> arc length along the old tail. A new line longer than the tail
    makes the tail longer: the root (where it meets the rump) keeps its scale, and past it the tail is
    drawn out evenly, easing in over `ramp` px, so its taper runs over the whole new length."""
    L_n = s_n[-1]
    if L_n <= L_o + 1e-6:
        return s_n * (L_o / L_n)  # same length or shorter: scale evenly (the rig's original behaviour)
    t = np.clip((s_n - root) / ramp, 0, 1)
    w = t * t * (3 - 2 * t)                        # 0 at the root, 1 past the ramp
    W_ = np.r_[0, np.cumsum((w[1:] + w[:-1]) / 2 * np.diff(s_n))]
    c = 1 - (L_n - L_o) / W_[-1]                  # slope past the ramp, so the old tip lands on the new tip
    return s_n - (1 - c) * W_


def remap(L, new_pts, old_pts=OLD, H=1254, W=1254, pad=60, root=70.0, ramp=90.0):
    s_o, c_o, t_o, n_o = _dense(old_pts)
    s_n, c_n, t_n, n_n = _dense(new_pts)
    g = _arc_map(s_n, s_o[-1], root, ramp)
    x0 = int(max(c_n[:, 0].min() - pad, 0)); x1 = int(min(c_n[:, 0].max() + pad, W))
    y0 = int(max(c_n[:, 1].min() - pad, 0)); y1 = int(min(c_n[:, 1].max() + pad, H))
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(float)
    P = np.stack([xx.ravel(), yy.ravel()], -1)
    _, j = cKDTree(c_n).query(P)
    rel = P - c_n[j]
    d = (rel * n_n[j]).sum(1)
    along = (rel * t_n[j]).sum(1)
    s = g[j]
    i = np.clip(np.searchsorted(s_o, s), 0, len(s_o) - 1)
    Q = c_o[i] + d[:, None] * n_o[i] + along[:, None] * t_o[i]
    sx = Q[:, 0].reshape(yy.shape); sy = Q[:, 1].reshape(yy.shape)
    p, a = L
    out_p = np.zeros_like(p); out_a = np.zeros_like(a)
    for ch in range(3):
        out_p[y0:y1, x0:x1, ch] = ndi.map_coordinates(p[..., ch], [sy, sx], order=1, mode="constant")
    out_a[y0:y1, x0:x1] = ndi.map_coordinates(a, [sy, sx], order=1, mode="constant")
    # pixels whose nearest centre point is the first sample and lie "behind" the base belong to the body
    return out_p, np.clip(out_a, 0, 1)
