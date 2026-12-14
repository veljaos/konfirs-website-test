"""Generate five certificate design directions (A4 landscape) as HTML+SVG.

All geometry is in millimetres (viewBox 0 0 297 210). Security features:
guilloche bands and rosettes, microtext, latent image (phase-shifted line
field), a per-document pattern seeded from the SHA-256 of the certificate
data, QR verification code and an e-signature field for Liro Bridge (PAdES).
"""
import hashlib
import math
import random
from pathlib import Path

import contourpy
import numpy as np
import qrcode

OUT = Path(__file__).parent / "out"
OUT.mkdir(exist_ok=True)


def node_modules():
    """Where the self-hosted fonts are, whoever installed them and where.

    The reference layout kept `node_modules` beside the Python files; this
    repository keeps it one level up, beside `package.json`, and the Docker
    image keeps it beside the package again. A font that is merely asked for
    and not found is the worst outcome of all, because the page still renders,
    in whatever the machine happens to have, and only a pixel comparison
    notices.
    """
    here = Path(__file__).resolve().parent
    for base in (here, here.parent):
        if (base / "node_modules").is_dir():
            return base / "node_modules"
    raise FileNotFoundError(
        "the document fonts are not installed: run `npm ci` in documents/"
    )


def font_links(css_fonts):
    """Stylesheet links as absolute file URLs, so the page finds its fonts
    wherever the HTML is written."""
    base = node_modules()
    return "".join(
        f'<link rel="stylesheet" href="{(base / "@fontsource" / (f + ".css")).as_uri()}">'
        for f in css_fonts
    )

D = dict(
    org="Primer Akademija",
    title="Sertifikat",
    sub="o završenoj obuci",
    lead="Ovim se potvrđuje da je",
    name="Jelena Marković",
    done="uspešno završila obuku",
    course="Obračun zarada i poreza po odbitku u praksi",
    detail="u trajanju od 24 časa, od 10. do 12. novembra 2026. godine, u Beogradu",
    number="SRT-2026-00417",
    issued="Beograd, 12. novembar 2026.",
    signer="Petar Petrović, direktor",
    url="provera.primer.rs/SRT-2026-00417",
)
HASH = hashlib.sha256(
    f"{D['name']}|{D['number']}|{D['course']}|{D['detail']}".encode()
).hexdigest()
SEED = int(HASH[:16], 16)
MICRO = (
    f"{D['title'].upper()} {D['sub'].upper()} · {D['number']} · {D['name'].upper()} · "
    f"SHA-256 {HASH[:32]} · "
)
SIGN_NOTE = "Elektronski potpisan dokument (PAdES). Svaka izmena posle potpisivanja poništava potpis."


# ---------------------------------------------------------------- helpers
def pd(pts, close=False):
    s = "M" + " L".join(f"{x:.3f},{y:.3f}" for x, y in pts)
    return s + (" Z" if close else "")


def plen(pts):
    return sum(math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1))


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;")


def micro_line(x, y, w, fs, color, text=MICRO, anchor="start", op=1):
    n = int(w / (fs * 0.52) / len(text)) + 1
    s = (text * n)[: int(w / (fs * 0.5))]
    return (
        f'<text x="{x}" y="{y}" font-family="IBM Plex Mono" font-size="{fs}" fill="{color}" '
        f'opacity="{op}" textLength="{w:.2f}" lengthAdjust="spacingAndGlyphs">{esc(s)}</text>'
    )


def micro_path(pid, pts, fs, color, text=MICRO, close=True, weight=500):
    L = plen(pts + ([pts[0]] if close else []))
    s = (text * (int(L / (fs * 0.55) / len(text)) + 2))[: int(L / (fs * 0.6))]
    return (
        f'<path id="{pid}" d="{pd(pts, close)}" fill="none"/>'
        f'<text font-family="IBM Plex Mono" font-weight="{weight}" font-size="{fs}" fill="{color}">'
        f'<textPath href="#{pid}" textLength="{L * 0.995:.2f}" lengthAdjust="spacing">{esc(s)}</textPath></text>'
    )


def circle_pts(cx, cy, r, n=720, start=-math.pi / 2):
    return [(cx + r * math.cos(start + 2 * math.pi * i / n), cy + r * math.sin(start + 2 * math.pi * i / n)) for i in range(n)]


def superellipse(cx, cy, a, b, n, N=4000):
    dense = []
    for i in range(N * 4):
        t = 2 * math.pi * i / (N * 4)
        c, s = math.cos(t), math.sin(t)
        dense.append((cx + a * math.copysign(abs(c) ** (2 / n), c), cy + b * math.copysign(abs(s) ** (2 / n), s)))
    dense.append(dense[0])
    cum = [0.0]
    for i in range(len(dense) - 1):
        cum.append(cum[-1] + math.dist(dense[i], dense[i + 1]))
    L = cum[-1]
    out, j = [], 0
    for k in range(N):
        target = L * k / N
        while cum[j + 1] < target:
            j += 1
        f = (target - cum[j]) / max(cum[j + 1] - cum[j], 1e-9)
        out.append((dense[j][0] + f * (dense[j + 1][0] - dense[j][0]), dense[j][1] + f * (dense[j + 1][1] - dense[j][1])))
    normals = []
    for k in range(N):
        x0, y0 = out[k - 1]
        x1, y1 = out[(k + 1) % N]
        dx, dy = x1 - x0, y1 - y0
        l = math.hypot(dx, dy) or 1
        normals.append((dy / l, -dx / l))
    return out, normals


