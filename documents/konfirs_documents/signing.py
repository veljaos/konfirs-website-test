"""Reading the signature eUprava puts on a document.

Veljko signs in the eUprava cloud, with his own qualified certificate. The
server never signs anything and holds no key. What it does is judge what comes
back, and it asks five questions:

  1. is there a signature, and does it cover the whole document;
  2. is it intact, byte for byte, over what it covers;
  3. does it chain to a Serbian qualified root we trust (trust/);
  4. is the signer the certificate configured in the admin;
  5. is the document under it the document we drew.

The fifth question cannot be a byte comparison. eUprava rewrites the original
revision as it signs, so the signed file is not the unsigned file with bytes
appended. The text of the page is compared instead.
"""

import os
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
TRUST = Path(os.environ.get("KONFIRS_TRUST_ROOTS", HERE.parent / "trust"))


def trust_roots(folder=None):
    """What is in the trust folder, split into roots and the rest.

    A root signs itself; an issuing CA under it does not. Both are read from
    the same folder, because keeping the issuing CA here as well means a
    document still validates when the chain inside it is incomplete.
    """
    from asn1crypto import pem, x509

    folder = Path(folder or TRUST)
    roots, others = [], []
    for path in sorted(folder.glob("*.crt")):
        raw = path.read_bytes()
        chunks = (
            [der for _, _, der in pem.unarmor(raw, multiple=True)] if pem.detect(raw) else [raw]
        )
        for der in chunks:
            certificate = x509.Certificate.load(der)
            if certificate.subject == certificate.issuer:
                roots.append(certificate)
            else:
                others.append(certificate)
    return roots, others


def page_text(pdf_bytes):
    """The words on every page, with the spacing thrown away.

    Whitespace differs between two writers of the same page, and means
    nothing; a changed name or number does not survive this.
    """
    import io

    from pypdf import PdfReader

    reader = PdfReader(io.BytesIO(pdf_bytes))
    return ["".join((page.extract_text() or "").split()) for page in reader.pages]


def validate(pdf_bytes, expect_serial=None, expect_common_name=None, unsigned_bytes=None):
    """The verdict on one signed PDF."""
    import io

    from pyhanko.pdf_utils.reader import PdfFileReader
    from pyhanko.sign.validation import validate_pdf_signature
    from pyhanko_certvalidator import ValidationContext

    roots, others = trust_roots()
    try:
        reader = PdfFileReader(io.BytesIO(pdf_bytes))
        signatures = list(reader.embedded_signatures)
    except Exception as error:  # noqa: BLE001 - the caller is told why
        return {"ok": False, "reason": "unreadable", "detail": str(error)}

    if not signatures:
        return {"ok": False, "reason": "no-signature"}

    signature = signatures[0]
    context = ValidationContext(
        trust_roots=roots,
        other_certs=others,
        allow_fetching=False,
        revocation_mode="soft-fail",
        # The document is judged as it was when it was signed, which is what
        # the embedded time stamp is for.
        moment=signature.self_reported_timestamp or datetime.now(timezone.utc),
    )

    try:
        status = validate_pdf_signature(signature, signer_validation_context=context)
    except Exception as error:  # noqa: BLE001
        return {"ok": False, "reason": "unreadable", "detail": str(error)}

    certificate = signature.signer_cert
    subject = certificate.subject.human_friendly
    native = certificate.subject.native
    # A Serbian qualified certificate carries two serial numbers in the
    # subject: the CA's own and the one from the register. asn1crypto hands
    # back a list when there is more than one.
    raw_serial = native.get("serial_number")
    serials = [raw_serial] if isinstance(raw_serial, str) else list(raw_serial or [])
    serial = next((value for value in serials if value.startswith("CA:")), None) or (
        serials[0] if serials else None
    )
    common_name = native.get("common_name") or None

    verdict = {
        "ok": False,
        "intact": bool(status.intact),
        "valid": bool(status.valid),
        "trusted": bool(status.trusted),
        "coversWholeDocument": bool(status.coverage.name in ("ENTIRE_FILE", "ENTIRE_REVISION")),
        "coverage": status.coverage.name,
        "signer": {
            "subject": subject,
            "serialNumber": serial,
            "serialNumbers": serials,
            "commonName": common_name,
        },
        "signedAt": (
            signature.self_reported_timestamp.isoformat()
            if signature.self_reported_timestamp
            else None
        ),
        "timestamped": bool(getattr(status, "timestamp_validity", None)),
        "summary": status.summary(),
    }

    if not status.intact:
        verdict["reason"] = "bad-signature"
        return verdict
    if not verdict["coversWholeDocument"]:
        verdict["reason"] = "range-not-whole-file"
        return verdict
    if not status.trusted:
        verdict["reason"] = "not-trusted"
        verdict["detail"] = status.summary()
        return verdict
    if expect_serial and expect_serial not in serials:
        verdict["reason"] = "wrong-signer"
        verdict["detail"] = serial or subject
        return verdict
    if expect_common_name and expect_common_name.lower() not in (common_name or "").lower():
        verdict["reason"] = "wrong-signer"
        verdict["detail"] = common_name or subject
        return verdict

    if unsigned_bytes is not None:
        try:
            if page_text(pdf_bytes) != page_text(unsigned_bytes):
                verdict["reason"] = "not-our-document"
                return verdict
        except Exception as error:  # noqa: BLE001
            verdict["reason"] = "unreadable"
            verdict["detail"] = str(error)
            return verdict
        verdict["contentMatched"] = True

    verdict["ok"] = True
    return verdict
