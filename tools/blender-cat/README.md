# Blender pink cat

`build_cat.py` builds the pink cat from simple shapes in Blender, animates a
walk cycle (16 frames) and a paw-lick loop (24 frames), and renders them with a
transparent background into `frames/`.

```bash
pip install bpy          # Blender as a Python module
python build_cat.py test # renders two preview frames
python build_cat.py      # renders all 40 frames
```

The site uses the frames packed into two sprite sheets
(`public/images/cat/walk.webp` and `lick.webp`, each frame 288×206, cropped
from the 360×300 renders at x 26–314, y 47–253). If you change the model,
re-render and rebuild the sheets with the same crop, and keep `STRIDE` in
`src/components/hero/PinkCat.tsx` in sync with the stride the test run prints.