def band(cx, cy, a, b, n, width, lines, K, K2, stroke, color, op=1, N=4000):
    """Interwoven guilloche rope following a rounded-rectangle loop."""
    pts, nor = superellipse(cx, cy, a, b, n, N)
    half = width / 2
    d = []
    for i in range(lines):
        ph = 2 * math.pi * i / lines
        line = []
        for k in range(N):
            u = 2 * math.pi * k / N
            off = half * (0.62 * math.sin(K * u + ph) + 0.38 * math.sin(K2 * u - 2 * ph))
            line.append((pts[k][0] + nor[k][0] * off, pts[k][1] + nor[k][1] * off))
        d.append(pd(line, True))
    return f'<path d="{" ".join(d)}" fill="none" stroke="{color}" stroke-width="{stroke}" opacity="{op}"/>'


def rosette(cx, cy, R, amp, lines, k1, k2, stroke, color, op=1, steps=1600, amp2=0.45, twist=1):
    d = []
    for i in range(lines):
        ph = 2 * math.pi * i / lines
        pts = []
        for s in range(steps):
            t = 2 * math.pi * s / steps
            r = R + amp * math.sin(k1 * t + ph) * (1 + amp2 * math.sin(k2 * t - twist * ph))
            pts.append((cx + r * math.cos(t), cy + r * math.sin(t)))
        d.append(pd(pts, True))
    return f'<path d="{" ".join(d)}" fill="none" stroke="{color}" stroke-width="{stroke}" opacity="{op}"/>'


def hypo(cx, cy, R, r, dd, scale, stroke, color, op=1, steps=6000, rot=0):
    g = math.gcd(R, r)
    turns = r // g
    pts = []
    for s in range(steps + 1):
        t = 2 * math.pi * turns * s / steps
        x = (R - r) * math.cos(t) + dd * math.cos((R - r) / r * t)
        y = (R - r) * math.sin(t) - dd * math.sin((R - r) / r * t)
        xr = x * math.cos(rot) - y * math.sin(rot)
        yr = x * math.sin(rot) + y * math.cos(rot)
        pts.append((cx + xr * scale, cy + yr * scale))
    return f'<path d="{pd(pts)}" fill="none" stroke="{color}" stroke-width="{stroke}" opacity="{op}"/>'


def wave_field(x0, y0, w, h, pitch, amp, lam, phase, stroke, color, op=1, drift=0.0, step=0.5):
    d = []
    y = y0
    row = 0
    while y <= y0 + h:
        pts = []
        x = x0
        while x <= x0 + w + 1e-6:
            pts.append((x, y + amp * math.sin(2 * math.pi * x / lam + phase + drift * row)))
            x += step
        d.append(pd(pts))
        y += pitch
        row += 1
    return f'<path d="{" ".join(d)}" fill="none" stroke="{color}" stroke-width="{stroke}" opacity="{op}"/>'


def latent(uid, x0, y0, w, h, pitch, amp, lam, stroke, color, text_svg, op=1, boost=1.0):
    """Line field whose phase flips by pi inside text_svg: a hidden image."""
    a = wave_field(x0, y0, w, h, pitch, amp, lam, 0, stroke, color, op)
    b = wave_field(x0, y0, w, h, pitch, amp, lam, math.pi, stroke * boost, color, op)
    return (
        f'<defs><clipPath id="{uid}c">{text_svg}</clipPath>'
        f'<mask id="{uid}m" maskUnits="userSpaceOnUse" x="0" y="0" width="297" height="210">'
        f'<rect x="0" y="0" width="297" height="210" fill="#fff"/>'
        f'<g fill="#000">{text_svg}</g></mask></defs>'
        f'<g mask="url(#{uid}m)">{a}</g><g clip-path="url(#{uid}c)">{b}</g>'
    )


def qr(x, y, size, color="#111", text="https://" + D["url"]):
    q = qrcode.QRCode(border=0, error_correction=qrcode.constants.ERROR_CORRECT_M)
    q.add_data(text)
    q.make(fit=True)
    m = q.get_matrix()
    n = len(m)
    c = size / n
    d = "".join(
        f"M{x + j * c:.3f},{y + i * c:.3f}h{c:.3f}v{c:.3f}h{-c:.3f}z"
        for i, row in enumerate(m)
        for j, v in enumerate(row)
        if v
    )
    return f'<path d="{d}" fill="{color}"/>'


