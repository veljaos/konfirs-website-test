"""Reading the signature that was put on a document.

Veljko signs in the eUprava cloud or with his identity card. The server never
signs anything and holds no key. What it does is judge what comes back, and it
asks five questions:

  1. is there a signature, and does it cover the whole document;
  2. is it intact, byte for byte, over what it covers;
  3. does it chain to a Serbian qualified root we trust (trust/);
  4. is the signer one of the certificates allowed in the admin;
  5. is the document under it the document we drew.

The fifth question cannot be a byte comparison. eUprava rewrites the original
revision as it signs, so the signed file is not the unsigned file with bytes
appended. The text of the page is compared instead.

Two things are reported rather than refused. A time stamp whose authority is
not in the trust folder, and a signature with no time stamp at all: both are
warnings on an otherwise good document. A qualified signature stands without
a time stamp; what the time stamp adds is proof of when, and the right answer
to a missing one is to say so, not to throw the document away. The warning
names the authority and its issuer, so the next time that chain changes it is
seen the day it happens rather than months later.

Who the signer is is matched by the certificate's SHA-256, not by its subject
line. A Serbian qualified certificate carries the holder's personal number in
that line, and configuring a signer must not mean typing one in.
"""

import hashlib
import os
import re
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
TRUST = Path(os.environ.get("KONFIRS_TRUST_ROOTS", HERE.parent / "trust"))

#: What a personal number looks like inside a certificate subject. A Serbian
#: JMBG is thirteen digits, and a qualified certificate writes it either bare
#: or behind `PNORS-`. eUprava's own certificates write sixteen: the personal
#: number with three more digits after it, in the common name and again behind
#: `CA:RS-` in the serial. A pattern that insisted on exactly thirteen matched
#: neither, and let the number through whole. So any run of thirteen digits or
#: more is masked, all of it: a longer run that is not a personal number loses
#: nothing by being masked, and a longer run that is one must not survive.
PERSONAL_NUMBER = re.compile(r"(?:(?:PNO[A-Z]{2}|CA:[A-Z]{2})-)?(?<!\d)\d{13,}(?!\d)")


def mask_personal(text):
    """A string with any personal number in it replaced by its shape."""
    if not text:
        return text
    return PERSONAL_NUMBER.sub("[LIČNI BROJ]", str(text))


def person_name(native):
    """The holder's name, from the certificate's own name attributes.

    The common name of a Serbian qualified certificate is not a name: it is
    the name with the holder's personal number appended. Printing it on a
    public page publishes that number, and masking it leaves a page that says
    "PETAR PETROVIĆ [LIČNI BROJ]", which tells a reader something about the
    holder that is none of their business. The certificate carries the given
    name and the surname as their own attributes, so those are what we read,
    and the common name is only a last resort with its digits stripped.
    """
    given = (native.get("given_name") or "").strip()
    surname = (native.get("surname") or "").strip()
    if given or surname:
        return " ".join(part for part in (given, surname) if part)
    common = (native.get("common_name") or "").strip()
    if not common:
        return None
    # No given name and no surname: keep the words of the common name and
    # drop every run of digits, masked or not.
    cleaned = re.sub(r"\s*\[LIČNI BROJ\]\s*", " ", mask_personal(common))
    cleaned = re.sub(r"(?<!\S)\d+(?!\S)", " ", cleaned)
    cleaned = re.sub(r"\s{2,}", " ", cleaned).strip(" ,;")
    return cleaned or None


def fingerprint(certificate):
    """The SHA-256 of a certificate, upper case, no separators."""
    return hashlib.sha256(certificate.dump()).hexdigest().upper()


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


def trust_store(folder=None):
    """The trust folder as the admin shows it: who, until when, and which."""
    roots, others = trust_roots(folder)
    out = []
    for certificate, kind in [(one, "root") for one in roots] + [
        (one, "issuer") for one in others
    ]:
        validity = certificate["tbs_certificate"]["validity"]
        out.append(
            {
                "kind": kind,
                "subject": mask_personal(certificate.subject.human_friendly),
                "issuer": mask_personal(certificate.issuer.human_friendly),
                "notBefore": validity["not_before"].native.isoformat(),
                "notAfter": validity["not_after"].native.isoformat(),
                "sha256": fingerprint(certificate),
            }
        )
    return out


def page_text(pdf_bytes):
    """The words on every page, with the spacing thrown away.

    Whitespace differs between two writers of the same page, and means
    nothing; a changed name or number does not survive this.
    """
    import io

    from pypdf import PdfReader

    reader = PdfReader(io.BytesIO(pdf_bytes))
    return ["".join((page.extract_text() or "").split()) for page in reader.pages]


