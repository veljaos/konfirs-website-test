"""Konfirs Akademija confirmation of completed training: an official document in
the Liro Folio statement layout (letterhead, number and date, spaced title,
justified text, table, place and date, signature on the right, footer), with a
few elements carried over from the certificate: the wordmark lockup, a thin
violet guilloche ribbon at the right edge, violet microtext rules, the
fingerprint from the document's data and the hand signature over an
invisible qualified e-signature."""
import os
from pathlib import Path as _P
ASSETS = _P(__file__).resolve().parent.parent / "assets"
# The real signature is private: set KONFIRS_SIGNATURE_SVG to its path. Tests use a fake one.
SIGNATURE = _P(os.environ.get("KONFIRS_SIGNATURE_SVG", _P(__file__).resolve().parents[2] / "private" / "assets" / "potpis.svg"))
import hashlib
import math
import random

import numpy as np

import gen
from certificate import HUE, INK, SAT, inline_svg
from gen import esc, pd, qr
from idgen import certificate_id

W, H = 210, 297
TEXT = "#141413"
MUTED = "#5f6368"
D = dict(
    name="Veljko Stanojević",
    course="Čitanje bilansa za vlasnike",
    rows=[("Naziv obuke", "Čitanje bilansa za vlasnike"), ("Trajanje", "3 časa"),
          ("Datum završetka", "10.12.2026."), ("Mesto održavanja", "Beograd"),
          ("Predavač", "Veljko Stanojević, ovlašćeni računovođa")],
    topics=["prihod i trošak;", "rezultat godine;", "potraživanja i gotovina."],
    date="10.12.2026.",
    url="akademija.konfirs.com/provera",
)
D["number"] = certificate_id(b"demo-key-not-for-production", "P", D["name"], D["course"], "2026-12-10")
HASH = hashlib.sha256(f"{D['name']}|{D['number']}|{D['course']}|{D['rows']}".encode()).hexdigest()
SEED = int(HASH[:16], 16)
MICRO = (f"KONFIRS AKADEMIJA · POTVRDA {D['number']} · {D['name'].upper()} · "
         f"{D['course'].upper()} · SHA-256 {HASH[:32]} · ")


