"""Build the Konfirs Akademija lockup (wordmark over AKADEMIJA) as an outline-only SVG."""
import pathlib
import re
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

WORD = str(pathlib.Path(__file__).resolve().parent.parent / "assets" / "konfirs-natpis-crna.svg")
FONT = str(pathlib.Path(__file__).resolve().parent / "node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-500-normal.woff")


def lockup(text="AKADEMIJA", ink="#4b2a9e", out="logo-akademija.svg"):
    src = open(WORD).read()
    body = re.sub(r"^.*?<svg[^>]*>", "", src, flags=re.S).replace("</svg>", "")
    body = re.sub(r"<title>.*?</title>", "", body)
    W, size, base, inset = 483.5, 38.1, 136.7, 3.4
    f = TTFont(FONT)
    gs, cmap, upm = f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm
    k = size / upm
    names = [cmap[ord(c)] for c in text]
    adv = [gs[n].width * k for n in names]
    gap = (W - 2 * inset - sum(adv)) / (len(text) - 1)
    x, paths = inset, []
    for n, a in zip(names, adv):
        pen = SVGPathPen(gs)
        gs[n].draw(TransformPen(pen, (k, 0, 0, -k, x, base)))
        paths.append(pen.getCommands())
        x += a + gap
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} 142">'
            f'<title>Konfirs Akademija</title>{body}'
            f'<path fill="{ink}" d="{" ".join(paths)}"/></svg>')


if __name__ == "__main__":
    open("logo-akademija.svg", "w").write(lockup())
    print("ok")
