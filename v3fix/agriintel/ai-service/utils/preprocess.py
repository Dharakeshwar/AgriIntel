"""
utils/preprocess.py
Image preprocessing for CNN inference.
Input  : raw bytes (JPEG / PNG / WEBP)
Output : numpy array of shape (1, 224, 224, 3), float32, values in [0, 1]
"""

import io
import numpy as np
from PIL import Image

TARGET_SIZE = (64, 64)   # matches CNN_Model64.h5 trained on 64×64 images


def preprocess_image(img_bytes: bytes) -> np.ndarray:
    """
    1. Open image from bytes
    2. Convert to RGB (handles RGBA / grayscale / palette images)
    3. Resize to 224×224 using LANCZOS resampling
    4. Normalize pixel values to [0.0, 1.0]
    5. Add batch dimension → shape (1, 224, 224, 3)
    """
    img = Image.open(io.BytesIO(img_bytes))

    # Ensure RGB
    if img.mode != "RGB":
        img = img.convert("RGB")

    # Resize
    img = img.resize(TARGET_SIZE, Image.LANCZOS)

    # To numpy float32
    arr = np.array(img, dtype=np.float32)

    # Normalize [0, 255] → [0.0, 1.0]
    arr = arr / 255.0

    # Add batch dimension
    arr = np.expand_dims(arr, axis=0)   # (1, 224, 224, 3)

    return arr


def preprocess_from_path(image_path: str) -> np.ndarray:
    """Convenience wrapper when image is on disk."""
    with open(image_path, "rb") as f:
        return preprocess_image(f.read())
