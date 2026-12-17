# Makes the halftone dot drawings of the name used in index.html and project.html.
# Needs Python with Pillow (pip install pillow) and Outfit[wght].ttf from Google Fonts
# in this folder. Run: python3 make-halftone-name.py
# It writes two files:
#   halftone-name.svg  the big name in the intro
#   halftone-logo.svg  the small name in the top left corner
# Paste each one into the HTML where the old <svg class="..."> is.
# Dots use fill="currentColor", so their colour comes from CSS (--name-colour).
#
# Settings to tweak:
#   size   font size the dots are drawn at
#   step   gap between dot centres (smaller = more dots, easier to read)
#   blur   how soft the letter edges are (bigger = longer fade at the edges)
#   weight font weight (Bold reads best as dots)

from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math

FONT = "Outfit[wght].ttf"


def halftone(text, size, step, blur, weight, css_class):
    scale = 4  # draw big, then shrink, for smooth edges
    font = ImageFont.truetype(FONT, size * scale)
    font.set_variation_by_name(weight)
    ascent, descent = font.getmetrics()
    pad = int(blur * 3) * scale
    width = int(font.getlength(text)) + pad * 2
    height = ascent + descent + pad * 2

    mask = Image.new("L", (width, height), 0)
    ImageDraw.Draw(mask).text((pad, pad), text, font=font, fill=255)
    w, h = width // scale, height // scale
    soft = mask.resize((w, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(blur))
    px = soft.load()

    circles = []
    for y in range(step // 2, h, step):
        for x in range(step // 2, w, step):
            amount = px[x, y] / 255
            if amount < 0.08:
                continue
            # amount ** 1.4 makes dots shrink faster towards the edges
            r = min(step * 0.5, step * 0.66 * amount ** 1.4)
            if r >= step * 0.08:
                circles.append(f'<circle cx="{x}" cy="{y}" r="{r:.1f}"/>')

    return (f'<svg class="{css_class}" viewBox="0 0 {w} {h}" aria-hidden="true" focusable="false">'
            f'<g fill="currentColor">{"".join(circles)}</g></svg>')


open("halftone-name.svg", "w").write(halftone("Kayla Purcell", 144, 5, 4, "Bold", "halftone-name"))
open("halftone-logo.svg", "w").write(halftone("Kayla Purcell", 44, 3, 1.6, "Bold", "halftone-logo"))
print("done")
