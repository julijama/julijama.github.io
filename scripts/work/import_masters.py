"""Turn Julija's project images into the masters the Work pages are built from.

The pictures are her own: the screens, wireframes, moodboards and evaluations from the case studies on
her earlier julijamartinkute.com (the `images/` folder of the julijama/julijama.github.io repository).
This copies them, as high-quality WebP no larger than MAX pixels on either side, to src/assets/work/,
where Astro makes the sizes the page needs at build time.

    python3 scripts/work/import_masters.py <folder with the downloaded PNGs> [name ...]

The folder holds the PNGs downloaded from the old site, named with "/" replaced by "_" and spaces by "-"
(eloop/after-1.png -> eloop_after-1.png, votura/Data Source.png -> votura_Data-Source.png). Name masters
at the end to import only those. (Her old project covers and phone mockups are no longer used: the Work
pages show each screen in the site's own device frames.)

Screens ("screen-..." masters, shown in the site's device frames) are capped in width only, so a long
scrolling page keeps its full height; "part" cuts one screen out of a picture of several screens side by
side (split at the dark gaps between them). The phone screens of Swapy and the e-shop are cut out of her
mockups by extract_screens.py.
"""
import sys
from pathlib import Path

from PIL import Image

Image.MAX_IMAGE_PIXELS = 60_000_000
MAX = 2400
QUALITY = 90

# master name -> ("old", file in the old site's images/ folder[, options])
SOURCES = {
    "eloop/before-booking": ("old", "eloop_before-2.png"),
    "eloop/after-booking": ("old", "eloop_after-2.png"),
    "eloop/before-list": ("old", "eloop_before-1.png"),
    "eloop/after-list": ("old", "eloop_after-1.png"),
    "eloop/heuristic-evaluation": ("old", "eloop-heuristic-evaluation.png"),
    "eloop/wireframes": ("old", "eloop-low-fidelity.png"),
    "eloop/explorations": ("old", "eloop-example-2.png"),
    "eloop/moodboard": ("old", "eloop-slider_eloop-moodboard.png"),
    "swapy/moodboard": ("old", "swapy-slider_Swapy-moodboard.png"),
    "votura/wireframe-sign-in": ("old", "signup-wireframe.png"),
    "votura/wireframe-dashboard": ("old", "wireframe-votura.png"),
    "votura/style-guide": ("old", "votura-asset.png"),
    "eshop/persona": ("old", "facewash-persona.png"),
    "eshop/moodboard": ("old", "facewash-slider_eshop-moodboard.png"),
    "eshop/wireframe": ("old", "facewash-slider_eshop-wireframe.png"),
    "camera/moodboard": ("old", "rd.png"),
    # the screens on their own, for the device frames
    "eloop/screen-list": ("old", "eloop_after-1.png", {"part": 0}),
    "eloop/screen-map": ("old", "eloop_after-1.png", {"part": 1}),
    "eloop/explorations-early": ("old", "eloop-example-1.png"),
    "votura/screen-overview": ("old", "votura_Dashboard.png"),
    "votura/screen-reports": ("old", "votura_Reports.png"),
    "votura/screen-projects": ("old", "votura_Projects.png"),
    "votura/screen-data-sources": ("old", "votura_Data-Source.png"),
    "votura/screen-messages": ("old", "votura_Message.png"),
    "camera/screen-welcome": ("old", "red-camera_Welcome-Page.png"),
    "camera/screen-find": ("old", "red-camera_Home-Page.png"),
    "camera/screen-collection": ("old", "red-camera_Product-Deatils.png"),
}


def part(im: Image.Image, index: int) -> Image.Image:
    """The index-th of several screens side by side, split where whole columns are dark or empty."""
    import numpy as np

    a = np.asarray(im.convert("RGBA")).astype(int)
    gap = ((a[..., :3].mean(-1) < 60) | (a[..., 3] < 20)).mean(0) > 0.9
    runs, start = [], None
    for x, g in enumerate(list(gap) + [True]):
        if not g and start is None:
            start = x
        elif g and start is not None:
            if x - start > 100:  # a screen, not a sliver
                runs.append((start, x))
            start = None
    x0, x1 = runs[index]
    return im.crop((x0, 0, x1, im.height))


def main() -> None:
    old = Path(sys.argv[1])
    only = set(sys.argv[2:])
    out = Path(__file__).resolve().parents[2] / "src" / "assets" / "work"
    for name, (where, file, *rest) in SOURCES.items():
        if only and name not in only:
            continue
        opts = rest[0] if rest else {}
        src = old / file
        im = Image.open(src)
        if "part" in opts:
            im = part(im, opts["part"])
        if "/screen-" in name and "A" in im.getbands():
            im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox())  # no empty rows or columns
        im = im.convert("RGBA") if "A" in im.getbands() or im.mode == "P" else im.convert("RGB")
        # drop an alpha channel that is fully opaque anyway
        if im.mode == "RGBA" and im.getchannel("A").getextrema() == (255, 255):
            im = im.convert("RGB")
        scale = min(1.0, MAX / (im.width if "/screen-" in name else max(im.size)))
        if scale < 1:
            im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
        dest = out / f"{name}.webp"
        dest.parent.mkdir(parents=True, exist_ok=True)
        im.save(dest, "WEBP", quality=QUALITY, method=6)
        print(f"{name:28} {im.width}x{im.height} {im.mode:4} {dest.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
