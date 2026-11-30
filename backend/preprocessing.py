import io
from PIL import Image, ImageOps, UnidentifiedImageError
from typing import Tuple

MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB
ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}

class ImageValidationError(ValueError):
    """Raised when an image fails validation (format, corruption, size)."""
    pass

def load_and_validate_image(file_bytes: bytes) -> Image.Image:
    """
    Validates and loads an image from bytes.
    - Rejects files larger than 10 MB.
    - Rejects corrupt or invalid image files.
    - Validates image formats (JPEG, PNG, WEBP).
    - Corrects EXIF orientation if present.
    - Converts image to RGB mode.
    """
    if len(file_bytes) == 0:
        raise ImageValidationError("Empty image file provided.")

    if len(file_bytes) > MAX_FILE_SIZE_BYTES:
        raise ImageValidationError(
            f"Image exceeds the maximum allowed size of {MAX_FILE_SIZE_BYTES // (1024 * 1024)} MB."
        )

    try:
        # Initial probe with Pillow to inspect format and integrity
        with Image.open(io.BytesIO(file_bytes)) as probe_img:
            image_format = probe_img.format
            if not image_format or image_format.upper() not in ALLOWED_FORMATS:
                raise ImageValidationError(
                    f"Unsupported image format: {image_format or 'unknown'}. Allowed: JPEG, PNG, WEBP."
                )
            # Verify internal integrity
            probe_img.verify()
    except (UnidentifiedImageError, SyntaxError) as e:
        raise ImageValidationError("Invalid or corrupted image file.") from e
    except ImageValidationError:
        raise
    except Exception as e:
        raise ImageValidationError(f"Could not read image file: {str(e)}") from e

    # Re-open after verify() (Pillow verify invalidates image state for further reading)
    try:
        img = Image.open(io.BytesIO(file_bytes))
        # Handle EXIF orientation metadata
        img = ImageOps.exif_transpose(img)
        # Ensure RGB mode
        if img.mode != "RGB":
            img = img.convert("RGB")
        # Force load pixel data to ensure no deferred decoding corruption
        img.load()
        return img
    except Exception as e:
        raise ImageValidationError(f"Failed to decode image data: {str(e)}") from e
