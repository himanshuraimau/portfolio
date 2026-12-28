#!/usr/bin/env python3
"""Generate static, theme-aware dithered panoramas from owner-provided photos."""
import json
from pathlib import Path
from PIL import Image, ImageEnhance, ImageOps

ROOT = Path(__file__).resolve().parents[1]
CONFIG = json.loads((ROOT / 'assets/hero-config.json').read_text())
OUTPUT = ROOT / 'public/art'
OUTPUT.mkdir(parents=True, exist_ok=True)

def crop_rect(image, bounds):
    x, y, w, h = bounds
    return image.crop((round(x * image.width), round(y * image.height),
                       round((x + w) * image.width), round((y + h) * image.height)))

def source_raster(image, bounds, size, pre_dithered):
    cropped = crop_rect(image, bounds)
    target_ratio = size[0] / size[1]
    ratio = cropped.width / cropped.height
    if ratio > target_ratio:
        width = round(cropped.height * target_ratio)
        left = (cropped.width - width) // 2
        cropped = cropped.crop((left, 0, left + width, cropped.height))
    else:
        height = round(cropped.width / target_ratio)
        top = (cropped.height - height) // 2
        cropped = cropped.crop((0, top, cropped.width, top + height))
    if pre_dithered:
        return cropped.convert('RGB').resize(size, Image.Resampling.NEAREST)
    clean = cropped.convert('RGB').resize(size, Image.Resampling.LANCZOS)
    clean = ImageEnhance.Color(clean).enhance(0.78)
    return clean.quantize(colors=CONFIG['colors'], dither=Image.Dither.FLOYDSTEINBERG).convert('RGB')

def threshold(x, y, seed):
    n = (x * 374761393 + y * 668265263 + seed * 1442695041) & 0xffffffff
    n = (n ^ (n >> 13)) * 1274126177 & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffff) / 65536

def render(raster, pre_dithered, theme, seed):
    out = Image.new('RGBA', raster.size)
    source = raster.load()
    pixels = out.load()
    width, height = raster.size
    start = CONFIG['dissolveStart']
    end = CONFIG['dissolveEnd']
    def blend(top, bottom, amount):
        return tuple(round(a + (b - a) * amount) for a, b in zip(top, bottom))
    for y in range(height):
        for x in range(width):
            r, g, b = source[x, y]
            if pre_dithered:
                bright = (r + g + b) > 360
                depth = y / max(1, height - 1)
                if theme == 'dark':
                    color = blend((142, 158, 139), (153, 147, 125), depth) if bright else blend((34, 49, 39), (23, 35, 28), depth)
                else:
                    color = blend((250, 240, 225), (236, 198, 170), depth) if bright else blend((130, 100, 87), (57, 76, 62), depth)
            elif theme == 'light':
                color = tuple(round(channel * 0.58 + paper * 0.42) for channel, paper in zip((r, g, b), (245, 240, 230)))
            else:
                color = (r, g, b)
            progress = (y / max(1, height - 1) - start) / (end - start)
            progress = max(0, min(1, progress))
            keep = 1 - (progress * progress * (3 - 2 * progress))
            alpha = 255 if y < height - 1 and threshold(x, y, seed) < keep else 0
            pixels[x, y] = (*color, alpha)
    return out

for scene in CONFIG['scenes']:
    path = ROOT / scene['source']
    if not path.is_file():
        for suffix in ('-dark.webp', '-light.webp', '-dark-mobile.webp', '-light-mobile.webp'):
            (OUTPUT / f"{scene['name']}{suffix}").unlink(missing_ok=True)
        print(f"Skipping {scene['name']}: missing {path}")
        continue
    with Image.open(path) as original:
        image = ImageOps.exif_transpose(original)
        for label, bounds, size in (
            ('', scene['desktopCrop'], CONFIG['desktopSize']),
            ('-mobile', scene['mobileCrop'], CONFIG['mobileSize']),
        ):
            raster = source_raster(image, bounds, tuple(size), scene.get('preDithered', False))
            for theme in ('dark', 'light'):
                destination = OUTPUT / f"{scene['name']}-{theme}{label}.webp"
                render(raster, scene.get('preDithered', False), theme, scene['seed']).save(
                    destination, 'WEBP', lossless=True, method=6)
                print(destination.relative_to(ROOT), destination.stat().st_size, 'bytes')

# The portfolio's existing two-color prints need purpose-sized thumbnails;
# browser downscaling of their fine dot grid produces visible moiré.
thumbs = ROOT / 'public/prints/thumbs'
thumbs.mkdir(parents=True, exist_ok=True)
for name in ('rooftops', 'palm', 'hills'):
    source = ROOT / f'public/prints/{name}.webp'
    if not source.is_file():
        continue
    with Image.open(source) as original:
        print_image = original.convert('RGB')
        for width, height in ((390, 132), (768, 261)):
            reduced = print_image.resize((width, height), Image.Resampling.BOX)
            reduced = reduced.quantize(colors=16, dither=Image.Dither.NONE).convert('RGB')
            destination = thumbs / f'{name}-{width}.webp'
            reduced.save(destination, 'WEBP', lossless=True, method=6)
            print(destination.relative_to(ROOT), destination.stat().st_size, 'bytes')
