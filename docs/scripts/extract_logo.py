import fitz  # PyMuPDF
import os
from PIL import Image

from pathlib import Path

ASSETS_DIR = Path(__file__).resolve().parents[1] / "assets"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)
out_logo = ASSETS_DIR / "university_logo.png"

doc = fitz.open(pdf_path)
page = doc[0] # Page 1

# Render page at 300 DPI (zoom = 300/72 ~ 4.166)
zoom = 4.166
mat = fitz.Matrix(zoom, zoom)
pix = page.get_pixmap(matrix=mat)
page1_tmp = ASSETS_DIR / "page1_full.png"
pix.save(page1_tmp)

# Now crop the logo area from page 1
# Let's open with PIL
img = Image.open(page1_tmp)
width, height = img.size

# In page 1, the LPU logo is at the bottom center (around y = 70% to 88%, x = 20% to 80%)
crop_box = (
    int(width * 0.24),
    int(height * 0.71),
    int(width * 0.78),
    int(height * 0.865)
)
logo_img = img.crop(crop_box)
logo_img.save(out_logo)
print(f"Extracted university logo saved to: {out_logo}, size: {logo_img.size}")
