"""Create the five alpha WebP cutouts from the supplied product photographs.

Run with Python, Pillow and NumPy. The hand-drawn masks are specific to these five
references. Numbered replacement files must use the same original framing.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / ".codex-assets" / "products" / "raw"
MASTERS = RAW.parent / "masters"
OUTPUT = ROOT / "public" / "rebranding" / "products"
RECIPES = {
    "review-plate": (
        "01-placa-avaliacoes-google", "placa-google-nfc-avaliacao.jpg", (1000, 1000),
        [[(491, 782), (581, 240), (597, 214), (618, 207), (927, 204),
          (948, 211), (958, 231), (954, 261), (902, 755), (963, 758), (974, 766),
          (971, 777), (887, 841), (867, 848), (509, 816), (492, 808)]],
    ),
    "google-nfc-card": (
        "02-cartao-nfc-google", "cartoes-google-nfc-personalizados.png", (500, 500),
        [[(33, 126), (224, 68), (235, 70), (242, 81), (325, 398), (327, 407),
          (320, 414), (145, 456), (133, 457), (125, 446), (31, 138)]],
    ),
    "business-cards": (
        "03-cartao-visita", "cartoes-de-visita-personalizado.webp", (800, 800),
        [[(150, 71), (650, 71), (650, 356), (150, 356)],
         [(150, 438), (650, 438), (650, 723), (150, 723)]],
    ),
    "custom-apparel": (
        "04-tshirts-moletons-casacos", "t-shirt-personalizada.webp", (450, 538),
        [[(139, 53), (159, 24), (171, 20), (267, 19), (288, 30), (302, 47), (306, 55),
          (372, 80), (399, 106), (416, 138), (428, 185), (439, 231), (366, 242),
          (356, 314), (355, 400), (360, 478), (371, 536), (72, 536), (88, 469),
          (97, 408), (101, 332), (94, 225), (17, 233), (22, 186), (39, 139),
          (64, 104), (95, 75)]],
    ),
    "custom-mug": (
        "05-caneca-e-acessorios", "caneca-personalizada.webp", (610, 610),
        [[(113, 169), (117, 163), (156, 161), (346, 161), (360, 164), (365, 205),
          (389, 204), (417, 208), (440, 223), (459, 249), (473, 279), (481, 311),
          (482, 344), (474, 375), (458, 398), (438, 415), (412, 424), (388, 424),
          (361, 415), (359, 459), (346, 464), (288, 470), (160, 470), (119, 465), (113, 458)]],
    ),
}
MUG_HANDLE = [(364, 269), (382, 232), (398, 228), (420, 237), (438, 252),
              (451, 274), (461, 301), (465, 329), (459, 357), (445, 381),
              (426, 397), (403, 405), (391, 403), (373, 389), (365, 376)]


def polygon_mask(size, outlines, holes=()):
    # Rasterise paths at 4× before resolving to the original pixel grid.
    scale = 4
    mask = Image.new("L", (size[0] * scale, size[1] * scale))
    pen = ImageDraw.Draw(mask)
    for polygons, fill in ((outlines, 255), (holes, 0)):
        for polygon in polygons:
            pen.polygon([(round(x * scale), round(y * scale)) for x, y in polygon], fill=fill)
    return mask.resize(size, Image.Resampling.LANCZOS)


def soft_key(values, floor, ceiling):
    return np.clip((values - floor) / (ceiling - floor), 0, 1)


def refine_matte(slug, photo, path):
    """Use colour only near the traced edge, keeping the interior photograph opaque."""
    red, green, blue = np.asarray(photo, dtype=np.float32)[:, :, :3].transpose(2, 0, 1)
    if slug == "review-plate":
        key = soft_key(247 - np.maximum.reduce([red, green, blue]), 16, 75)
    elif slug == "custom-apparel":
        key = soft_key(np.minimum(blue - red, (blue - green) * 1.5), 6, 28)
    elif slug == "custom-mug":
        key = soft_key(red - blue, 11, 35)
    else:
        return path

    inner = np.asarray(path.filter(ImageFilter.MinFilter(7)), dtype=np.float32)
    # Only the t-shirt gains a two-pixel search band for places where it reaches outside the trace.
    near = path.filter(ImageFilter.MaxFilter(5)) if slug == "custom-apparel" else path
    edge = np.asarray(near, dtype=np.float32) * key
    return Image.fromarray(np.rint(np.maximum(inner, edge)).astype(np.uint8))


def clean_edge_colour(photo, matte):
    """Replace background-contaminated RGB only on semitransparent boundary pixels."""
    rgb = np.asarray(photo.convert("RGB").filter(ImageFilter.UnsharpMask(radius=.8, percent=44, threshold=3))).copy()
    alpha = np.asarray(matte)
    padded_alpha = np.pad(alpha, 2)
    padded_rgb = np.pad(rgb, ((2, 2), (2, 2), (0, 0)), mode="edge")
    height, width = alpha.shape
    edge = (alpha > 0) & (alpha < 248)
    for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1),
                   (0, 2), (2, 0), (0, -2), (-2, 0)):
        ys, xs = slice(2 + dy, 2 + dy + height), slice(2 + dx, 2 + dx + width)
        match = edge & (padded_alpha[ys, xs] >= 248)
        rgb[match] = padded_rgb[ys, xs][match]
        edge &= ~match
    cleaned = Image.fromarray(rgb)
    cleaned.putalpha(matte)
    return cleaned


def neutralise_printed_details(slug, photo):
    if slug == "review-plate":
        # Cover the code and its callout, leaving the genuine NFC icon visible.
        detail = ImageDraw.Draw(photo)
        detail.polygon([(716, 540), (875, 560), (856, 727), (697, 706)], fill="#29272d")
        detail.rounded_rectangle((756, 600, 824, 650), radius=8, outline="#8e8381", width=2)
        detail.line([(776, 625), (789, 635), (806, 611)], fill="#dfb876", width=4)
    elif slug == "google-nfc-card":
        # Reconstruct only the portion of the print hidden by the hand.
        area = [(85, 351), (308, 297), (332, 419), (117, 470)]
        fill_mask = polygon_mask(photo.size, [area])
        lighting = Image.linear_gradient("L").resize(photo.size)
        paper = ImageOps.colorize(lighting, "#e5e5ee", "#babdcb")
        photo.paste(paper, mask=fill_mask)
        detail = ImageDraw.Draw(photo)
        detail.line([(125, 386), (272, 350)], fill="#999eab", width=3)
        detail.line([(130, 402), (242, 374)], fill="#a4a8b5", width=2)


def render(slug, recipe):
    stem, supplied_name, size, outlines = recipe
    matches = sorted(RAW.glob(stem + ".*"))
    if len(matches) > 1:
        raise ValueError(f"Ambiguous source for {stem}: {matches}")
    source = matches[0] if matches else RAW / supplied_name

    with Image.open(source) as original:
        photo = ImageOps.exif_transpose(original).convert("RGBA")
    if photo.size != size:
        raise ValueError(f"{source.name}: expected the calibrated framing {size}, found {photo.size}")

    matte = polygon_mask(size, outlines, [MUG_HANDLE] if slug == "custom-mug" else [])
    matte = refine_matte(slug, photo, matte)
    neutralise_printed_details(slug, photo)
    if slug != "google-nfc-card":
        matte = ImageChops.multiply(matte, photo.getchannel("A"))
    photo = clean_edge_colour(photo, matte)
    cutout = photo.crop(photo.getbbox())

    # Keep the full native crop, use one upsampling step, then export from the lossless master.
    ratio = 1500 / max(cutout.size)
    resized = cutout.resize(tuple(round(side * ratio) for side in cutout.size), Image.Resampling.LANCZOS)
    master = Image.new("RGBA", (1600, 1600))
    master.alpha_composite(resized, ((1600 - resized.width) // 2, (1600 - resized.height) // 2))
    master.save(MASTERS / f"{slug}.png", optimize=True)
    final = master.resize((1440, 1440), Image.Resampling.LANCZOS)
    final.save(OUTPUT / f"{slug}.webp", quality=94, method=6, alpha_quality=100)
    mobile = master.resize((768, 768), Image.Resampling.LANCZOS)
    mobile.save(OUTPUT / f"{slug}-768.webp", "WEBP", quality=92, method=6, alpha_quality=100)
    print(f"{slug}: native crop {cutout.width} x {cutout.height}; 1600 master, 1440 and 768 WebP")


if __name__ == "__main__":
    MASTERS.mkdir(parents=True, exist_ok=True)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, recipe in RECIPES.items():
        render(name, recipe)
