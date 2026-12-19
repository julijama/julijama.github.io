# The dachshund

Every dog picture on the site (`public/images/dachshund-*.webp`) is made from one clay render,
`design/originals/juma-dachshund.png` (it wore a coral bandana). Two stages:

**Dressing** (this folder): the bandana comes off and a dark burgundy knitted pullover goes on (ribbed
collar, hem and cuffs, shaded from the dog's own lighting), his ears get longer (the far one only below
his chin, so it hangs behind his face and never covers it), and he is cut out of
the background with his soft ground shadow.

**Posing** (`pose/`): the dressed dog is split into layers (tail, raised front leg, the body with the
chest rebuilt behind that leg, a standing far front leg), his right tan eyebrow spot is moved down
onto his forehead (in the render it ran into the outline of his head), his back is levelled, and the
poses are built from the layers: standing on all four paws (with a separate tail so it can wag),
jumping, worried (head low, brows up, tail hanging down), sitting (the rump folds down onto the
floor, the back follows one smooth, gently rounded line, the hind paws tuck under the haunch with a
little shadow, the tail lies on the floor), and the detective holding a magnifying glass (glass and
paw as separate layers so the glass can sweep). The render's tail is short for a dachshund (a real one's is
about as long as he is tall at the shoulder), so every pose draws it out to about 1.4 times its length:
held up in a gentle curve when he stands, hanging down when he's worried, lying along the floor when he
sits (that picture is built 160 px wider on the left to fit it). Where the tail meets the rump, the
render's matte left a faint light line; the rig closes it (`solid_inside` and `heal_join` in `pose/poses.py`). The sitting pose is the only one whose back and hind
legs are made up rather than taken from the render; check it closely after any change. On the pages
he is shown at a real dachshund's size next to Julija (his head about at her knee).

```sh
python3 -m venv /tmp/dog-venv && /tmp/dog-venv/bin/pip install numpy pillow scipy scikit-image opencv-python-headless
export DOG_WORK=$(mktemp -d)
P=/tmp/dog-venv/bin/python
# dressing
$P -I scripts/dachshund/bandana.py  design/originals/juma-dachshund.png "$DOG_WORK"
$P -I scripts/dachshund/matte.py    design/originals/juma-dachshund.png "$DOG_WORK"
$P -I scripts/dachshund/pullover.py design/originals/juma-dachshund.png "$DOG_WORK"
$P -I scripts/dachshund/ears.py     "$DOG_WORK"      # longer ears (px for the near and far ear, default 90 75)
# posing
$P -I scripts/dachshund/pose/layers.py
$P -I scripts/dachshund/pose/poses.py
$P -I scripts/dachshund/pose/export_poses.py public/images design/dachshund/poses
```

That rebuilds every `public/images/dachshund-*.webp` (and the round head for the avatars) and the PNG
masters in `design/dachshund/poses/`, byte for byte. (`export.py` writes the dressed dog before any
posing, `design/dachshund/dachshund-pullover.png`, with the paw up and the old eyebrow; the site no
longer uses it.)

Where things are set: the pullover's shape at the top of `pullover.py`, its colour by `Lk`, `HUE` and
`CH`; the ears in `ears.py`; the eyebrow move in `pose/brow.py`; the poses (warp handles, the glass,
the level back, the worried face, the sitting fold) in `pose/poses.py`. `pose/mls.py` is the moving-least-squares
image warp (Schaefer, McPhail and Warren, 2006) the poses use, and `pose/tail.py` re-poses the tail
along a new centre line (a longer line makes a longer tail). On the page, `src/components/Dachshund.astro` stacks the layers, and
`src/styles/global.css` holds their motion (`.dog-tail`, `.dog-glass`, `.dog-jumping`) with the
pivots measured from these pictures (tail root at 16% / 48.7%, the paw that holds the glass at
79.6% / 70.8%).
