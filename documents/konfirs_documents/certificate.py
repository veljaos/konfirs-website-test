"""Certificate direction 5 (Spektar) for Konfirs Akademija, one colour (violet).

Uses the Konfirs wordmark (never together with the symbol), the traced hand
signature, and an invisible qualified e-signature: no signature box.
"""
import os
from pathlib import Path as _P
ASSETS = _P(__file__).resolve().parent.parent / "assets"
# The traced hand is private and optional: set KONFIRS_SIGNATURE_SVG to its
# path on a machine drawing the samples. Production sets nothing, and then no
# hand is drawn at all: what signs the document there is the qualified
# electronic signature, which has no picture.
SIGNATURE = _P(os.environ.get("KONFIRS_SIGNATURE_SVG", _P(__file__).resolve().parents[2] / "private" / "assets" / "potpis.svg"))
import hashlib
import math
import random
import re

import numpy as np

import gen
from idgen import certificate_id
from gen import T, circle_pts, esc, hypo, micro_line, micro_path, page_html, pd, qr, rosette

INK = "#4b2a9e"
HUE, SAT = 258, 58
K, GREY = "#0e1116", "#6b7280"
F = "Space Grotesk"

D = dict(
    name="Jelena Marković",
    done="uspešno je završila obuku",
    course="Čitanje bilansa za vlasnike",
    detail="U trajanju od 3 časa, 10. decembra 2026. godine, u Beogradu",
    number=certificate_id(b"demo-key-not-for-production", "S", "Jelena Marković",
                          "Čitanje bilansa za vlasnike", "2026-12-10"),
    issued="Beograd, 10. decembar 2026.",
    url="akademija.konfirs.com/provera",
)
HASH = hashlib.sha256(f"{D['name']}|{D['number']}|{D['course']}|{D['detail']}".encode()).hexdigest()
SEED = int(HASH[:16], 16)
MICRO = (f"KONFIRS AKADEMIJA · SERTIFIKAT {D['number']} · {D['name'].upper()} · "
         f"{D['course'].upper()} · SHA-256 {HASH[:32]} · ")
NOTE = ("Sertifikat je potpisan kvalifikovanim elektronskim potpisom i kvalifikovanim vremenskim žigom. "
        "Svaka izmena posle potpisivanja poništava potpis. · ")


def inline_svg(path, x, y, h, fill):
    """Place an SVG file's single-path drawing at x, y with height h (mm)."""
    src = open(path).read()
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', src).group(1).split()]
    d = re.search(r' d="([^"]+)"', src).group(1)
    w = h * vb[2] / vb[3]
    return (f'<svg x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" viewBox="{" ".join(map(str, vb))}">'
            f'<path fill="{fill}" fill-rule="evenodd" d="{d}"/></svg>'), w


def signature(x, width, line_y, height=22.0, dx=0.0, path=None):
    """The hand signature centred on its line, its main stroke resting just
    above the line and the long strokes running over the line and the name."""
    sig, w = inline_svg(str(path or SIGNATURE), 0, 0, height, "#1f2f7a")
    cx = x + width / 2 + dx
    top = line_y - 3.0 - 0.37 * height
    return (f'<g transform="translate({cx - w / 2:.2f} {top:.2f}) rotate(5 {w / 2:.2f} {height / 2:.2f})" '
            f'opacity="0.93">{sig}</g>')


