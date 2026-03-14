from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from analyzers.exif import check_exif
from analyzers.moire import check_moire
from analyzers.ela import check_ela
from analyzers.noise import check_noise
from pillow_heif import register_heif_opener
from PIL import Image
import base64
import io
import time

register_heif_opener()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/api/verify")
async def verify_image(file: UploadFile = File(...)):
    start = time.time()
    contents = await file.read()

    signals = [
        check_exif(contents),
        check_moire(contents),
        check_ela(contents),
        check_noise(contents),
    ]

    score = 100
    for signal in signals:
        score += signal["score_delta"]
    score = max(0, min(100, score))

    verdict = "PASS" if score >= 70 else "WARN" if score >= 40 else "FAIL"
    elapsed = round((time.time() - start) * 1000)

    # Generate a browser-safe JPEG preview for formats browsers can't render (HEIC)
    preview = None
    content_type = file.content_type or ""
    filename = (file.filename or "").lower()
    if "heic" in content_type or "heif" in content_type or filename.endswith((".heic", ".heif")):
        img = Image.open(io.BytesIO(contents))
        img.thumbnail((1200, 1200))
        buf = io.BytesIO()
        img.convert("RGB").save(buf, format="JPEG", quality=85)
        preview = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()

    return {
        "score": score,
        "verdict": verdict,
        "elapsed_ms": elapsed,
        "signals": signals,
        "summary": build_summary(verdict, signals),
        "preview": preview,
    }


def build_summary(verdict, signals):
    issues = [s["label"] for s in signals if s["status"] == "FAIL"]
    warnings = [s["label"] for s in signals if s["status"] == "WARN"]
    if verdict == "PASS":
        return "All checks passed. Image appears to be a genuine direct capture."
    parts = []
    if issues:
        parts.append(f"Failed checks: {', '.join(issues)}.")
    if warnings:
        parts.append(f"Warnings: {', '.join(warnings)}.")
    return " ".join(parts) + " Manual review recommended."
