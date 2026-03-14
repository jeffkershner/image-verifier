import io
import numpy as np
import cv2
from PIL import Image


def check_moire(image_bytes: bytes) -> dict:
    """Detect screen recapture via edge chromatic aberration and color fringing.

    When a photo is taken of a screen, the screen's RGB sub-pixel layout creates
    distinctive color fringing at edges that differs from natural lens chromatic
    aberration. The red-blue channel variance at edge pixels is significantly
    higher in screen recaptures.
    """
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    arr = np.array(img.resize((1024, 1024), Image.LANCZOS), dtype=np.float64)

    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    gray = np.mean(arr, axis=2).astype(np.uint8)

    # Detect edges
    edges = cv2.Canny(gray, 50, 150)
    edge_pixels = np.where(edges > 0)

    if len(edge_pixels[0]) < 100:
        return {
            "id": "moire",
            "label": "Moiré / Screen Pattern",
            "status": "PASS",
            "score_delta": 0,
            "detail": "Insufficient edges for analysis.",
            "value": 0.0,
            "value_label": "Edge RB variance",
        }

    # Red-Blue channel difference variance at edges
    # Screen sub-pixels create strong RB fringing; real lenses produce less
    rb_diff = r[edge_pixels] - b[edge_pixels]
    rb_variance = float(np.var(rb_diff))

    # Red-Green for additional signal
    rg_diff = r[edge_pixels] - g[edge_pixels]
    rg_variance = float(np.var(rg_diff))

    # Combined score: weight RB more heavily (most discriminative)
    fringe_score = rb_variance * 0.7 + rg_variance * 0.3

    if fringe_score > 380:
        status = "FAIL"
        score_delta = -25
        detail = (
            f"Strong color fringing at edges suggests screen recapture "
            f"(RB variance: {rb_variance:.0f}, RG variance: {rg_variance:.0f})."
        )
    elif fringe_score > 300:
        status = "WARN"
        score_delta = -15
        detail = (
            f"Elevated color fringing at edges "
            f"(RB variance: {rb_variance:.0f}, RG variance: {rg_variance:.0f})."
        )
    else:
        status = "PASS"
        score_delta = 0
        detail = (
            f"Edge color fringing within normal range "
            f"(RB variance: {rb_variance:.0f}, RG variance: {rg_variance:.0f})."
        )

    return {
        "id": "moire",
        "label": "Moiré / Screen Pattern",
        "status": status,
        "score_delta": score_delta,
        "detail": detail,
        "value": round(fringe_score, 1),
        "value_label": "Edge fringe score",
    }
