import io
import numpy as np
from PIL import Image


def check_ela(image_bytes: bytes) -> dict:
    """Multi-quality JPEG ghost analysis.

    Re-compress the image at multiple JPEG quality levels and measure the error
    at each. Screen recaptures and double-encoded images show a steeper error
    curve across qualities because they've already been through one lossy
    encoding (the screen's display pipeline + camera re-encoding).
    """
    original = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    original = original.resize((1024, 1024), Image.LANCZOS)
    orig_arr = np.array(original, dtype=np.float64)

    # Compute recompression error at multiple quality levels
    qualities = [60, 70, 80, 90, 95]
    ghost_diffs = []
    for q in qualities:
        buf = io.BytesIO()
        original.save(buf, format="JPEG", quality=q)
        buf.seek(0)
        recomp_arr = np.array(Image.open(buf).convert("RGB"), dtype=np.float64)
        diff = np.abs(orig_arr - recomp_arr)
        ghost_diffs.append(float(np.mean(diff)))

    # The slope from Q60 to Q95 — steeper = more prior compression
    ghost_slope = ghost_diffs[0] - ghost_diffs[-1]

    # Also check block-level variance at Q95 for manipulation detection
    buf95 = io.BytesIO()
    original.save(buf95, format="JPEG", quality=95)
    buf95.seek(0)
    recomp95 = np.array(Image.open(buf95).convert("RGB"), dtype=np.float64)
    diff95 = np.abs(orig_arr - recomp95)

    block_size = 32
    h, w = diff95.shape[:2]
    block_means = []
    for y in range(0, h - block_size, block_size):
        for x in range(0, w - block_size, block_size):
            block = diff95[y:y + block_size, x:x + block_size]
            block_means.append(np.mean(block))

    block_means = np.array(block_means)
    block_std = float(np.std(block_means)) if len(block_means) > 0 else 0.0

    if ghost_slope > 2.15 and block_std > 0.3:
        status = "FAIL"
        score_delta = -20
        detail = (
            f"Double-compression signature detected. Error curve slope: {ghost_slope:.2f}, "
            f"block variance: {block_std:.2f}. Image appears re-encoded."
        )
    elif ghost_slope > 2.10:
        status = "WARN"
        score_delta = -15
        detail = (
            f"Elevated recompression error slope ({ghost_slope:.2f}). "
            f"Possible re-encoding or screen recapture."
        )
    else:
        status = "PASS"
        score_delta = 0
        detail = (
            f"Compression profile consistent with direct capture "
            f"(slope: {ghost_slope:.2f}, block variance: {block_std:.2f})."
        )

    return {
        "id": "ela",
        "label": "Error Level Analysis",
        "status": status,
        "score_delta": score_delta,
        "detail": detail,
        "value": round(ghost_slope, 3),
        "value_label": "Ghost slope",
    }