def sign_box(x, y, w, h, color="#9a9a9a", label_color="#8a8a8a", font="IBM Plex Sans", signer=True, fill="none"):
    s = (
        f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" stroke="{color}" stroke-width="0.25" stroke-dasharray="1.2 0.8"/>'
        f'<text x="{x + w / 2}" y="{y + h / 2 + 1}" text-anchor="middle" font-family="{font}" font-size="2.6" fill="{label_color}">Elektronski potpis</text>'
    )
    return s


def page_html(name, svg_body, css_fonts, bg="#fff", lang="sr"):
    """The A4 landscape page as a string. Geometry, fonts and CSS unchanged."""
    links = font_links(css_fonts)
    return f"""<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><title>{name}</title>{links}
<style>@page{{size:297mm 210mm;margin:0}}html,body{{margin:0;padding:0;background:{bg}}}
svg{{display:block;width:297mm;height:210mm}}text{{font-kerning:normal;text-rendering:geometricPrecision}}</style></head>
<body><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 297 210">{svg_body}</svg></body></html>"""


def page(name, svg_body, css_fonts, bg="#fff", lang="sr"):
    (OUT / f"{name}.html").write_text(page_html(name, svg_body, css_fonts, bg, lang), encoding="utf-8")


def T(x, y, s, size, fam, fill, weight=400, anchor="start", style="normal", ls=0, extra=""):
    return (
        f'<text x="{x}" y="{y}" font-family="{fam}" font-size="{size}" font-weight="{weight}" '
        f'font-style="{style}" fill="{fill}" text-anchor="{anchor}" letter-spacing="{ls}" {extra}>{esc(s)}</text>'
    )


MONO_FONTS = ["ibm-plex-mono/400", "ibm-plex-mono/500", "ibm-plex-sans/400", "ibm-plex-sans/500"]


# ------------------------------------------------- 1. Emisija (banknote)
def d1():
    ink, sep, red = "#123d30", "#8b5a2b", "#b0281f"
    rnd = random.Random(SEED)
    s = [
        '<defs><linearGradient id="iris1" x1="0" y1="0" x2="1" y2="0.25">'
        '<stop offset="0" stop-color="#e3eee4"/><stop offset="0.35" stop-color="#f4ecd6"/>'
        '<stop offset="0.7" stop-color="#ece4ef"/><stop offset="1" stop-color="#dfecee"/></linearGradient></defs>',
        '<rect width="297" height="210" fill="#f7f2e6"/>',
    ]
    inner, _ = superellipse(148.5, 105, 138, 95.5, 9, 1600)
    s.append(f'<defs><clipPath id="in1"><path d="{pd(inner, True)}"/></clipPath></defs><g clip-path="url(#in1)">')
    s.append('<rect x="8" y="8" width="281" height="194" fill="url(#iris1)"/>')
    s.append(
        latent(
            "l1", 14, 14, 269, 182, 0.85, 0.32, 3.2, 0.07, ink,
            T(214, 196, "2026", 74, "Cormorant Garamond", "#000", 600, "middle"),
            op=0.32, boost=1.5,
        )
    )
    s.append('</g>')
    s.append(band(148.5, 105, 140.5, 98, 9, 7.5, 30, 230, 115, 0.075, ink))
    s.append(band(148.5, 105, 133.6, 91.2, 11, 2.6, 12, 330, 165, 0.06, sep))
    sp, _ = superellipse(148.5, 105, 130.2, 87.8, 11, 1600)
    s.append(micro_path("mp1", sp, 0.55, ink))
    # medallion
    cx, cy = 66, 104
    s.append(f'<circle cx="{cx}" cy="{cy}" r="34" fill="#f7f2e6" opacity="0.85"/>')
    s.append(rosette(cx, cy, 29.5, 3.6, 54, 27, 9, 0.07, ink))
    s.append(rosette(cx, cy, 22.5, 2.6, 40, 18, 6, 0.06, sep, twist=2))
    s.append(hypo(cx, cy, 96, 37, 52, 0.165, 0.06, ink))
    s.append(f'<circle cx="{cx}" cy="{cy}" r="9.2" fill="#f7f2e6" stroke="{ink}" stroke-width="0.2"/>')
    s.append(micro_path("mp1b", circle_pts(cx, cy, 34.6), 0.6, ink))
    s.append(micro_path("mp1c", circle_pts(cx, cy, 8.3), 0.5, sep))
    s.append(T(cx, cy + 2.6, "PA", 7.2, "Cormorant Garamond", ink, 600, "middle", ls=0.3))
    s.append(T(cx, 151, "BROJ SERTIFIKATA", 2.2, "IBM Plex Sans", ink, 500, "middle", ls=0.8))
    s.append(T(cx, 158, D["number"], 4.4, "IBM Plex Mono", red, 500, "middle", ls=0.4))
    s.append(T(cx, 165, D["issued"], 2.9, "Cormorant Garamond", ink, 500, "middle", style="italic"))
    s.append(T(264, 33, D["number"], 3.4, "IBM Plex Mono", red, 500, "end", ls=0.3))
    # text block
    X = 186
    s.append(T(X, 40, D["org"].upper(), 3.0, "IBM Plex Sans", ink, 500, "middle", ls=1.6))
    s.append(T(X, 66, D["title"], 21, "Cormorant Garamond", ink, 600, "middle", ls=0.4))
    s.append(T(X, 75.5, D["sub"].upper(), 3.3, "IBM Plex Sans", sep, 500, "middle", ls=2.4))
    s.append(T(X, 91, D["lead"], 5, "Cormorant Garamond", ink, 400, "middle", style="italic"))
    s.append(T(X, 108, D["name"], 13, "Cormorant Garamond", ink, 600, "middle"))
    s.append(micro_line(X - 50, 113.2, 100, 0.55, ink, text=f"{D['name'].upper()} · {D['number']} · "))
    s.append(T(X, 123, D["done"], 4.6, "Cormorant Garamond", ink, 400, "middle", style="italic"))
    s.append(T(X, 133, D["course"], 6.6, "Cormorant Garamond", ink, 600, "middle"))
    s.append(T(X, 141.5, D["detail"], 3.9, "Cormorant Garamond", ink, 500, "middle"))
    # bottom row
    s.append(sign_box(126, 153, 62, 19, color="#7f8f88", label_color="#7f8f88"))
    s.append(T(157, 177.5, D["signer"], 3.2, "Cormorant Garamond", ink, 600, "middle"))
    s.append(f'<rect x="242" y="151" width="24" height="24" fill="#f7f2e6"/>')
    s.append(qr(243, 152, 22, ink))
    s.append(T(237, 160, "PROVERA", 2.1, "IBM Plex Sans", ink, 500, "end", ls=0.6))
    s.append(T(237, 164, "Skenirajte kod", 2.4, "IBM Plex Sans", ink, 400, "end"))
    s.append(T(237, 167.6, "ili posetite", 2.4, "IBM Plex Sans", ink, 400, "end"))
    s.append(T(237, 171.4, D["url"], 2.2, "IBM Plex Mono", ink, 400, "end"))
    s.append(micro_line(126, 183.5, 140, 0.5, ink, text=SIGN_NOTE + " · ", op=0.9))
    page("1-emisija", "".join(s), ["cormorant-garamond/400", "cormorant-garamond/500", "cormorant-garamond/600",
                                    "cormorant-garamond/400-italic", "cormorant-garamond/500-italic"] + MONO_FONTS)