def certificate_html(data, lang="sr-Latn"):
    """One certificate, as HTML. Geometry, colours, fonts and text unchanged;
    only the demo data has been lifted out into `data`.

    `data` carries: name, done, course, detail, issued, number, hash, url and
    optionally ribbon_seed. `texts.certificate_text` turns it into the per
    language dictionary the drawing below reads.
    """
    from texts import certificate_text

    L = certificate_text(lang, data)
    F, MONO = L["font"], L["mono"]
    D = {"number": data["number"], "url": data.get("url", "akademija.konfirs.com/provera")}
    hash_ = data["hash"]
    seed = int(data.get("ribbon_seed") or hash_[:16], 16)
    micro_txt = f"{L['micro']} {D['number']} · {L['name'].upper()} · {L['course'].upper()} · SHA-256 {hash_[:32]} · "
    s = [
        '<defs><linearGradient id="spec" gradientUnits="userSpaceOnUse" x1="180" y1="0" x2="297" y2="210">'
        f'<stop offset="0" stop-color="hsl({HUE},{SAT}%,84%)"/><stop offset="0.3" stop-color="{INK}"/>'
        f'<stop offset="0.55" stop-color="hsl({HUE},{SAT}%,84%)"/><stop offset="0.8" stop-color="{INK}"/>'
        f'<stop offset="1" stop-color="hsl({HUE},{SAT}%,84%)"/></linearGradient></defs>',
        '<rect width="297" height="210" fill="#fbfbfc"/>',
    ]
    # ribbon, seeded by the certificate's own data
    rnd = random.Random(seed)
    p1, p2 = rnd.uniform(0, 6.28), rnd.uniform(0, 6.28)
    d = []
    for i in range(140):
        off = i * 0.42
        pts = []
        for y in np.arange(-2, 212.01, 0.5):
            x = 196 + off + 18 * math.sin(2 * math.pi * y / 300 + p1) + \
                2.2 * math.sin(2 * math.pi * y / 11 + i * 0.13 + p2) * math.sin(math.pi * i / 140)
            pts.append((x, y))
        d.append(pd(pts))
    s.append(f'<path d="{" ".join(d)}" fill="none" stroke="url(#spec)" stroke-width="0.09"/>')

    # seal
    cx, cy = 246, 60
    s.append(f'<circle cx="{cx}" cy="{cy}" r="24.5" fill="#fbfbfc"/>')
    for i in range(180):
        a0, a1 = 2 * math.pi * i / 180, 2 * math.pi * (i + 1.08) / 180
        light = 66 + 24 * (0.5 + 0.5 * math.cos(2 * math.pi * i / 30))
        s.append(f'<path d="M{cx},{cy}L{cx + 22 * math.cos(a0):.3f},{cy + 22 * math.sin(a0):.3f}'
                 f'A22,22 0 0 1 {cx + 22 * math.cos(a1):.3f},{cy + 22 * math.sin(a1):.3f}Z" '
                 f'fill="hsl({HUE},{SAT}%,{light:.0f}%)"/>')
    s.append(rosette(cx, cy, 16.5, 3.4, 36, 18, 6, 0.09, "#ffffff"))
    s.append(hypo(cx, cy, 70, 29, 34, 0.2, 0.08, "#ffffff"))
    s.append(f'<circle cx="{cx}" cy="{cy}" r="7.2" fill="#fbfbfc"/>')
    s.append(T(cx, cy + 1.6, "2026", 4.2, F, K, 600, "middle"))
    s.append(f'<circle cx="{cx}" cy="{cy}" r="22" fill="none" stroke="{INK}" stroke-width="0.15"/>')
    s.append(micro_path("mp5", circle_pts(cx, cy, 23.3), 0.6, INK, text=micro_txt))
    s.append(f'<rect x="222" y="91.5" width="48" height="8" fill="#fbfbfc" stroke="{K}" stroke-width="0.2"/>')
    s.append(T(cx, 96.6, D["number"], 2.9, MONO, K, 400, "middle", ls=0.05))

    # brand: the wordmark alone, then the academy's name
    X0 = 22
    mark, mw = inline_svg(str(ASSETS / "konfirs-natpis-crna.svg"), X0, 17.0, 7.2, "#141413")
    s.append(mark)
    # AKADEMIJA under the wordmark, spread to exactly its width
    s.append(f'<text x="{X0 + 0.3}" y="29.2" font-family="{F}" font-size="3.4" font-weight="500" fill="{INK}" '
             f'textLength="{mw - 0.6:.2f}" lengthAdjust="spacing">{L["academy"]}</text>')

    s.append(T(X0 - 1, 68, L["title"], 28, F, K, 500, ls=-1.2))
    s.append(T(X0, 80, L["sub"], 9, F, K, 300, ls=-0.3))
    s.append(T(X0, 96, L["lead"], 2.6, MONO, GREY, 400, ls=0.3))
    s.append(T(X0 - 0.5, 110, L["name"], 13, F, K, 600, ls=-0.5))
    s.append(T(X0, 120.5, L["done"], 3.8, F, K, 400))
    s.append(T(X0, 129, L["course"], 6.0, F, INK, 500, ls=-0.2))
    s.append(T(X0, 136, L["detail"], 3.4, F, K, 400))
    if L.get("law"):
        s.append(T(X0, 142, L["law"], 2.8, F, GREY, 400))

    # data panel
    s.append(f'<rect x="{X0}" y="148" width="168" height="0.3" fill="{K}"/>')
    s.append(T(X0, 154, L["issued_k"], 2.2, MONO, GREY, 400, ls=0.3))
    s.append(T(X0, 159, L["issued"], 3.0, F, K, 500))
    s.append(T(X0, 167, L["fp"], 2.2, MONO, GREY, 400, ls=0.3))
    s.append(T(X0, 171.6, hash_[:32], 2.6, MONO, K, 400))
    s.append(T(X0, 175.4, hash_[32:], 2.6, MONO, K, 400))
    # signature: the hand drawing over the line, the e-signature itself is invisible
    SX = X0 + 100
    s.append(f'<rect x="{SX}" y="166.4" width="50" height="0.2" fill="{K}"/>')
    s.append(T(SX, 170.6, L["signer"], 3.2, F, K, 600))
    s.append(T(SX, 174.4, L["role"], 2.6, F, GREY, 400))
    # The drawing of a hand is optional, and on the server there is none.
    # The signature that counts is the qualified electronic one, which is
    # invisible, and the real tracing of Veljko's hand is private: it is
    # never in this repository and never on the server. It is set only on a
    # machine drawing the approved samples.
    if data.get("signature"):
        s.append(signature(SX, 50, 166.4, dx=-6, path=data["signature"]))
    s.append(f'<rect x="{X0}" y="181" width="168" height="0.3" fill="{K}"/>')
    s.append(micro_line(X0, 185, 168, 0.5, INK, text=L["note"]))
    s.append(T(X0, 190.5, L["verify"],
               2.4, F, GREY, 400))

    s.append('<rect x="242" y="161" width="31" height="31" fill="#fbfbfc"/>')
    s.append(qr(245, 164, 25, K, text=f"https://{D['url']}/{D['number']}"))
    return page_html(
        f"konfirs-sertifikat-{lang}", "".join(s), L["fonts"] + gen.MONO_FONTS, lang=lang
    )


def demo_data(lang="sr-Latn"):
    """The data the approved samples were drawn from, as a real document
    carries it: raw fields, composed by the same builder production uses."""
    from texts import certificate_text

    data = dict(
        name="Jelena Marković",
        gender="f",
        course="Čitanje bilansa za vlasnike",
        hours=3,
        completedOn="2026-12-10",
        issuedOn="2026-12-10",
        place="Beograd",
        number=D["number"],
        url=D["url"],
        # The approved samples share one ribbon, drawn from the sr-Latn data.
        # A real certificate seeds its own, from its own hash.
        ribbon_seed=HASH[:16],
    )
    data.update(
        {
            "course_sr-Cyrl": "Читање биланса за власнике",
            "course_en": "Reading Financial Statements for Owners",
        }
    )
    text = certificate_text(lang, data)
    data["hash"] = hashlib.sha256(
        f"{text['name']}|{data['number']}|{text['course']}|{text['detail']}".encode()
    ).hexdigest()
    return data
