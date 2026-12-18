"""A small world of certificates, for testing what the validator says.

The point of these is one real problem. eUprava's time stamping authority
moved to a chain nobody had, and the documents were still perfectly good: an
intact qualified signature from a trusted signer, with a time stamp that
could not be checked. Until this round the validator said nothing about it.

So the world here has two roots. The signer chains to one that the test puts
in the trust folder; the time stamping authority chains to one that it does
not. Everything is made at run time and nothing is committed: a key in a
repository is a key that is not a secret, even a made-up one.
"""

import datetime
import io

from asn1crypto import x509 as asn1_x509
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.x509.oid import ExtendedKeyUsageOID, NameOID

FROM = datetime.datetime(2026, 1, 1, tzinfo=datetime.timezone.utc)
UNTIL = datetime.datetime(2032, 1, 1, tzinfo=datetime.timezone.utc)


def _name(common_name, personal_number=None):
    """A subject, optionally carrying a personal number the way a real one does.

    A Serbian qualified certificate writes the holder's JMBG into the
    subject's serial number, behind `PNORS-`, and often into the common name
    as well. A fixture that carries a fake one is how the masking is proved:
    the number goes in, and nothing that comes out may hold it.
    """
    parts = [
        x509.NameAttribute(NameOID.COUNTRY_NAME, "RS"),
        x509.NameAttribute(NameOID.ORGANIZATION_NAME, "Proba"),
        x509.NameAttribute(NameOID.COMMON_NAME, common_name),
    ]
    if personal_number:
        parts.append(x509.NameAttribute(NameOID.SERIAL_NUMBER, f"PNORS-{personal_number}"))
    return x509.Name(parts)


def _key():
    return rsa.generate_private_key(public_exponent=65537, key_size=2048)


def root(common_name):
    """A self-signed certification authority."""
    key = _key()
    name = _name(common_name)
    certificate = (
        x509.CertificateBuilder()
        .subject_name(name)
        .issuer_name(name)
        .public_key(key.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(FROM)
        .not_valid_after(UNTIL)
        .add_extension(x509.BasicConstraints(ca=True, path_length=None), critical=True)
        .add_extension(
            x509.KeyUsage(
                digital_signature=False,
                content_commitment=False,
                key_encipherment=False,
                data_encipherment=False,
                key_agreement=False,
                key_cert_sign=True,
                crl_sign=True,
                encipher_only=False,
                decipher_only=False,
            ),
            critical=True,
        )
        .sign(key, hashes.SHA256())
    )
    return key, certificate


def leaf(common_name, issuer_key, issuer_cert, time_stamping=False, personal_number=None):
    """An end certificate under a root: a signer, or a time stamping one."""
    key = _key()
    builder = (
        x509.CertificateBuilder()
        .subject_name(_name(common_name, personal_number))
        .issuer_name(issuer_cert.subject)
        .public_key(key.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(FROM)
        .not_valid_after(UNTIL)
        .add_extension(x509.BasicConstraints(ca=False, path_length=None), critical=True)
        .add_extension(
            x509.KeyUsage(
                digital_signature=True,
                content_commitment=not time_stamping,
                key_encipherment=False,
                data_encipherment=False,
                key_agreement=False,
                key_cert_sign=False,
                crl_sign=False,
                encipher_only=False,
                decipher_only=False,
            ),
            critical=True,
        )
    )
    if time_stamping:
        builder = builder.add_extension(
            x509.ExtendedKeyUsage([ExtendedKeyUsageOID.TIME_STAMPING]), critical=True
        )
    return key, builder.sign(issuer_key, hashes.SHA256())


def as_asn1(certificate):
    return asn1_x509.Certificate.load(certificate.public_bytes(serialization.Encoding.DER))


def as_asn1_key(key):
    """A cryptography private key as the asn1crypto structure pyHanko wants."""
    from asn1crypto import keys as asn1_keys

    return asn1_keys.PrivateKeyInfo.load(
        key.private_bytes(
            encoding=serialization.Encoding.DER,
            format=serialization.PrivateFormat.PKCS8,
            encryption_algorithm=serialization.NoEncryption(),
        )
    )


def store(certificates):
    """A certificate store with these in it, for the chain a signer embeds."""
    from pyhanko_certvalidator.registry import SimpleCertificateStore

    return SimpleCertificateStore.from_certs([as_asn1(one) for one in certificates])


def write_pem(path, certificate):
    path.write_bytes(certificate.public_bytes(serialization.Encoding.PEM))


def blank_pdf(text="KA-HHWD-ZG0B-CCR6-EX96"):
    """A one-page PDF with a line of text on it.

    Written by hand rather than drawn, because what is being tested is the
    signature and not the typography, and because a test that needs Chrome
    is a test that does not run everywhere.
    """
    from pyhanko.pdf_utils import generic
    from pyhanko.pdf_utils.generic import pdf_name
    from pyhanko.pdf_utils.writer import PageObject, PdfFileWriter

    writer = PdfFileWriter()
    stream = writer.add_object(
        generic.StreamObject(stream_data=f"BT /F1 12 Tf 72 720 Td ({text}) Tj ET".encode())
    )
    resources = generic.DictionaryObject(
        {
            pdf_name("/Font"): generic.DictionaryObject(
                {
                    pdf_name("/F1"): writer.add_object(
                        generic.DictionaryObject(
                            {
                                pdf_name("/Type"): pdf_name("/Font"),
                                pdf_name("/Subtype"): pdf_name("/Type1"),
                                pdf_name("/BaseFont"): pdf_name("/Helvetica"),
                            }
                        )
                    )
                }
            )
        }
    )
    writer.insert_page(
        PageObject(
            contents=stream,
            media_box=generic.ArrayObject(
                [generic.NumberObject(value) for value in (0, 0, 595, 842)]
            ),
            resources=resources,
        )
    )
    out = io.BytesIO()
    writer.write(out)
    return out.getvalue()
