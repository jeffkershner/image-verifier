# Image Authenticity Verifier

A local forensic analysis tool that checks whether a photo is a genuine camera capture or has been manipulated, re-photographed from a screen, or AI-generated. Upload an image and get a confidence score backed by four independent signal analyzers.

<video src="https://github.com/user-attachments/assets/34384036-c145-4703-bcb7-de4377c2003a" controls autoplay loop muted playsinline width="100%"></video>

## What It Does

The verifier runs four checks against an uploaded image and returns an overall authenticity score (0–100):

- **EXIF Metadata** — Looks for GPS coordinates, camera make/model, timestamps, and editing software signatures (Photoshop, GIMP, Snapseed, etc.).
- **Moiré / Screen Pattern** — Uses 2D FFT to detect the periodic pixel grid that appears when a photo is taken of a screen.
- **Error Level Analysis (ELA)** — Re-compresses the image and measures pixel-level differences. Manipulated regions and re-photographed images produce characteristic error patterns.
- **Noise Analysis** — Examines the high-frequency noise residual. Real cameras produce natural sensor noise; AI-generated images are unnaturally smooth, and screen captures introduce structured periodic noise.

Each analyzer returns a PASS / WARN / FAIL status with a score adjustment. The final score determines the verdict:

| Score   | Verdict |
|---------|---------|
| 70–100  | PASS    |
| 40–69   | WARN    |
| 0–39    | FAIL    |

## Requirements

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose

That's it. Everything runs in containers.

## Running

```bash
git clone <repo-url>
cd image-verifier
docker compose up --build
```

- **Frontend:** http://localhost:3000
- **API docs:** http://localhost:8000/docs

## Supported Formats

JPG, PNG, WebP, HEIC

## Stack

- **Backend:** Python 3.11, FastAPI, Pillow, OpenCV, NumPy, SciPy, pillow-heif
- **Frontend:** React 18, TypeScript, Vite
- **Infra:** Docker Compose (two services, hot reload in dev)