# ------------------------------------------------- 2. Linija (Swiss)
def d2():
    k, red, grey = "#111111", "#e4002b", "#8a8a8a"
    F = "Inter Tight"
    s = ['<rect width="297" height="210" fill="#ffffff"/>']
    s.append(f'<rect x="20" y="19.6" width="4.4" height="4.4" fill="{red}"/>')
    s.append(T(27.5, 23.6, D["org"], 4.0, F, k, 600))
    s.append(T(277, 23.6, D["number"], 3.0, "IBM Plex Mono", k, 500, "end", ls=0.2))
    s.append(micro_line(20, 31, 257, 0.5, k))
    for x, lab in [(20, "01  Dokument"), (150, "02  Polaznik"), (213, "03  Izdat")]:
        s.append(T(x, 38, lab, 2.4, "IBM Plex Mono", grey, 400))
    s.append(T(18.4, 70, D["title"], 33, F, k, 600, ls=-1.2))
    s.append(T(20, 83, D["sub"], 10, F, red, 300, ls=-0.2))
    s.append(T(150, 44.5, "Dodeljuje se", 3.0, F, grey, 400))
    s.append(T(150, 58, "Jelena", 12, F, k, 600, ls=-0.4))
    s.append(T(150, 71, "Marković", 12, F, k, 600, ls=-0.4))
    s.append(T(150, 82.5, D["done"], 3.6, F, k, 400))
    s.append(T(213, 44.5, D["issued"], 3.0, F, k, 400))
    s.append(micro_line(20, 96, 257, 0.5, k))
    s.append(T(20, 107, "Obuka", 2.4, "IBM Plex Mono", grey, 400))
    s.append(T(20, 117, D["course"], 7.4, F, k, 500, ls=-0.2))
    s.append(T(20, 125, "U trajanju od 24 časa, od 10. do 12. novembra 2026. godine, u Beogradu.", 3.7, F, k, 400))
    # latent band
    lat = T(21, 162, "JELENA", 21, F, "#000", 700, ls=-0.4) + T(21, 183.5, "MARKOVIĆ", 21, F, "#000", 700, ls=-0.4)
    s.append(latent("l2", 20, 141, 172, 45, 0.62, 0.36, 4.2, 0.1, k, lat, boost=1.6))
    # right column
    s.append(T(205, 138.4, "04  Potpis", 2.4, "IBM Plex Mono", grey, 400))
    s.append(sign_box(205, 141, 72, 20, color="#bdbdbd", label_color=grey))
    s.append(T(205, 166, D["signer"], 3.2, F, k, 500))
    s.append(qr(255, 170, 22, k))
    s.append(T(205, 175, "05  Provera", 2.4, "IBM Plex Mono", grey, 400))
    s.append(T(205, 181, "Skenirajte kod ili", 2.8, F, k, 400))
    s.append(T(205, 185, "posetite adresu:", 2.8, F, k, 400))
    s.append(T(205, 189.6, "provera.primer.rs", 2.5, "IBM Plex Mono", k, 500))
    s.append(T(205, 192.6, "/SRT-2026-00417", 2.5, "IBM Plex Mono", k, 500))
    s.append(f'<rect x="20" y="197" width="257" height="0.6" fill="{red}"/>')
    s.append(micro_line(20, 201.4, 257, 0.5, grey, text=SIGN_NOTE + f" SHA-256 {HASH} · "))
    page("2-linija", "".join(s), ["inter-tight/300", "inter-tight/400", "inter-tight/500", "inter-tight/600",
                                   "inter-tight/700"] + MONO_FONTS)