def micro(x, y, w, text):
    n = int(w / (0.5 * 0.6)) - 2
    t = (text * (n // len(text) + 2))[:n]
    return (f'<text x="{x}" y="{y}" font-family="Noto Sans Mono" font-size="0.5" fill="{INK}" '
            f'textLength="{w}" lengthAdjust="spacingAndGlyphs">{esc(t)}</text>')


def frame_loop(inset, samples=4200, r=1.0):
    """Points along a rectangle with 1 mm corner arcs, evenly spaced, with outward normals."""
    x0, y0, x1, y1 = inset, inset, W - inset, H - inset
    a, b = x1 - x0 - 2 * r, y1 - y0 - 2 * r
    arc = math.pi * r / 2
    def corner(cx, cy, t):
        return cx + r * math.cos(t), cy + r * math.sin(t), math.cos(t), math.sin(t)
    pieces = [
        (a, lambda u: (x0 + r + u * a, y0, 0, -1)),
        (arc, lambda u: corner(x1 - r, y0 + r, -math.pi / 2 + u * math.pi / 2)),
        (b, lambda u: (x1, y0 + r + u * b, 1, 0)),
        (arc, lambda u: corner(x1 - r, y1 - r, u * math.pi / 2)),
        (a, lambda u: (x1 - r - u * a, y1, 0, 1)),
        (arc, lambda u: corner(x0 + r, y1 - r, math.pi / 2 + u * math.pi / 2)),
        (b, lambda u: (x0, y1 - r - u * b, -1, 0)),
        (arc, lambda u: corner(x0 + r, y0 + r, math.pi + u * math.pi / 2)),
    ]
    total = sum(p[0] for p in pieces)
    out = []
    for k in range(samples):
        dist = total * k / samples
        for length, f in pieces:
            if dist <= length:
                out.append(f(dist / length))
                break
            dist -= length
    return out


def ground(L=None, seed=None):
    """The drawn layer behind the text, in millimetres: a guilloche frame
    computed from the document's data, a hairline inside it, square corner
    blocks, and the brand lockup."""
    rnd = random.Random(SEED if seed is None else seed)
    k1 = 330 + rnd.randrange(30)
    k2 = k1 // 2 + rnd.randrange(7) - 3
    shift = rnd.uniform(0, 6.28)
    loop = frame_loop(9.5)
    n = len(loop)
    lines = []
    for i in range(12):
        ph = 2 * math.pi * i / 12
        pts = []
        for k, (x, y, nx, ny) in enumerate(loop):
            u = 2 * math.pi * k / n
            off = 1.3 * (0.62 * math.sin(k1 * u + ph) + 0.38 * math.sin(k2 * u - 2 * ph + shift))
            pts.append((x + nx * off, y + ny * off))
        lines.append(pd(pts) + "Z")
    s = [f'<path d="{" ".join(lines)}" fill="none" stroke="{INK}" stroke-width="0.06"/>',
         f'<rect x="12.6" y="12.6" width="{W - 25.2}" height="{H - 25.2}" fill="none" stroke="{INK}" stroke-width="0.18"/>']
    for cx, cy in [(9.5, 9.5), (W - 9.5, 9.5), (9.5, H - 9.5), (W - 9.5, H - 9.5)]:
        s.append(f'<rect x="{cx - 2.6}" y="{cy - 2.6}" width="5.2" height="5.2" fill="#fff" stroke="{INK}" stroke-width="0.25"/>')
        s.append(f'<rect x="{cx - 1.4}" y="{cy - 1.4}" width="2.8" height="2.8" fill="{INK}"/>')
    # brand lockup, centred
    mark, mw = inline_svg(str(ASSETS / "konfirs-natpis-crna.svg"), 0, 0, 6.4, "#141413")
    x = W / 2 - mw / 2
    s.append(f'<g transform="translate({x:.2f} 21)">{mark}</g>')
    s.append(f'<text x="{x + 0.25:.2f}" y="31.6" font-family="Noto Sans" font-size="2.85" font-weight="600" fill="{INK}" '
             f'textLength="{mw - 0.5:.2f}" lengthAdjust="spacing">{(L or {}).get("academy", "AKADEMIJA")}</text>')
    return "".join(s)


def confirmation_html(data, lang="sr-Latn"):
    """One confirmation, as HTML. Geometry, colours, fonts and text unchanged;
    only the demo data has been lifted out into `data`.

    `data` carries: name, course, hours, completedOn, issuedOn, place, gender,
    topics, lecturer, number and hash, plus the per language overrides
    `nameCyrl`, `course_<lang>`, `lecturer_<lang>` and `topics_<lang>`.
    """
    from texts import confirmation_text

    L = confirmation_text(lang, data)
    D = {"number": data["number"], "url": data.get("url", "akademija.konfirs.com/provera")}
    hash_ = data["hash"]
    sig, sw = inline_svg(str(data.get("signature") or SIGNATURE), 0, 0, 18, "#1f2f7a")
    rows = "".join(f"<tr><td>{esc(a)}</td><td>{esc(b)}</td></tr>" for a, b in L["rows"])
    topics = "".join(f"<li><span>({i + 1})</span><span style='flex:1'>{esc(t)}</span></li>" for i, t in enumerate(L["topics"]))
    two = ' class="two"' if len(L["topics"]) > 5 else ""
    fonts = ["noto-sans/400", "noto-sans/500", "noto-sans/600", "noto-sans/700", "noto-sans-mono/400"]
    links = "".join(f'<link rel="stylesheet" href="../node_modules/@fontsource/{f}.css">' for f in fonts)
    html = f"""<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><title>{L['title']} {esc(D['number'])}</title>{links}
<style>
@page{{size:210mm 297mm;margin:0}}
html,body{{margin:0;padding:0;background:#fff}}
.page{{position:relative;width:210mm;height:297mm;overflow:hidden;font-family:"Noto Sans";color:{TEXT};font-size:10pt;line-height:1.45}}
.ground{{position:absolute;inset:0;width:210mm;height:297mm}}
.abs{{position:absolute}}
.head{{left:0;width:210mm;top:36mm;text-align:center;font-size:8.2pt;line-height:1.5;color:{MUTED}}}
.head b{{color:{TEXT};font-weight:600;font-size:9.2pt}}
.meta{{left:24mm;top:58mm;font-size:8.6pt;display:grid;grid-template-columns:16mm auto;row-gap:0.6mm}}
.meta .k{{font-weight:600}}
.meta .v{{font-family:"Noto Sans Mono";font-size:8.2pt}}
.body{{left:24mm;width:162mm;top:78mm}}
h1{{margin:0;text-align:center;font-size:19pt;font-weight:500;letter-spacing:0.62em;text-indent:0.62em;line-height:1.1}}
h2{{margin:2.4mm 0 0;text-align:center;font-size:8.4pt;font-weight:600;letter-spacing:0.32em;text-indent:0.32em;color:{TEXT}}}
p{{margin:8mm 0 0;text-align:justify;hyphens:auto}}
table{{width:100%;border-collapse:collapse;margin-top:6mm;font-size:9pt}}
th{{text-align:left;font-weight:500;font-size:7.6pt;color:{MUTED};border-bottom:0.5pt solid {TEXT};padding:0 0 1.4mm}}
td{{padding:1.5mm 0;border-bottom:0.25pt solid #cfd1d6;vertical-align:top}}
td:first-child{{width:46mm;color:{MUTED}}}
ul{{list-style:none;margin:2mm 0 0;padding:0 0 0 6mm}}
ul.two{{columns:2;column-gap:8mm}}
li{{margin:0 0 1.2mm;display:flex;break-inside:avoid}} li span{{flex:0 0 8mm}}
.close{{display:flex;justify-content:space-between;align-items:flex-start;margin-top:8mm}}
.sign{{margin-top:6mm}}
.place{{padding-bottom:0}}
.sign{{width:62mm;text-align:center}}
.verify{{display:flex;align-items:center;gap:4mm;margin-top:6mm;font-size:8pt;color:{MUTED};line-height:1.45}}
.verify svg{{width:18mm;height:18mm;flex:0 0 18mm}}
.sign .space{{height:12mm;position:relative}}
.sign svg{{position:absolute;left:50%;bottom:-6.5mm;transform:translateX(-50%) rotate(5deg);opacity:0.93}}
.sign .role{{font-weight:700;letter-spacing:0.4pt;font-size:9.4pt;position:relative}}
.foot{{left:0;width:210mm;top:270mm;text-align:center;font-size:7pt;color:{MUTED}}}
.hash{{left:0;width:210mm;top:274.4mm;text-align:center;font-family:"Noto Sans Mono";font-size:5.4pt;color:#a2a4ab;letter-spacing:0.1pt}}
</style></head><body><div class="page">
<svg class="ground" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg">{ground(L, int(hash_[:16], 16))}</svg>
<div class="abs head"><b>{L['firm']}</b><br>{L['addr']}<br>{L['ids']}</div>
<div class="abs meta"><span class="k">{L['k_no']}</span><span class="v">{esc(D['number'])}</span><span class="k">{L['k_date']}</span><span>{L['date']}</span></div>
<div class="abs body">
<h1{' style="letter-spacing:0.4em;text-indent:0.4em"' if len(L['title']) > 8 else ''}>{L['title']}</h1><h2>{L['sub']}</h2>
<p>{L['body'].format(name=esc(L['name']), course=esc(L['course']))}</p>{L.get('extra', '')}
<table><tr><th>{L['th'][0]}</th><th>{L['th'][1]}</th></tr>{rows}</table>
{f"<p style='margin-top:6mm'>{L['topics_intro']}</p><ul{two}>{topics}</ul>" if L['topics'] else ""}
<div class="close"><div><div class="place">{L['place']}</div>
<div class="verify"><svg viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">{qr(0, 0, 18, TEXT, text=f"https://{D['url']}/{D['number']}")}</svg>
<div style="max-width:62mm">{L['note']}</div></div></div>
<div class="sign"><div class="space"><svg width="{sw:.2f}mm" height="18mm" viewBox="{sig[sig.index('viewBox="') + 9:sig.index('"', sig.index('viewBox="') + 9)]}">{sig[sig.index('<path'):sig.index('</svg>')]}</svg></div>
<div class="role">{L['role']}</div><div style="position:relative">{L['signer']}</div></div></div>
</div>
<div class="abs foot">{L['foot'].format(no=esc(D['number']))}</div>
<div class="abs hash">SHA-256 {hash_}</div>
</div></body></html>"""
    return html


def demo_data(lang="sr-Latn", topics=None):
    """The data the approved sample was drawn from, as a real document carries
    it: raw fields, composed by the same builder production uses."""
    from texts import confirmation_text

    data = dict(
        name="Veljko Stanojević",
        gender="m",
        course="Čitanje bilansa za vlasnike",
        hours=3,
        completedOn="2026-12-10",
        issuedOn="2026-12-10",
        place="Beograd",
        lecturer="Veljko Stanojević, ovlašćeni računovođa",
        topics=topics or ["prihod i trošak;", "rezultat godine;", "potraživanja i gotovina."],
        number=D["number"],
        url=D["url"],
    )
    data.update(
        {
            "course_sr-Cyrl": "Читање биланса за власнике",
            "course_en": "Reading Financial Statements for Owners",
            "lecturer_sr-Cyrl": "Вељко Станојевић, овлашћени рачуновођа",
            "lecturer_en": "Veljko Stanojević, certified accountant",
            "topics_en": ["income and expenses;", "result for the year;", "receivables and cash."],
        }
    )
    text = confirmation_text(lang, data)
    data["hash"] = hashlib.sha256(
        f"{text['name']}|{data['number']}|{text['course']}|{text['rows']}|{text['topics']}".encode()
    ).hexdigest()
    return data
