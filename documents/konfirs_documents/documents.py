"""The Sertifikat, from one data object.

This is what the worker and the tests call. Everything above it draws; this
only decides which generator and where the signature comes from.

There used to be a second document here, the Potvrda o završenoj obuci, drawn
in portrait with a guilloche frame of its own. Veljko's decision in round 6
was that a training gives one document, the Sertifikat. A Potvrda is now the
plain business document a bank or an employer asks for, made on request and
drawn by Liro Folio, so nothing here draws one. See SPEC.md §4.3.
"""

import os
from pathlib import Path

import certificate
import render as render_module

HERE = Path(__file__).resolve().parent
FAKE_SIGNATURE = HERE.parent / "assets" / "potpis-primer.svg"

KINDS = ("certificate",)


def signature_path():
    """The traced hand, where there is one, and nothing on the server.

    The real tracing is a person's hand. It is not in this repository and it
    is not on the server: production draws no hand at all, because what signs
    a document there is the qualified electronic signature, which has no
    picture. KONFIRS_SIGNATURE_SVG is set only on a machine drawing the
    approved samples; KONFIRS_FAKE_SIGNATURE puts the obviously fake one in
    its place, which is what the goldens are drawn with.
    """
    configured = os.environ.get("KONFIRS_SIGNATURE_SVG")
    if configured and Path(configured).is_file():
        return Path(configured)
    if os.environ.get("KONFIRS_FAKE_SIGNATURE") == "1":
        return FAKE_SIGNATURE
    return None


def build_html(kind, lang, data):
    if kind not in KINDS:
        raise ValueError(f"unknown document: {kind}")
    payload = dict(data)
    drawn = signature_path()
    if drawn is not None:
        payload.setdefault("signature", str(drawn))
    return certificate.certificate_html(payload, lang)


def build(kind, lang, data, png=False, chrome=None):
    """The document as bytes: `{pdf, png}`."""
    html = build_html(kind, lang, data)
    return render_module.render(html, portrait=False, png=png, chrome=chrome)