# ------------------------------------------------- 3. Otisak (fingerprint)
def d3():
    bg, gold, ivory = "#0c1726", "#c9a86a", "#f2e9d6"
    rng = np.random.default_rng(SEED)
    cx, cy = 222, 104
    xs = np.linspace(0, 297, 595)
    ys = np.linspace(0, 210, 421)
    X, Y = np.meshgrid(xs, ys)
    Z = np.sqrt((X - cx) ** 2 + ((Y - cy) * 1.18) ** 2)
    for _ in range(7):
        kx, ky = rng.normal(0, 0.035, 2)
        Z += rng.uniform(1.2, 3.2) * np.sin(kx * X + ky * Y + rng.uniform(0, 6.28))
    ang = np.arctan2(Y - cy, X - cx)
    Z += 2.2 * np.sin(3 * ang + rng.uniform(0, 6.28)) * np.clip(Z / 60, 0, 1)
    gen = contourpy.contour_generator(xs, ys, Z)
    d = []
    for lvl in np.arange(16, 230, 1.15):
        for seg in gen.lines(lvl):
            if len(seg) > 3:
                d.append(pd([(float(a), float(b)) for a, b in seg[::1]]))
    s = [
        '<defs><linearGradient id="fade3" x1="0" y1="0" x2="1" y2="0">'
        '<stop offset="0" stop-color="#fff" stop-opacity="0.05"/><stop offset="0.42" stop-color="#fff" stop-opacity="0.18"/>'
        '<stop offset="0.62" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>'
        '<mask id="m3" maskUnits="userSpaceOnUse" x="0" y="0" width="297" height="210"><rect width="297" height="210" fill="url(#fade3)"/></mask></defs>',
        f'<rect width="297" height="210" fill="{bg}"/>',
        f'<g mask="url(#m3)"><path d="{" ".join(d)}" fill="none" stroke="{gold}" stroke-width="0.11"/></g>',
        f'<circle cx="{cx}" cy="{cy}" r="17" fill="{bg}"/>',
        f'<circle cx="{cx}" cy="{cy}" r="17" fill="none" stroke="{gold}" stroke-width="0.2"/>',
        micro_path("mp3", circle_pts(cx, cy, 15.6), 0.6, gold),
        T(cx, cy - 6.2, "OTISAK DOKUMENTA", 1.9, "IBM Plex Mono", gold, 500, "middle", ls=0.3),
    ]
    for i in range(4):
        s.append(T(cx, cy - 1.6 + i * 3.1, HASH[i * 16:(i + 1) * 16], 2.2, "IBM Plex Mono", ivory, 400, "middle", ls=0.15))
    s.append(f'<rect x="10" y="10" width="277" height="190" fill="none" stroke="{gold}" stroke-width="0.25"/>')
    s.append(micro_line(14, 13.6, 269, 0.55, gold))
    s.append(micro_line(14, 198.2, 269, 0.55, gold))
    X0 = 26
    s.append(T(X0, 36, D["org"].upper(), 3.1, "IBM Plex Sans", gold, 500, ls=1.8))
    s.append(T(X0 - 1, 72, D["title"], 27, "Fraunces", ivory, 300, style="italic", ls=-0.4))
    s.append(T(X0, 82, D["sub"].upper(), 3.3, "IBM Plex Sans", gold, 500, ls=2.2))
    s.append(T(X0, 98, D["lead"], 4.4, "Fraunces", ivory, 300, style="italic"))
    s.append(T(X0 - 0.5, 113, D["name"], 13.5, "Fraunces", ivory, 500, ls=-0.2))
    s.append(T(X0, 124, D["done"], 4.2, "Fraunces", ivory, 300, style="italic"))
    s.append(T(X0, 133.5, D["course"], 6.0, "Fraunces", ivory, 500))
    s.append(T(X0, 141, "U trajanju od 24 časa, od 10. do 12. novembra 2026. godine, u Beogradu", 3.5, "Fraunces", ivory, 300))
    s.append(sign_box(X0, 153, 62, 19, color=gold, label_color=gold))
    s.append(T(X0, 177, D["signer"], 3.1, "Fraunces", ivory, 400))
    s.append(T(X0, 183, D["number"] + "  ·  " + D["issued"], 2.6, "IBM Plex Mono", gold, 400))
    s.append(f'<rect x="100" y="151" width="23" height="23" fill="{ivory}"/>')
    s.append(qr(101.5, 152.5, 20, bg))
    s.append(T(127, 157, "PROVERA", 2.0, "IBM Plex Sans", gold, 500, ls=0.6))
    s.append(T(127, 161.4, "Skenirajte kod ili posetite", 2.5, "IBM Plex Sans", ivory, 400))
    s.append(T(127, 165.4, D["url"], 2.3, "IBM Plex Mono", ivory, 400))
    s.append(T(127, 172, "Linije desno su izračunate iz podataka", 2.2, "IBM Plex Sans", gold, 400))
    s.append(T(127, 175.4, "ovog sertifikata. Drugo ime, drugi otisak.", 2.2, "IBM Plex Sans", gold, 400))
    page("3-otisak", "".join(s), ["fraunces/300", "fraunces/300-italic", "fraunces/400", "fraunces/500"] + MONO_FONTS, bg=bg)


