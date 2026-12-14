"""The two documents, by name, from one data object.

This is what the worker and the tests call. Everything above it draws; this
only decides which generator, which page size, and where the signature comes
from.
"""

import os
from pathlib import Path

import certificate
import confirmation
import render as render_module

HERE = Path(__file__).resolve().parent
FAKE_SIGNATURE = HERE.parent / "assets" / "potpis-primer.svg"

KINDS = ("certificate", "confirmation")


def signature_path():
    """Veljko's signature on the server, the obviously fake one anywhere else.

    The real one is a person's hand. It is not in this repository, and a
    document rendered without it must look wrong at a glance rather than
    nearly right.
    """
    configured = os.environ.get("KONFIRS_SIGNATURE_SVG")
    if configured and Path(configured).is_file():
        return Path(configured)
    return FAKE_SIGNATURE


def build_html(kind, lang, data):
    if kind not in KINDS:
        raise ValueError(f"unknown document: {kind}")
    payload = dict(data)
    payload.setdefault("signature", str(signature_path()))
    if kind == "certificate":
        return certificate.certificate_html(payload, lang)
    return confirmation.confirmation_html(payload, lang)


def build(kind, lang, data, png=False, chrome=None):
    """The document as bytes: `{pdf, png}`."""
    html = build_html(kind, lang, data)
    return render_module.render(html, portrait=kind == "confirmation", png=png, chrome=chrome)
