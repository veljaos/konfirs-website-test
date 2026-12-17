"""Putting a file inside a PDF.

The Sertifikat carries its Open Badge: the signed credential, as JSON, as an
embedded file. A reader who has the PDF then has the badge, without asking
anybody for it, and a verifier that knows about embedded credentials finds it
where the specification says to look.

It has to happen before the document goes to be signed, because a signature
covers the bytes of the file and anything added afterwards either breaks it
or ends up outside what was signed.
"""

import io

from pypdf import PdfReader, PdfWriter

MAX_ATTACHMENT = 2 * 1024 * 1024


def attach(pdf: bytes, files: list[dict]) -> bytes:
    """Return the PDF with each `{name, data, mime?, description?}` inside it."""
    if not files:
        return pdf

    reader = PdfReader(io.BytesIO(pdf))
    writer = PdfWriter(clone_from=reader)

    for one in files:
        name = str(one.get("name") or "").strip()
        data = one.get("data")
        if not name or not isinstance(data, (bytes, bytearray)):
            raise ValueError("an attachment needs a name and bytes")
        if len(data) > MAX_ATTACHMENT:
            raise ValueError(f"{name} is larger than the limit for an attachment")
        writer.add_attachment(name, bytes(data))

    out = io.BytesIO()
    writer.write(out)
    return out.getvalue()


def listing(pdf: bytes) -> list[str]:
    """The names of the files inside a PDF, which is what proves one is there."""
    reader = PdfReader(io.BytesIO(pdf))
    return list((reader.attachments or {}).keys())