def _timestamp_of(status, context):
    """What the time stamp on a signature says, and whether it is trusted.

    `present` is the only one of these that is certain without a chain: the
    rest describe a chain that may not be in the trust folder, which is the
    thing this is here to notice.
    """
    validity = getattr(status, "timestamp_validity", None)
    if validity is None:
        return {"present": False, "intact": False, "trusted": False, "tsa": None, "time": None}

    certificate = getattr(validity, "signing_cert", None)
    when = getattr(validity, "timestamp", None)
    return {
        "present": True,
        "intact": bool(getattr(validity, "intact", False)),
        "trusted": bool(getattr(validity, "trusted", False)),
        "tsa": mask_personal(certificate.subject.human_friendly) if certificate else None,
        "tsaIssuer": mask_personal(certificate.issuer.human_friendly) if certificate else None,
        "time": when.isoformat() if when else None,
    }


def validate(
    pdf_bytes,
    expect_serial=None,
    expect_common_name=None,
    unsigned_bytes=None,
    allowed_fingerprints=None,
):
    """The verdict on one signed PDF.

    `allowed_fingerprints` is the list of certificates the admin allows, by
    SHA-256. An empty list means nobody is allowed yet, which is refused with
    a reason of its own rather than quietly letting any trusted signer in.
    """
    import io

    from pyhanko.pdf_utils.reader import PdfFileReader
    from pyhanko.sign.validation import validate_pdf_signature, validate_pdf_timestamp
    from pyhanko_certvalidator import ValidationContext

    roots, others = trust_roots()
    try:
        # Not strict. A hybrid-reference PDF, which is what Word writes, is
        # refused outright in strict mode with a message about settings; the
        # reader deserves a real verdict on the signature instead.
        reader = PdfFileReader(io.BytesIO(pdf_bytes), strict=False)
        signatures = list(reader.embedded_signatures)
    except Exception as error:  # noqa: BLE001 - the caller is told why
        return {"ok": False, "reason": "unreadable", "detail": mask_personal(str(error))}

    if not signatures:
        return {"ok": False, "reason": "no-signature"}

    # The first signature is the one that signs the document. A document time
    # stamp added afterwards is another embedded signature, of type
    # /ETSI.RFC3161, and is reported separately below.
    signature = signatures[0]
    document_stamps = [
        one
        for one in signatures[1:]
        if str(getattr(one, "sig_object", {}).get("/SubFilter", "")) == "/ETSI.RFC3161"
    ]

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
        return {"ok": False, "reason": "unreadable", "detail": mask_personal(str(error))}

    certificate = signature.signer_cert
    subject = mask_personal(certificate.subject.human_friendly)
    native = certificate.subject.native
    # A Serbian qualified certificate carries two serial numbers in the
    # subject: the CA's own and the one from the register. asn1crypto hands
    # back a list when there is more than one.
    raw_serial = native.get("serial_number")
    raw_serials = [raw_serial] if isinstance(raw_serial, str) else list(raw_serial or [])
    # One of these is usually the personal number, behind `PNORS-` or bare, so
    # each is masked before it goes anywhere. The CA's own serial, which is
    # what identifies the certificate, is not a personal number and survives.
    serials = [mask_personal(value) for value in raw_serials]
    serial = next((value for value in serials if value.startswith("CA:")), None) or (
        serials[0] if serials else None
    )
    common_name = native.get("common_name") or None
    validity = certificate["tbs_certificate"]["validity"]

    signature_stamp = _timestamp_of(status, context)
    document_stamp = {"present": False, "intact": False, "trusted": False, "coversWholeFile": False}
    for stamp in document_stamps:
        # A document time stamp is not a signature, and pyHanko refuses to
        # read it as one: it carries no signer, only a time authority. Sent
        # to validate_pdf_signature it raised, the except swallowed it, and
        # every eUprava B-LTA file came back saying it had no time stamp at
        # all. validate_pdf_timestamp is the one that reads it.
        stamp_cert = stamp.signer_cert
        present = {
            "present": True,
            "tsa": mask_personal(stamp_cert.subject.human_friendly) if stamp_cert else None,
            "tsaIssuer": mask_personal(stamp_cert.issuer.human_friendly) if stamp_cert else None,
            "time": (
                stamp.self_reported_timestamp.isoformat()
                if stamp.self_reported_timestamp
                else None
            ),
        }
        try:
            stamp_status = validate_pdf_timestamp(stamp, validation_context=context)
        except Exception as error:  # noqa: BLE001
            # The stamp is there and we could not judge it. That is a warning
            # on an otherwise good document, not a document without a stamp.
            document_stamp = {
                **present,
                "intact": False,
                "trusted": False,
                "coversWholeFile": False,
                "unreadable": mask_personal(str(error)),
            }
            break
        document_stamp = {
            **present,
            "intact": bool(stamp_status.intact),
            "trusted": bool(stamp_status.trusted),
            "coversWholeFile": bool(stamp_status.coverage.name == "ENTIRE_FILE"),
        }
        break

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
            # The name as the certificate itself gives it, given name and
            # surname. This is what a reader of the verification page sees.
            "name": person_name(native),
            "givenName": (native.get("given_name") or None),
            "surname": (native.get("surname") or None),
            "commonName": mask_personal(common_name),
            "issuer": mask_personal(certificate.issuer.human_friendly),
            "sha256": fingerprint(certificate),
            "notBefore": validity["not_before"].native.isoformat(),
            "notAfter": validity["not_after"].native.isoformat(),
        },
        "signedAt": (
            signature.self_reported_timestamp.isoformat()
            if signature.self_reported_timestamp
            else None
        ),
        "timestamped": signature_stamp["present"] or document_stamp["present"],
        "timestamp": signature_stamp,
        "documentTimestamp": document_stamp,
        "warnings": [],
        "summary": mask_personal(status.summary()),
    }

    # A missing or untrusted time stamp is a warning, never a refusal. The
    # authority is named, so the next chain change is noticed at once.
    trusted_stamp = (signature_stamp["present"] and signature_stamp["trusted"]) or (
        document_stamp["present"] and document_stamp["trusted"]
    )
    if not verdict["timestamped"]:
        verdict["warnings"].append(
            "Dokument nema vremenski žig. Potpis važi, ali vreme potpisivanja nije dokazano."
        )
    elif document_stamp.get("unreadable"):
        who = document_stamp.get("tsa") or "nepoznat"
        verdict["warnings"].append(
            f"Vremenski žig nije mogao da se pročita. Žig je izdao {who}."
        )
    elif not trusted_stamp:
        who = signature_stamp["tsa"] or document_stamp.get("tsa") or "nepoznat"
        issuer = signature_stamp.get("tsaIssuer") or document_stamp.get("tsaIssuer") or "nepoznat"
        verdict["warnings"].append(
            "Vremenski žig nije proveren: lanac TSA nije u skladištu poverenja. "
            f"Žig je izdao {who}, pod {issuer}."
        )

    if not status.intact:
        verdict["reason"] = "bad-signature"
        return verdict
    if not verdict["coversWholeDocument"]:
        verdict["reason"] = "range-not-whole-file"
        return verdict
    if not status.trusted:
        verdict["reason"] = "not-trusted"
        verdict["detail"] = mask_personal(status.summary())
        return verdict

    # Who is allowed to sign, by certificate rather than by a typed subject.
    if allowed_fingerprints is not None:
        allowed = {str(one).replace(":", "").upper() for one in allowed_fingerprints if one}
        if not allowed:
            verdict["reason"] = "no-allowed-signers"
            return verdict
        if verdict["signer"]["sha256"] not in allowed:
            verdict["reason"] = "wrong-signer"
            verdict["detail"] = verdict["signer"]["sha256"]
            return verdict

    if expect_serial and expect_serial not in serials:
        verdict["reason"] = "wrong-signer"
        verdict["detail"] = mask_personal(serial or subject)
        return verdict
    if expect_common_name and expect_common_name.lower() not in (common_name or "").lower():
        verdict["reason"] = "wrong-signer"
        verdict["detail"] = mask_personal(common_name or subject)
        return verdict

    if unsigned_bytes is not None:
        try:
            if page_text(pdf_bytes) != page_text(unsigned_bytes):
                verdict["reason"] = "not-our-document"
                return verdict
        except Exception as error:  # noqa: BLE001
            verdict["reason"] = "unreadable"
            verdict["detail"] = mask_personal(str(error))
            return verdict
        verdict["contentMatched"] = True

    verdict["ok"] = True
    return verdict


def describe_signer(pdf_bytes):
    """Who signed this file, for adding them to the allowed list.

    The admin takes any PDF somebody signed with the certificate they want
    allowed, and this reads the certificate out of it. Nothing is validated
    here beyond being able to read it: the point is to learn the fingerprint,
    not to judge the document.
    """
    import io

    from pyhanko.pdf_utils.reader import PdfFileReader

    try:
        reader = PdfFileReader(io.BytesIO(pdf_bytes), strict=False)
        signatures = list(reader.embedded_signatures)
    except Exception as error:  # noqa: BLE001
        return {"ok": False, "reason": "unreadable", "detail": mask_personal(str(error))}

    if not signatures:
        return {"ok": False, "reason": "no-signature"}

    certificate = signatures[0].signer_cert
    native = certificate.subject.native
    validity = certificate["tbs_certificate"]["validity"]
    return {
        "ok": True,
        "sha256": fingerprint(certificate),
        "holder": person_name(native) or mask_personal(certificate.subject.human_friendly),
        "issuer": mask_personal(certificate.issuer.human_friendly),
        "subject": mask_personal(certificate.subject.human_friendly),
        "notBefore": validity["not_before"].native.isoformat(),
        "notAfter": validity["not_after"].native.isoformat(),
    }
