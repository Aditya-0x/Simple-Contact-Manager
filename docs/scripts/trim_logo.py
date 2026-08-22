from pathlib import Path
from PIL import Image, ImageOps

ASSETS_DIR = Path(__file__).resolve().parents[1] / "assets"
logo_path = ASSETS_DIR / "university_logo.png"
img = Image.open(logo_path)
# Let's check the crop by trimming whitespace/borders if needed
# Convert to grayscale and find bounding box of non-white pixels
gray = img.convert("L")
# Invert so content is white, background is black
inverted = ImageOps.invert(gray)
# Threshold slightly above white (e.g. 240)
thresh = inverted.point(lambda p: 255 if p > 20 else 0)
bbox = thresh.getbbox()
if bbox:
    # Add small padding
    pad = 10
    w, h = img.size
    crop_bbox = (max(0, bbox[0]-pad), max(0, bbox[1]-pad), min(w, bbox[2]+pad), min(h, bbox[3]+pad))
    cropped = img.crop(crop_bbox)
    cropped.save(logo_path)
    print(f"Auto-trimmed logo saved, new size: {cropped.size}")
else:
    print("No bbox found")