# ------------------------------------------------- 4. Pečat (classical)
def d4():
    bur, gold, paper = "#6a1b2a", "#a8844e", "#fbf6ec"
    F = "Bodoni Moda"
    s = [f'<rect width="297" height="210" fill="{paper}"/>']
    s.append(f'<rect x="9" y="9" width="279" height="192" fill="none" stroke="{bur}" stroke-width="0.6"/>')
    s.append(f'<rect x="12.2" y="12.2" width="272.6" height="185.6" fill="none" stroke="{bur}" stroke-width="0.15"/>')
    rp = [(10.6, 10.6), (286.4, 10.6), (286.4, 199.4), (10.6, 199.4)]
    dense = []
    for i in range(4):
        a, b = rp[i], rp[(i + 1) % 4]
        for t in range(200):
            dense.append((a[0] + (b[0] - a[0]) * t / 200, a[1] + (b[1] - a[1]) * t / 200 + 0.2))
    s.append(micro_path("mp4", dense, 0.5, bur))
    # side pillars
    for px in (30, 267):
        dd, dg = [], []
        for i in range(18):
            ph = 2 * math.pi * i / 18
            dd.append(pd([(px + 7.5 * math.sin(2 * math.pi * y / 14 + ph) * (0.75 + 0.25 * math.cos(2 * math.pi * y / 42)), y) for y in np.arange(28, 182.01, 0.4)]))
            dg.append(pd([(px + 4.2 * math.sin(2 * math.pi * y / 7 - ph), y) for y in np.arange(28, 182.01, 0.4)]))
        s.append(f'<path d="{" ".join(dd)}" fill="none" stroke="{bur}" stroke-width="0.07"/>')
        s.append(f'<path d="{" ".join(dg)}" fill="none" stroke="{gold}" stroke-width="0.06"/>')
        s.append(f'<line x1="{px - 9}" y1="26" x2="{px + 9}" y2="26" stroke="{bur}" stroke-width="0.3"/>')
        s.append(f'<line x1="{px - 9}" y1="184" x2="{px + 9}" y2="184" stroke="{bur}" stroke-width="0.3"/>')
    # seal
    cx, cy = 148.5, 40
    rays = []
    for i in range(240):
        a = 2 * math.pi * i / 240
        r2 = 22.5 if i % 2 == 0 else 21.2
        rays.append(f"M{cx + 19 * math.cos(a):.3f},{cy + 19 * math.sin(a):.3f}L{cx + r2 * math.cos(a):.3f},{cy + r2 * math.sin(a):.3f}")
    s.append(f'<path d="{"".join(rays)}" stroke="{gold}" stroke-width="0.12"/>')
    s.append(f'<circle cx="{cx}" cy="{cy}" r="18.6" fill="{paper}" stroke="{bur}" stroke-width="0.3"/>')
    s.append(micro_path("mp4a", circle_pts(cx, cy, 17.4), 0.62, bur))
    s.append(micro_path("mp4b", circle_pts(cx, cy, 16.2, start=0.3), 0.55, gold, text=f"{D['org'].upper()} · {D['number']} · "))
    s.append(hypo(cx, cy, 80, 33, 40, 0.165, 0.06, bur))
    s.append(rosette(cx, cy, 8.4, 1.3, 24, 16, 4, 0.06, gold))
    s.append(f'<circle cx="{cx}" cy="{cy}" r="6.6" fill="{paper}" stroke="{bur}" stroke-width="0.2"/>')
    s.append(T(cx, cy + 2.2, "PA", 5.6, F, bur, 600, "middle"))
    X = 148.5
    s.append(T(X, 77, "SERTIFIKAT", 13, F, bur, 600, "middle", ls=3.2))
    s.append(T(X, 86.5, D["sub"], 6, F, gold, 400, "middle", style="italic"))
    s.append(T(X, 100, D["lead"], 4.0, F, "#3a2a2a", 400, "middle"))
    s.append(T(X, 116, D["name"], 14, F, bur, 500, "middle", style="italic"))
    # ornament
    orn = []
    for i in range(10):
        ph = 2 * math.pi * i / 10
        orn.append(pd([(x, 121.5 + 1.1 * math.sin(2 * math.pi * x / 3.2 + ph) * math.sin(math.pi * (x - 103.5) / 90)) for x in np.arange(103.5, 193.51, 0.25)]))
    s.append(f'<path d="{" ".join(orn)}" fill="none" stroke="{gold}" stroke-width="0.07"/>')
    s.append(T(X, 131, D["done"], 4.0, F, "#3a2a2a", 400, "middle"))
    s.append(T(X, 141, D["course"], 6.2, F, bur, 600, "middle"))
    s.append(T(X, 149, D["detail"], 3.6, F, "#3a2a2a", 400, "middle"))
    s.append(sign_box(56, 160, 62, 19, color="#b9a58c", label_color="#a08a70"))
    s.append(T(87, 184, D["signer"], 3.2, F, bur, 500, "middle"))
    s.append(T(X, 167, "BROJ", 2.0, "IBM Plex Sans", gold, 500, "middle", ls=0.8))
    s.append(T(X, 172, D["number"], 3.2, "IBM Plex Mono", bur, 500, "middle"))
    s.append(T(X, 178, D["issued"], 3.0, F, "#3a2a2a", 400, "middle", style="italic"))
    s.append(qr(218, 159, 20, bur))
    s.append(T(228, 184, "Provera autentičnosti", 2.4, "IBM Plex Sans", bur, 500, "middle"))
    s.append(T(228, 187.6, D["url"], 2.0, "IBM Plex Mono", "#3a2a2a", 400, "middle"))
    s.append(micro_line(56, 192.6, 185, 0.5, bur, text=SIGN_NOTE + " · "))
    page("4-pecat", "".join(s), ["bodoni-moda/400", "bodoni-moda/500", "bodoni-moda/600", "bodoni-moda/400-italic",
                                  "bodoni-moda/500-italic"] + MONO_FONTS)


