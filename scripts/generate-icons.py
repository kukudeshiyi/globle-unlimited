#!/usr/bin/env python3
"""Convert the user-selected square raster master into the site's icon set.
Requires Pillow. Run from the repository root; source stays outside public/.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import argparse, json
parser = argparse.ArgumentParser()
parser.add_argument('master', type=Path)
args = parser.parse_args()
source = Image.open(args.master).convert('RGBA')
if source.width != source.height or source.width < 512:
    raise SystemExit('Choose a square master of at least 512 × 512 pixels.')
root = Path(__file__).resolve().parent.parent
out = root / 'public/favicon'
out.mkdir(parents=True, exist_ok=True)
background = Image.new('RGBA', source.size, (255, 255, 255, 255))
background.alpha_composite(source)
master = background.convert('RGB')
for size, name in [(16, 'favicon-16x16.png'), (32, 'favicon-32x32.png'), (96, 'favicon-96x96.png'), (180, 'apple-touch-icon.png'), (192, 'android-chrome-192x192.png'), (512, 'android-chrome-512x512.png')]:
    master.resize((size, size), Image.Resampling.LANCZOS).save(out / name, optimize=True)
master.resize((256, 256), Image.Resampling.LANCZOS).save(out / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
manifest = {'name': 'Globle Unlimited', 'short_name': 'Globle Unlimited', 'start_url': '/', 'display': 'browser', 'theme_color': '#f5f8fc', 'background_color': '#f5f8fc', 'icons': [
    {'src': f'/favicon/android-chrome-{size}x{size}.png', 'sizes': f'{size}x{size}', 'type': 'image/png', 'purpose': 'any'} for size in [192, 512]]}
(out / 'site.webmanifest').write_text(json.dumps(manifest, indent=2) + '\n')
# A dedicated share composition; keep text separate from the generated icon master.
share = Image.new('RGB', (1200, 630), '#f5f8fc')
draw = ImageDraw.Draw(share)
font_paths = [Path('/System/Library/Fonts/Supplemental/Arial Bold.ttf'), Path('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')]
font_path = next((p for p in font_paths if p.exists()), None)
if not font_path:
    raise SystemExit('Install an Arial or DejaVu Sans font for the share composition.')
font = lambda size: ImageFont.truetype(str(font_path), size)
draw.rounded_rectangle((40, 40, 1160, 590), radius=32, fill='#ffffff', outline='#dce7ef', width=2)
draw.rounded_rectangle((90, 102, 295, 145), radius=12, fill='#eaf2f9')
draw.text((108, 111), 'DAILY COUNTRY GAME', font=font(16), fill='#216a9c')
draw.text((88, 190), 'Globle', font=font(76), fill='#192b42')
draw.text((88, 278), 'Unlimited', font=font(76), fill='#192b42')
draw.text((92, 400), 'One mystery country.', font=font(25), fill='#56687e')
draw.text((92, 442), 'As many guesses as you need.', font=font(25), fill='#56687e')
draw.text((92, 522), 'globleunlimited.app', font=font(20), fill='#216a9c')
share.paste(master.resize((360, 360), Image.Resampling.LANCZOS), (730, 142))
share.save(root / 'public/images/share.png', optimize=True)
print('Generated ICO, PNG, Apple touch, manifest and 1200×630 share image from', args.master)
