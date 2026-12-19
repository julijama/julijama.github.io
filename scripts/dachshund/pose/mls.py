# Moving-least-squares rigid image deformation (Schaefer, McPhail & Warren 2006), backward-mapped:
# for every output pixel we evaluate the deformation that takes the *target* handles to the *source*
# handles, which gives where to sample the source. Evaluated on a coarse grid, then upsampled.
import numpy as np
from scipy import ndimage as ndi

def mls_field(src, dst, shape, step=4, a=1.0, eps=1e-8):
    """Return (sy, sx): for each output pixel, the source pixel to sample. src/dst: (N,2) arrays of (x,y)."""
    H, W = shape
    p = np.asarray(dst, float)  # evaluated at output pixels: handles as they appear in the output
    q = np.asarray(src, float)  # ... mapped back to where they were in the source
    gy, gx = np.mgrid[0:H + step:step, 0:W + step:step].astype(float)
    v = np.stack([gx.ravel(), gy.ravel()], -1)  # (M,2)
    d2 = ((v[:, None, :] - p[None, :, :]) ** 2).sum(-1)  # (M,N)
    w = 1.0 / (d2 ** a + eps)
    ws = w.sum(1, keepdims=True)
    ps = (w[..., None] * p[None]).sum(1) / ws
    qs = (w[..., None] * q[None]).sum(1) / ws
    ph = p[None] - ps[:, None]  # (M,N,2)
    qh = q[None] - qs[:, None]
    vp = v - ps  # (M,2)
    # rigid: f_r(v) = sum_i qh_i * A_i, with A_i = w_i [ph_i; -ph_i^perp][vp; -vp^perp]^T
    ph_perp = np.stack([-ph[..., 1], ph[..., 0]], -1)
    vp_perp = np.stack([-vp[:, 1], vp[:, 0]], -1)
    # A_i is 2x2: rows (ph_i, -ph_i_perp) dotted with columns (vp, -vp_perp)
    a11 = (ph * vp[:, None]).sum(-1)
    a12 = (ph * -vp_perp[:, None]).sum(-1)
    a21 = (-ph_perp * vp[:, None]).sum(-1)
    a22 = (-ph_perp * -vp_perp[:, None]).sum(-1)
    fx = (w * (qh[..., 0] * a11 + qh[..., 1] * a21)).sum(1)
    fy = (w * (qh[..., 0] * a12 + qh[..., 1] * a22)).sum(1)
    fr = np.stack([fx, fy], -1)
    n = np.linalg.norm(fr, axis=1, keepdims=True)
    out = np.linalg.norm(vp, axis=1, keepdims=True) * fr / np.maximum(n, 1e-9) + qs
    ox = out[:, 0].reshape(gy.shape); oy = out[:, 1].reshape(gy.shape)
    # upsample the coarse map to full resolution
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    sx = ndi.map_coordinates(ox, [yy / step, xx / step], order=1, mode="nearest")
    sy = ndi.map_coordinates(oy, [yy / step, xx / step], order=1, mode="nearest")
    return sy, sx

def sample(L, sy, sx, order=1):
    p, a = L
    pa = np.stack([ndi.map_coordinates(p[..., k], [sy, sx], order=order, mode="constant") for k in range(p.shape[-1])], -1)
    aa = ndi.map_coordinates(a, [sy, sx], order=order, mode="constant")
    return pa, np.clip(aa, 0, 1)

def mls_warp(L, src, dst, step=4, a=1.0, order=1):
    sy, sx = mls_field(src, dst, L[1].shape, step, a)
    return sample(L, sy, sx, order)
