"""Optimise raw images in assets/ into assets/img/ (AVIF + WebP + JPEG).
Usage: python tools/optimize-images.py   (needs Pillow and ffmpeg with libaom-av1)
Edit JOBS to add or re-crop images. focal = horizontal focal point (0..1) for portrait crops."""
import os, subprocess, tempfile
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets'); OUT = os.path.join(ROOT, 'public', 'assets', 'img')
os.makedirs(OUT, exist_ok=True)

# name, source file, kind, focal-x
SCENES = [
  ('hero-off', 'hero-terminal-off.png', .62), ('hero-on', 'hero-terminal-on.png', .62),
  ('arrival-brake', 'arrival-tirupati-brake.png', .66), ('arrival-dim', 'arrival-tirupati-dim.png', .66),
  ('bus-window', 'bus-side-window.png', .42),
  ('interior-sleeper', 'interior-sleeper.png', .5), ('interior-seater-sleeper', 'interior-seater-sleeper.png', .5),
  ('interior-volvo', 'interior-volvo.png', .5),
  ('safety-side', 'safety-predawn-side..png', .55), ('safety-cockpit', 'safety-cockpit.png', .55),
]
PORTRAITS = [('dest-hyderabad', 'dest-Hyderabad.png'), ('dest-tirupati', 'dest-tirupati.png'),
  ('dest-vijayawada', 'dest-vijayawada.png'), ('dest-vizag', 'dest-vizag.png'),
  ('dest-bengaluru', 'dest-bengaluru.png'), ('dest-chennai', 'dest-chennai.png')] + \
  [(f'story-{i}', f'story-{i}.png') for i in range(1, 7)]

def avif(im, path, crf=30):
  with tempfile.TemporaryDirectory() as d:
    p = os.path.join(d, 'i.png'); im.save(p)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', p, '-c:v', 'libaom-av1', '-still-picture', '1',
                    '-crf', str(crf), '-cpu-used', '6', '-pix_fmt', 'yuv420p', path], check=True)

def emit(im, name, widths, jpeg_w):
  for w in widths:
    r = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS) if w < im.width else im
    r.save(os.path.join(OUT, f'{name}-{w}.webp'), quality=74, method=6)
    avif(r, os.path.join(OUT, f'{name}-{w}.avif'))
    if w == jpeg_w: r.save(os.path.join(OUT, f'{name}-{w}.jpg'), quality=78, optimize=True, progressive=True)

def crop_ratio(im, rw, rh, fx=.5, fy=.5):
  W, H = im.size
  if W / H > rw / rh:
    nw = round(H * rw / rh); x = min(max(round(W * fx - nw / 2), 0), W - nw); return im.crop((x, 0, x + nw, H))
  nh = round(W * rh / rw); y = min(max(round(H * fy - nh / 2), 0), H - nh); return im.crop((0, y, W, y + nh))

for name, f, fx in SCENES:
  im = Image.open(os.path.join(SRC, f)).convert('RGB')
  im = crop_ratio(im, 16, 9)
  emit(im, name, [1600, 960], 1600)
  emit(crop_ratio(im, 4, 5, fx).resize((720, 900), Image.LANCZOS), name + '-m', [720], 720)
for name, f in PORTRAITS:
  im = crop_ratio(Image.open(os.path.join(SRC, f)).convert('RGB'), 4, 5, .5, .55)
  emit(im, name, [800, 480], 800)

# Logo: white background -> transparent; full lockup + mark only
logo = Image.open(os.path.join(SRC, 'Gemini_Generated_Image_idwblvidwblvidwb.png')).convert('RGBA')
px = logo.load()
for y in range(logo.height):
  for x in range(logo.width):
    r, g, b, a = px[x, y]; m = min(r, g, b)
    if m > 235: px[x, y] = (r, g, b, 0)
    elif m > 200: px[x, y] = (r, g, b, int(255 * (235 - m) / 35))
full = logo.crop(logo.getbbox())
full.thumbnail((640, 640), Image.LANCZOS); full.save(os.path.join(OUT, 'logo-full.png'), optimize=True)
full.save(os.path.join(OUT, 'logo-full.webp'), quality=90)
print('done')