# ------------------------------------------------- 5. Spektar (holographic)
# One-colour variants: (name, hue, saturation, dark ink of the ribbon).
VARIANTS = [("crna", 0, 0, "#16181d"), ("plava", 221, 78, "#1f4fbf"),
            ("ljubicasta", 266, 62, "#5b2bb5"), ("narandzasta", 24, 95, "#e8590c")]


def spec_defs(variant):
    if variant is None:
        return ('<defs><linearGradient id="spec" gradientUnits="userSpaceOnUse" x1="180" y1="0" x2="297" y2="210">'
                '<stop offset="0" stop-color="#ff3d7f"/><stop offset="0.2" stop-color="#ff9f1c"/><stop offset="0.4" stop-color="#2ec4b6"/>'
                '<stop offset="0.6" stop-color="#3a86ff"/><stop offset="0.8" stop-color="#8338ec"/><stop offset="1" stop-color="#ff3d7f"/></linearGradient></defs>')
    _, h, sat, ink = variant
    light = f"hsl({h},{sat}%,82%)"
    return ('<defs><linearGradient id="spec" gradientUnits="userSpaceOnUse" x1="180" y1="0" x2="297" y2="210">'
            f'<stop offset="0" stop-color="{light}"/><stop offset="0.3" stop-color="{ink}"/><stop offset="0.55" stop-color="{light}"/>'
            f'<stop offset="0.8" stop-color="{ink}"/><stop offset="1" stop-color="{light}"/></linearGradient></defs>')


def wedge_colour(variant, i):
    _, h, sat, _ = variant
    l = 66 + 24 * (0.5 + 0.5 * math.cos(2 * math.pi * i / 30))
    return f"hsl({h},{sat}%,{l:.0f}%)"
