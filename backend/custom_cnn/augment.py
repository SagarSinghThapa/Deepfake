"""Custom augmentation helpers for the Custom CNN pipeline."""
import io
import random
from PIL import Image


class RandomJPEG:
    """
    Randomly re-encode a PIL image as JPEG at a random quality.

    Why this matters: the held-out benchmark stores authentic photographs as
    .jpg and synthetic images as .png. Without JPEG augmentation the network
    could learn to associate compression blocking with the "real" class, which
    is a dataset artifact rather than a genuine forensic cue. Applying this to
    BOTH classes during training removes that shortcut.
    """

    def __init__(self, p: float = 0.5, quality=(30, 95)):
        self.p = p
        self.quality = quality

    def __call__(self, img: Image.Image) -> Image.Image:
        if random.random() >= self.p:
            return img
        q = random.randint(int(self.quality[0]), int(self.quality[1]))
        buf = io.BytesIO()
        img.convert("RGB").save(buf, format="JPEG", quality=q)
        buf.seek(0)
        with Image.open(buf) as out:
            return out.convert("RGB")
