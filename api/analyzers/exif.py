import io
import exifread


def check_exif(image_bytes: bytes) -> dict:
    tags = exifread.process_file(io.BytesIO(image_bytes), details=False)

    issues = []
    warnings = []
    score_delta = 0

    # Check GPS
    has_gps = any(k.startswith("GPS") for k in tags)
    if not has_gps:
        warnings.append("No GPS coordinates found")
        score_delta -= 5

    # Check camera make/model
    has_make = "Image Make" in tags
    has_model = "Image Model" in tags
    if not has_make and not has_model:
        warnings.append("No camera make/model found")
        score_delta -= 10

    # Check for editing software
    software = str(tags.get("Image Software", "")).lower()
    editing_keywords = ["photoshop", "gimp", "snapseed", "lightroom", "screenshot",
                        "paint", "canva", "affinity", "capture one"]
    detected_editor = None
    for kw in editing_keywords:
        if kw in software:
            detected_editor = kw.title()
            break

    if detected_editor:
        issues.append(f"Editing software detected: {detected_editor}")
        score_delta -= 20

    # Check timestamp
    has_timestamp = "EXIF DateTimeOriginal" in tags or "Image DateTime" in tags
    if not has_timestamp:
        warnings.append("No timestamp found")
        score_delta -= 5

    # Build detail string
    details = []
    if has_make or has_model:
        make = str(tags.get("Image Make", "")).strip()
        model = str(tags.get("Image Model", "")).strip()
        details.append(f"Device: {make} {model}".strip())
    if has_gps:
        details.append("GPS data present")
    if has_timestamp:
        ts = str(tags.get("EXIF DateTimeOriginal", tags.get("Image DateTime", "")))
        details.append(f"Timestamp: {ts}")
    details.extend(issues)
    details.extend(warnings)

    if not details:
        details.append("No EXIF metadata found")

    if issues:
        status = "FAIL"
    elif warnings:
        status = "WARN"
    else:
        status = "PASS"

    tag_count = len(tags)

    return {
        "id": "exif",
        "label": "EXIF Metadata",
        "status": status,
        "score_delta": score_delta,
        "detail": "; ".join(details),
        "value": tag_count,
        "value_label": "EXIF tags found",
    }