def d5(variant=None):
    k, grey = "#0e1116", "#6b7280"
    F = "Space Grotesk"
    s = [
        spec_defs(variant),
        '<rect width="297" height="210" fill="#fbfbfc"/>',
    ]
    rnd = random.Random(SEED)
    p1, p2 = rnd.uniform(0, 6.28), rnd.uniform(0, 6.28)
    d = []
    for i in range(140):
        off = i * 0.42
        pts = []
        for y in np.arange(-2, 212.01, 0.5):
            x = 196 + off + 18 * math.sin(2 * math.pi * y / 300 + p1) + 2.2 * math.sin(2 * math.pi * y / 11 + i * 0.13 + p2) * math.sin(math.pi * i / 140)
            pts.append((x, y))
        d.append(pd(pts))
    s.append(f'<path d="{" ".join(d)}" fill="none" stroke="url(#spec)" stroke-width="0.09"/>')
    # holographic seal
    cx, cy = 246, 60
    s.append(f'<circle cx="{cx}" cy="{cy}" r="24.5" fill="#fbfbfc"/>')
    wedges = []
    for i in range(180):
        a0, a1 = 2 * math.pi * i / 180, 2 * math.pi * (i + 1.08) / 180
        hue = (i * 2 * 3) % 360
        fillc = f"hsl({hue},85%,78%)" if variant is None else wedge_colour(variant, i)
        wedges.append(
            f'<path d="M{cx},{cy}L{cx + 22 * math.cos(a0):.3f},{cy + 22 * math.sin(a0):.3f}A22,22 0 0 1 {cx + 22 * math.cos(a1):.3f},{cy + 22 * math.sin(a1):.3f}Z" fill="{fillc}"/>'
        )
    s.append("".join(wedges))
    s.append(rosette(cx, cy, 16.5, 3.4, 36, 18, 6, 0.09, "#ffffff"))
    s.append(hypo(cx, cy, 70, 29, 34, 0.2, 0.08, "#ffffff"))
    s.append(f'<circle cx="{cx}" cy="{cy}" r="7.2" fill="#fbfbfc"/>')
    s.append(T(cx, cy + 1.6, "2026", 4.2, F, k, 600, "middle"))
    s.append(f'<circle cx="{cx}" cy="{cy}" r="22" fill="none" stroke="{k}" stroke-width="0.15"/>')
    s.append(micro_path("mp5", circle_pts(cx, cy, 23.3), 0.6, k))
    s.append(f'<rect x="224" y="91.5" width="44" height="8" fill="#fbfbfc" stroke="{k}" stroke-width="0.2"/>')
    s.append(T(cx, 96.8, D["number"], 3.4, "Space Mono", k, 400, "middle"))
    X0 = 22
    s.append(T(X0, 26, D["org"], 4.2, F, k, 600))
    s.append(T(X0, 31, "Program stručnog usavršavanja", 2.8, F, grey, 400))
    s.append(T(X0 - 1, 68, D["title"], 28, F, k, 500, ls=-1.2))
    s.append(T(X0, 80, D["sub"], 9, F, k, 300, ls=-0.3))
    s.append(T(X0, 96, D["lead"].upper(), 2.6, "Space Mono", grey, 400, ls=0.3))
    s.append(T(X0 - 0.5, 110, D["name"], 13, F, k, 600, ls=-0.5))
    s.append(T(X0, 120.5, D["done"], 3.8, F, k, 400))
    s.append(T(X0, 129, D["course"], 6.0, F, k, 500, ls=-0.2))
    s.append(T(X0, 136, "U trajanju od 24 časa, od 10. do 12. novembra 2026. godine, u Beogradu", 3.4, F, k, 400))
    # data panel
    s.append(f'<rect x="{X0}" y="148" width="168" height="0.3" fill="{k}"/>')
    cols = [(X0, "IZDAT", D["issued"]), (X0 + 52, "POTPISAO", D["signer"])]
    for x, a, b in cols:
        s.append(T(x, 154, a, 2.2, "Space Mono", grey, 400, ls=0.3))
        s.append(T(x, 159, b, 3.0, F, k, 500))
    s.append(T(X0, 167, "OTISAK DOKUMENTA (SHA-256)", 2.2, "Space Mono", grey, 400, ls=0.3))
    s.append(T(X0, 171.6, HASH[:32], 2.6, "Space Mono", k, 400))
    s.append(T(X0, 175.4, HASH[32:], 2.6, "Space Mono", k, 400))
    s.append(sign_box(X0 + 112, 152, 56, 22, color="#b8bec8", label_color=grey))
    s.append(f'<rect x="{X0}" y="181" width="168" height="0.3" fill="{k}"/>')
    s.append(micro_line(X0, 185, 168, 0.5, k, text=SIGN_NOTE + " · "))
    s.append(f'<rect x="242" y="156" width="31" height="38" fill="#fbfbfc"/>')
    s.append(qr(245, 159, 25, k))
    s.append(T(257.5, 188.4, "Proverite", 2.6, F, k, 500, "middle"))
    s.append(T(257.5, 191.8, "provera.primer.rs", 2.0, "Space Mono", k, 400, "middle"))
    page("5-spektar" if variant is None else f"5-spektar-{variant[0]}", "".join(s), ["space-grotesk/300", "space-grotesk/400", "space-grotesk/500", "space-grotesk/600",
                                    "space-mono/400"] + MONO_FONTS)


if __name__ == "__main__":
    for f in (d1, d2, d3, d4, d5):
        f()
    for v in VARIANTS:
        d5(v)
    print("hash", HASH)
