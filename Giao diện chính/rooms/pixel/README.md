# Pixel art assets

Generated from the original PNG files one directory above with [Pixel Art Fixer](https://github.com/retro-diffusion/pixel-art-fixer/tree/ef376e57e1c272633ca2dbf5f29ec3fcf6596465) by Retro Diffusion (MIT). The originals are retained so that the results are reproducible.

Run from this directory with the repository’s Python package on PYTHONPATH and its requirements installed.

```python
from pathlib import Path
from pixelfixer.api import process

for name in ("school", "wisteria", "orchard", "crossroads"):
    original = Path("..", name + ".png")
    step = 2 if name == "school" else 1.28
    result = process(original.read_bytes(), force_step=step)
    Path(original.name).write_bytes(result["png"])
```

The fixed grid keeps each square memory illustration at 256 × 256 pixels. Maps render at their original logical sizes to preserve door and walking coordinates.

The game loads WebP copies of these four PNGs and the six sky PNGs. They were exported at the original dimensions in Chrome with canvas.toDataURL("image/webp", 0.92). Keep the PNGs as masters.
