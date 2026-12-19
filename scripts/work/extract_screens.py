"""Cut the app screens out of Julija's phone mockups, so the Work pages can show each screen on its own,
in the site's own device frames (src/components/work/Device.astro).

Her Swapy and e-shop pictures show the screens inside drawn iPhones. Each phone's black bezel is found
(a ring of near-black pixels, about twice as tall as it is wide); the screen is what the ring encloses.
The screen is cut out a few pixels inside the bezel, and the pixels the bezel covered (the notch with its
camera, the round corners) are filled with the nearest screen colour, so the frame can draw its own corners and
camera island over them. Phones that overlap another phone are skipped (their ring is not closed).

    python3 scripts/work/extract_screens.py <folder with the old site's PNGs>

The folder holds the PNGs from the julijama/julijama.github.io repository (images/), named with "/"
replaced by "_" (swapy-gallery/4.png -> swapy-gallery_4.png). Writes src/assets/work/<project>/<name>.webp.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

Image.MAX_IMAGE_PIXELS = 80_000_000
QUALITY = 90

# source file -> (project, names of the phones from left to right; None skips a phone)
SOURCES = {
    "swapy-gallery_1.png": ("swapy", ["screen-welcome-1", "screen-welcome-2", "screen-welcome-3"]),
    "swapy-gallery_2.png": ("swapy", [None, None, "screen-login"]),
    "swapy-gallery_3.png": ("swapy", ["screen-interests", "screen-hobbies", "screen-about-you", "screen-done"]),
    "swapy-gallery_4.png": ("swapy", ["screen-home", "screen-teaching", "screen-learning"]),
    "swapy-gallery_5.png": ("swapy", ["screen-lesson-about", "screen-lesson-curriculum", "screen-lesson-forum", "screen-lesson-reviews"]),
    "facewash-gallery_3.png": ("eshop", ["screen-search"]),
    "facewash-gallery_4.png": ("eshop", ["screen-product"]),
    "facewash-gallery_5.png": ("eshop", ["screen-bag"]),
}


def phones(rgb: np.ndarray):
    """Screens in the picture, left to right: (box, mask of the screen inside the box)."""
    dark = rgb.max(-1) < 40
    lab, _ = ndi.label(dark)
    found = []
    for k, sl in enumerate(ndi.find_objects(lab)):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if h < 300 or not 1.9 < h / w < 2.3:
            continue
        ring = lab[sl] == k + 1
        inner = ndi.binary_fill_holes(ring) & ~ring
        if inner.sum() < 0.8 * h * w:  # not a closed ring: a phone half behind another one
            continue
        # the screen is the one big area inside the ring; small ones (the camera lens drawn in the notch) go
        parts, n = ndi.label(inner)
        inner = parts == 1 + int(np.argmax(ndi.sum(inner, parts, range(1, n + 1))))
        ys, xs = np.nonzero(inner)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        found.append(((sl[0].start + y0, sl[1].start + x0, sl[0].start + y1, sl[1].start + x1), inner[y0:y1, x0:x1]))
    return sorted(found, key=lambda f: f[0][1])


def cut(rgb: np.ndarray, box, mask: np.ndarray, inset: int = 3) -> Image.Image:
    y0, x0, y1, x1 = box
    crop = rgb[y0:y1, x0:x1]
    # stay clear of the soft edge where the screen meets the bezel
    good = ndi.binary_erosion(mask, iterations=inset)
    # every other pixel (the notch, the corners, that edge) takes the colour of the nearest screen pixel
    _, (iy, ix) = ndi.distance_transform_edt(~good, return_indices=True)
    filled = crop[iy, ix]
    filled = filled[inset:-inset, inset:-inset]
    return Image.fromarray(filled.astype(np.uint8), "RGB")


def main() -> None:
    src = Path(sys.argv[1])
    out = Path(__file__).resolve().parents[2] / "src" / "assets" / "work"
    for file, (project, names) in SOURCES.items():
        rgb = np.asarray(Image.open(src / file).convert("RGB"))
        found = phones(rgb)
        if len(found) != len(names):
            raise SystemExit(f"{file}: found {len(found)} phones, expected {len(names)}")
        for (box, mask), name in zip(found, names):
            if name is None:
                continue
            im = cut(rgb, box, mask)
            dest = out / project / f"{name}.webp"
            im.save(dest, quality=QUALITY, method=6)
            print(f"{project}/{name}: {im.size[0]} x {im.size[1]}")


if __name__ == "__main__":
    main()
