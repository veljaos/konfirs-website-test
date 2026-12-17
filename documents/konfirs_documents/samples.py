"""The three sample documents, and the goldens they are compared with.

One Sertifikat per language. The four Potvrda samples went with the document
itself: a Potvrda is drawn by Liro Folio now, and its golden lives there.
"""

import certificate

LANGUAGES = ("sr-Latn", "sr-Cyrl", "en")


def samples():
    """`(name, kind, lang, data)` for every sample, in a fixed order."""
    out = []
    for lang in LANGUAGES:
        out.append((f"sertifikat-{lang}", "certificate", lang, certificate.demo_data(lang)))
    return out
