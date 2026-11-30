"""Draw a small, original pixel-art wool and meat packing workshop."""
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
scale = 4
image = Image.new('RGB', (480, 168), '#a5d5dc')
draw = ImageDraw.Draw(image)

def box(coords, color):
    draw.rectangle(tuple(value * scale for value in coords), fill=color)

def poly(points, color):
    draw.polygon([(x * scale, y * scale) for x, y in points], fill=color)

# Open sky and rolling field keep the building grounded in the existing pasture.
box((0, 27, 119, 41), '#84ad65')
poly([(0, 30), (14, 25), (28, 28), (45, 22), (64, 28), (82, 24), (100, 29), (119, 23), (119, 41), (0, 41)], '#709957')
poly([(0, 34), (22, 29), (44, 33), (68, 27), (91, 33), (119, 28), (119, 41), (0, 41)], '#91b967')
box((6, 33, 10, 33), '#bad27b'); box((26, 36, 29, 36), '#6f9b57'); box((105, 33, 110, 33), '#bad27b')

# Workshop roof, chimney, timber walls and one clear loading bay.
box((81, 8, 87, 20), '#5d4937'); box((83, 5, 88, 7), '#895c45'); box((84, 5, 87, 5), '#b87b58')
poly([(18, 18), (28, 8), (85, 8), (101, 18), (97, 22), (22, 22)], '#384f43')
poly([(24, 17), (31, 11), (82, 11), (94, 18)], '#54765a')
box((26, 19, 91, 34), '#e0cd9e'); box((30, 21, 87, 32), '#e9ddb8')
box((32, 22, 34, 29), '#9b8054'); box((38, 23, 39, 24), '#a67f51'); box((42, 25, 44, 26), '#b5915a'); box((49, 22, 51, 23), '#a67f51')
box((60, 21, 70, 30), '#78a8a0'); box((59, 20, 71, 21), '#405b48'); box((59, 30, 71, 31), '#405b48'); box((64, 21, 65, 30), '#d9cfab')
box((76, 25, 88, 34), '#718b56'); box((78, 26, 86, 34), '#384e3f'); box((80, 26, 81, 31), '#8e744c'); box((84, 26, 85, 31), '#8e744c')
box((23, 32, 96, 35), '#587247'); box((24, 35, 96, 36), '#445b41')

# A short conveyor carries a wool bale and a sealed meat parcel toward dispatch.
box((7, 35, 112, 37), '#404c40'); box((9, 35, 110, 35), '#8d7955'); box((12, 37, 108, 38), '#5c4c3c')
for x in range(13, 108, 9):
    box((x, 35, x + 1, 37), '#b39a67')
box((16, 37, 18, 39), '#343f39'); box((101, 37, 103, 39), '#343f39')
# Wool bale: irregular cream fleece pixels inside a strapped package.
box((36, 27, 44, 33), '#e4d8bd'); box((38, 25, 42, 34), '#f8f0dc'); box((35, 29, 45, 32), '#f2e7cf')
box((36, 26, 44, 26), '#ffffff'); box((35, 30, 45, 30), '#d0c09c'); box((38, 27, 39, 33), '#aa9364')
# Meat crate: visible rose-colored cuts packed into a sturdy timber box.
box((51, 29, 61, 34), '#79563f'); box((52, 30, 60, 33), '#d69c78'); box((53, 28, 56, 31), '#efc5a0'); box((57, 29, 60, 32), '#c77d65')
box((51, 34, 61, 35), '#4e5142'); box((55, 29, 56, 34), '#f0d39a')
# Finished parcels and the dispatch marker complete the process story.
box((70, 33, 75, 35), '#d2b77b'); box((71, 31, 74, 32), '#f5e7bc'); box((79, 32, 84, 35), '#c89161'); box((80, 30, 83, 31), '#e5bd83')
box((91, 20, 97, 29), '#4e684c'); box((92, 21, 96, 25), '#c2d58a'); box((94, 21, 95, 24), '#53734c')
box((89, 19, 98, 20), '#776143'); box((90, 29, 97, 30), '#6a5740')
# Pixel shadows and edge highlights give the machinery depth without tiny lettering.
box((26, 18, 91, 18), '#77945e'); box((24, 34, 96, 34), '#f2e1b7'); box((5, 39, 115, 40), '#648a51')

image.save(root / 'assets' / 'gift-workshop.png', optimize=True)
print('Saved assets/gift-workshop.png (480x168, 4x pixel blocks).')
