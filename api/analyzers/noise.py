import io
import numpy as np
from PIL import Image
from scipy import ndimage


def check_noise(image_bytes: bytes) -> dict:
    """Noise profile analysis with smooth-region micro-texture and saturation checks.

    Screen recaptures add micro-texture from the backlight/pixel grid that is
    detectable in smooth image regions. Screens also boost color saturation
    significantly compared to real-world scenes.
    """
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    arr = np.array(img.resize((1024, 1024), Image.LANCZOS), dtype=np.float64)

    # Luminance channel
    lum = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]

    # --- Smooth-region micro-texture ---
    # In smooth patches (low overall std), measure high-frequency residual.
    # Screen backlight and pixel grid add texture that real scenes don't have.
    block_sz = 32
    smooth_stds = []
    for by in range(0, 1024 - block_sz, block_sz):
        for bx in range(0, 1024 - block_sz, block_sz):
            patch = lum[by:by + block_sz, bx:bx + block_sz]
            if np.std(patch) < 10:
                hp = patch - ndimage.gaussian_filter(patch, 2.0)
                smooth_stds.append(np.std(hp))

    micro_texture = float(np.mean(smooth_stds)) if smooth_stds else 0.0
    smooth_count = len(smooth_stds)

    # --- Saturation analysis ---
    # Screens boost saturation significantly
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    delta = cmax - cmin
    sat = np.where(cmax > 0, delta / (cmax + 1e-10), 0.0)
    mean_sat = float(np.mean(sat)) * 255  # scale to 0-255 range

    # --- Overall noise level ---
    gray = np.array(img.resize((512, 512), Image.LANCZOS).convert("L"), dtype=np.float64)
    smooth = ndimage.gaussian_filter(gray, sigma=1.0)
    residual = gray - smooth
    noise_std = float(np.std(residual))

    # Scoring: combine micro-texture and saturation signals
    flags = []

    if micro_texture > 2.7 and smooth_count >= 50:
        flags.append("micro_texture")
    if mean_sat > 45:
        flags.append("high_saturation")
    if noise_std < 1.5:
        flags.append("too_smooth")

    if len(flags) >= 2:
        status = "FAIL"
        score_delta = -20
    elif len(flags) == 1:
        status = "WARN"
        score_delta = -10
    else:
        status = "PASS"
        score_delta = 0

    # Build detail string
    parts = []
    if "micro_texture" in flags:
        parts.append(
            f"elevated micro-texture in smooth regions ({micro_texture:.2f})"
        )
    if "high_saturation" in flags:
        parts.append(f"high color saturation ({mean_sat:.1f})")
    if "too_smooth" in flags:
        parts.append(f"suspiciously low noise (std: {noise_std:.2f})")

    if status == "PASS":
        detail = (
            f"Natural noise profile (texture: {micro_texture:.2f}, "
            f"saturation: {mean_sat:.1f}, noise std: {noise_std:.2f})."
        )
    else:
        detail = (
            "Anomalies detected: " + "; ".join(parts) + ". "
            "Possible screen recapture or heavy processing."
        )

    # Primary display value: micro-texture score
    return {
        "id": "noise",
        "label": "Noise Analysis",
        "status": status,
        "score_delta": score_delta,
        "detail": detail,
        "value": round(micro_texture, 3),
        "value_label": "Micro-texture score",
    }
