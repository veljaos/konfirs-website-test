"""Judging a signature.

Three things are checked here, and each of them cost a real document.

A personal number must never be written down. A Serbian qualified
certificate carries the holder's in its subject, and that subject reaches
the admin, the logs and the verification page.

A time stamp whose authority is not in the trust folder must be a warning,
not a refusal and not silence. It was silence until this round: eUprava's
time stamping authority changed its chain in December and nothing noticed,
because the only thing being reported was "there is a time stamp".

And the trust folder has to hold what it says it holds.
"""

import hashlib
from pathlib import Path

import pytest

import signing

TRUST = Path(__file__).resolve().parents[1] / "trust"


class TestMasking:
    """A personal number is replaced wherever it could be shown."""

    def test_masks_a_bare_thirteen_digit_number(self):
        assert signing.mask_personal("SERIALNUMBER=1234567890123") == "SERIALNUMBER=[LIČNI BROJ]"

    def test_masks_the_prefixed_form(self):
        subject = "Common Name: Petar Petrović, Serial Number: PNORS-0101990710123"
        assert "0101990710123" not in signing.mask_personal(subject)
        assert "[LIČNI BROJ]" in signing.mask_personal(subject)

    def test_leaves_a_number_that_is_not_one_alone(self):
        # A PIB is nine digits and an invoice number is not a run of
        # thirteen; neither is a personal number and neither is masked.
        assert signing.mask_personal("PIB 114457216") == "PIB 114457216"
        assert signing.mask_personal("KA-A-2026-000001") == "KA-A-2026-000001"

    def test_masks_a_longer_run_whole(self):
        # This used to say the opposite: exactly thirteen digits were masked
        # and anything longer was left alone. eUprava writes sixteen, the
        # personal number with three more digits after it, so the rule that
        # looked careful was the one that published the number.
        assert signing.mask_personal("12345678901234") == "[LIČNI BROJ]"
        assert signing.mask_personal("ПЕТАР ПЕТРОВИЋ 0101990710123001") == (
            "ПЕТАР ПЕТРОВИЋ [LIČNI BROJ]"
        )
        assert signing.mask_personal("CA:RS-0101990710123001") == "[LIČNI BROJ]"

    def test_never_leaves_the_personal_number_inside_a_longer_run(self):
        import re

        for subject in (
            "ПЕТАР ПЕТРОВИЋ 0101990710123001",
            "CA:RS-0101990710123001",
            "CN=PETAR PETROVIĆ 0101990710123001,SERIALNUMBER=CA:RS-0101990710123001",
        ):
            masked = signing.mask_personal(subject)
            assert not re.search(r"\d{13,}", masked)
            assert "0101990710123" not in masked


class TestPersonName:
    """The holder as a name, with nothing else in it."""

    def test_prefers_the_name_attributes(self):
        native = {
            "given_name": "ПЕТАР",
            "surname": "ПЕТРОВИЋ",
            "common_name": "ПЕТАР ПЕТРОВИЋ 0101990710123001",
        }
        assert signing.person_name(native) == "ПЕТАР ПЕТРОВИЋ"

    def test_falls_back_to_the_common_name_without_its_digits(self):
        native = {"common_name": "ПЕТАР ПЕТРОВИЋ 0101990710123001"}
        assert signing.person_name(native) == "ПЕТАР ПЕТРОВИЋ"

    def test_survives_nothing(self):
        assert signing.person_name({}) is None
        assert signing.person_name({"common_name": "0101990710123001"}) is None

    def test_survives_nothing(self):
        assert signing.mask_personal(None) is None
        assert signing.mask_personal("") == ""


class TestTrustStore:
    """What the folder holds, as the admin shows it."""

    store = signing.trust_store(TRUST)

    def test_holds_the_four_roots_the_readme_names(self):
        roots = {row["subject"] for row in self.store if row["kind"] == "root"}
        assert any("EID RS CA Root" in one for one in roots)
        assert any("CA Root 2026" in one for one in roots)
        assert any("MUP Root CA 4" in one for one in roots)
        # The 2019 Pošta root stays: signatures made before the change still
        # chain to it, and a document is judged as it was when it was signed.
        assert len([one for one in roots if "Pošta Srbije CA Root" in one]) == 2

    def test_holds_the_issuing_authorities_under_them(self):
        issuers = {row["subject"] for row in self.store if row["kind"] == "issuer"}
        assert any("EID RS Sign" in one for one in issuers)
        assert any("Pošta Srbije CA 2" in one for one in issuers)
        assert any("MUP Gradjani CA 4" in one for one in issuers)

    def test_every_entry_says_who_until_when_and_which(self):
        for row in self.store:
            assert row["subject"]
            assert row["notAfter"] > row["notBefore"]
            assert len(row["sha256"]) == 64

    def test_the_2026_posta_root_is_the_one_euprava_embedded(self):
        """The fingerprint from the signed test file, checked here.

        Taking a root from the file that it is supposed to vouch for would
        be circular. It was downloaded from the authority's own page, and
        this is the check that the two are the same certificate.
        """
        expected = "54EB0C2C8752028F57F7D507EE86C8664674E45640EB417F3DEB3A2EE23EBDE0"
        found = {row["sha256"] for row in self.store}
        assert expected in found

    def test_a_fingerprint_is_the_certificate_itself(self):
        raw = (TRUST / "mup-root-ca-4.crt").read_bytes()
        from asn1crypto import pem, x509

        _, _, der = next(pem.unarmor(raw, multiple=True))
        certificate = x509.Certificate.load(der)
        assert signing.fingerprint(certificate) == hashlib.sha256(der).hexdigest().upper()


def _sign(pdf_bytes, signer_key, signer_cert, chain, timestamper=None):
    """Sign a PDF the way a signing tool would, with or without a time stamp."""
    import io

    from pyhanko.pdf_utils.incremental_writer import IncrementalPdfFileWriter
    from pyhanko.sign import signers
    from pyhanko.sign.fields import SigFieldSpec, append_signature_field

    from tests.fixtures import as_asn1, as_asn1_key, store

    writer = IncrementalPdfFileWriter(io.BytesIO(pdf_bytes))
    append_signature_field(writer, SigFieldSpec(sig_field_name="Potpis"))

    signer = signers.SimpleSigner(
        signing_cert=as_asn1(signer_cert),
        signing_key=as_asn1_key(signer_key),
        cert_registry=store(chain),
    )

    out = signers.sign_pdf(
        writer,
        signers.PdfSignatureMetadata(field_name="Potpis"),
        signer=signer,
        timestamper=timestamper,
    )
    return out.getvalue()


class TestAnUntrustedTimeStamp:
    """A good signature with a time stamp nobody can check is still good.

    This is the December case, exactly: eUprava's time stamping authority
    moved under a root that was not in the trust folder. The document was
    not damaged and the signer was not in doubt; what could not be proved
    was when. The right answer is to accept it and say so.
    """

    @pytest.fixture(scope="class")
    def signed(self, tmp_path_factory):
        from pyhanko.sign import timestamps

        from tests.fixtures import as_asn1, as_asn1_key, blank_pdf, leaf, root, write_pem

        signer_root_key, signer_root = root("Proba Root")
        signer_key, signer_cert = leaf("Potpisnik Probni", signer_root_key, signer_root)

        tsa_root_key, tsa_root = root("Proba TSA Root")
        tsa_key, tsa_cert = leaf("Proba TSA", tsa_root_key, tsa_root, time_stamping=True)

        timestamper = timestamps.DummyTimeStamper(
            tsa_cert=as_asn1(tsa_cert),
            tsa_key=as_asn1_key(tsa_key),
            certs_to_embed=[as_asn1(tsa_root)],
        )

        pdf = _sign(
            blank_pdf(),
            signer_key,
            signer_cert,
            [signer_root],
            timestamper=timestamper,
        )

        # Only the signer's root goes into the trust folder. The time
        # stamping authority's does not, which is the whole point.
        folder = tmp_path_factory.mktemp("trust")
        write_pem(folder / "proba-root.crt", signer_root)
        return pdf, folder

    def test_the_document_is_accepted(self, signed, monkeypatch):
        pdf, folder = signed
        monkeypatch.setattr(signing, "TRUST", folder)
        verdict = signing.validate(pdf)
        assert verdict["intact"] is True
        assert verdict["trusted"] is True
        assert verdict["ok"] is True

    def test_and_the_time_stamp_is_a_warning(self, signed, monkeypatch):
        pdf, folder = signed
        monkeypatch.setattr(signing, "TRUST", folder)
        verdict = signing.validate(pdf)
        assert verdict["timestamp"]["present"] is True
        assert verdict["timestamp"]["trusted"] is False
        assert any("Vremenski žig nije proveren" in one for one in verdict["warnings"])

    def test_the_warning_names_the_authority(self, signed, monkeypatch):
        """So the next chain change is seen the day it happens."""
        pdf, folder = signed
        monkeypatch.setattr(signing, "TRUST", folder)
        warning = signing.validate(pdf)["warnings"][0]
        assert "Proba TSA" in warning
        assert "Proba TSA Root" in warning


class TestNoTimeStampAtAll:
    """PAdES B-B: a qualified signature with no time stamp.

    That is what a signature made with an identity card through Liro Bridge
    looks like. It is a valid qualified signature; what it does not carry is
    proof of when. Refusing it would be refusing a good document.
    """

    @pytest.fixture(scope="class")
    def signed(self, tmp_path_factory):
        from tests.fixtures import blank_pdf, leaf, root, write_pem

        root_key, root_cert = root("Proba Root")
        signer_key, signer_cert = leaf("Potpisnik Probni", root_key, root_cert)
        pdf = _sign(blank_pdf(), signer_key, signer_cert, [root_cert])

        folder = tmp_path_factory.mktemp("trust")
        write_pem(folder / "proba-root.crt", root_cert)
        return pdf, folder

    def test_it_is_accepted_with_a_warning(self, signed, monkeypatch):
        pdf, folder = signed
        monkeypatch.setattr(signing, "TRUST", folder)
        verdict = signing.validate(pdf)
        assert verdict["ok"] is True
        assert verdict["timestamped"] is False
        assert any("nema vremenski žig" in one for one in verdict["warnings"])


class TestWhoMaySign:
    """The allowed list is matched by fingerprint, not by a typed name."""

    @pytest.fixture(scope="class")
    def signed(self, tmp_path_factory):
        from tests.fixtures import blank_pdf, leaf, root, write_pem

        root_key, root_cert = root("Proba Root")
        signer_key, signer_cert = leaf("Potpisnik Probni", root_key, root_cert)
        other_key, other_cert = leaf("Neko Drugi", root_key, root_cert)
        pdf = _sign(blank_pdf(), signer_key, signer_cert, [root_cert])
        other = _sign(blank_pdf(), other_key, other_cert, [root_cert])

        folder = tmp_path_factory.mktemp("trust")
        write_pem(folder / "proba-root.crt", root_cert)
        return pdf, other, folder

    def test_an_empty_list_lets_nobody_in(self, signed, monkeypatch):
        """Empty is "nobody yet", not "anybody"."""
        pdf, _other, folder = signed
        monkeypatch.setattr(signing, "TRUST", folder)
        verdict = signing.validate(pdf, allowed_fingerprints=[])
        assert verdict["ok"] is False
        assert verdict["reason"] == "no-allowed-signers"

    def test_the_allowed_certificate_is_accepted(self, signed, monkeypatch):
        pdf, _other, folder = signed
        monkeypatch.setattr(signing, "TRUST", folder)
        who = signing.describe_signer(pdf)
        assert who["ok"] is True
        verdict = signing.validate(pdf, allowed_fingerprints=[who["sha256"]])
        assert verdict["ok"] is True

    def test_another_certificate_under_the_same_root_is_not(self, signed, monkeypatch):
        """Trusted is not the same as allowed."""
        pdf, other, folder = signed
        monkeypatch.setattr(signing, "TRUST", folder)
        allowed = signing.describe_signer(pdf)["sha256"]
        verdict = signing.validate(other, allowed_fingerprints=[allowed])
        assert verdict["ok"] is False
        assert verdict["reason"] == "wrong-signer"

    def test_a_fingerprint_with_colons_in_it_still_matches(self, signed, monkeypatch):
        pdf, _other, folder = signed
        monkeypatch.setattr(signing, "TRUST", folder)
        bare = signing.describe_signer(pdf)["sha256"]
        spaced = ":".join(bare[index : index + 2] for index in range(0, len(bare), 2))
        assert signing.validate(pdf, allowed_fingerprints=[spaced])["ok"] is True


class TestUnreadable:
    """Every refusal has a reason somebody can act on."""

    def test_a_file_that_is_not_a_pdf(self):
        verdict = signing.validate(b"this is not a PDF")
        assert verdict["ok"] is False
        assert verdict["reason"] == "unreadable"

    def test_a_pdf_with_no_signature_in_it(self):
        from tests.fixtures import blank_pdf

        verdict = signing.validate(blank_pdf())
        assert verdict["ok"] is False
        assert verdict["reason"] == "no-signature"


class TestThePrivateSamples:
    """The real signed files, when the machine running this has them.

    They carry a personal number, so they are never in the repository and
    never in a package. Point the two variables at them and this runs;
    leave them unset and it stands aside, saying so.
    """

    def test_the_euprava_sample(self):
        import os

        path = os.environ.get("KONFIRS_EUPRAVA_SAMPLE_PDF")
        if not path or not Path(path).is_file():
            pytest.skip("Set KONFIRS_EUPRAVA_SAMPLE_PDF to the private sample to run this.")
        verdict = signing.validate(Path(path).read_bytes())
        assert verdict["intact"] is True
        assert verdict["trusted"] is True
        # Whatever else it says, it must not say a personal number.
        assert "[LIČNI BROJ]" in verdict["signer"]["subject"] or not any(
            part.isdigit() and len(part) == 13
            for part in verdict["signer"]["subject"].replace(",", " ").split()
        )

    def test_the_2026_sample_has_a_trusted_time_stamp_now(self):
        import os

        path = os.environ.get("KONFIRS_EUPRAVA_SAMPLE_2026_PDF")
        if not path or not Path(path).is_file():
            pytest.skip("Set KONFIRS_EUPRAVA_SAMPLE_2026_PDF to the private sample to run this.")
        verdict = signing.validate(Path(path).read_bytes())
        assert verdict["trusted"] is True
        # The reason the 2026 Pošta chain was added in this round.
        stamp = verdict["documentTimestamp"]["present"] and verdict["documentTimestamp"]
        assert (stamp or verdict["timestamp"])["trusted"] is True

class TestNothingLeaksAPersonalNumber:
    """A real signature, a fake JMBG, and nothing that comes out holds it.

    The masking functions are tested above on their own. This signs a
    document with a certificate whose subject carries a personal number, the
    way a Serbian qualified certificate does, and reads the whole verdict:
    every string in it, nested as deep as it goes. The number the signer was
    given must appear nowhere, because from here it travels into the
    database, into the admin and onto the verification page.
    """

    FAKE = "0101990710123"

    @pytest.fixture(scope="class")
    def signed(self, tmp_path_factory):
        from tests.fixtures import blank_pdf, leaf, root, write_pem

        signer_root_key, signer_root = root("Proba Root")
        signer_key, signer_cert = leaf(
            f"Petar Petrovic PNORS-{self.FAKE}",
            signer_root_key,
            signer_root,
            personal_number=self.FAKE,
        )
        pdf = _sign(blank_pdf(), signer_key, signer_cert, [signer_root])
        folder = tmp_path_factory.mktemp("trust")
        write_pem(folder / "proba-root.crt", signer_root)
        return pdf, folder

    @staticmethod
    def _strings(value):
        """Every string in the verdict, however deeply it sits."""
        if isinstance(value, str):
            yield value
        elif isinstance(value, dict):
            for key, inner in value.items():
                yield str(key)
                yield from TestNothingLeaksAPersonalNumber._strings(inner)
        elif isinstance(value, (list, tuple)):
            for inner in value:
                yield from TestNothingLeaksAPersonalNumber._strings(inner)

    def test_the_signature_is_read_at_all(self, signed, monkeypatch):
        pdf, folder = signed
        monkeypatch.setattr(signing, "TRUST", folder)
        verdict = signing.validate(pdf)
        assert verdict["intact"] is True
        assert verdict["signer"]["commonName"]

    def test_the_number_is_nowhere_in_the_verdict(self, signed, monkeypatch):
        pdf, folder = signed
        monkeypatch.setattr(signing, "TRUST", folder)
        verdict = signing.validate(pdf)
        leaked = [text for text in self._strings(verdict) if self.FAKE in text]
        assert leaked == []

    def test_the_masked_shape_is_there_instead(self, signed, monkeypatch):
        pdf, folder = signed
        monkeypatch.setattr(signing, "TRUST", folder)
        verdict = signing.validate(pdf)
        assert any("[LIČNI BROJ]" in text for text in self._strings(verdict))

    def test_the_signer_description_holds_none_of_it(self, signed, monkeypatch):
        pdf, folder = signed
        monkeypatch.setattr(signing, "TRUST", folder)
        described = signing.describe_signer(pdf)
        assert self.FAKE not in str(described)


class TestADocumentTimeStamp:
    """A document time stamp is read, not thrown away.

    eUprava signs at B-LTA: the signature, and then a second, separate
    `/DocTimeStamp` over the whole file. That second one carries no signer,
    only a time authority, and pyHanko refuses to read it as a signature. It
    used to be passed to `validate_pdf_signature` all the same, the raise
    was swallowed, and every one of those documents came back saying it had
    no time stamp at all. `validate_pdf_timestamp` is the one that reads it.
    """

    @pytest.fixture(scope="class")
    def stamped(self, tmp_path_factory):
        import io

        from pyhanko.pdf_utils.incremental_writer import IncrementalPdfFileWriter
        from pyhanko.sign import timestamps
        from pyhanko.sign.signers.pdf_signer import PdfTimeStamper

        from tests.fixtures import as_asn1, as_asn1_key, blank_pdf, leaf, root, write_pem

        signer_root_key, signer_root = root("Proba Root")
        signer_key, signer_cert = leaf(
            "ПЕТАР ПЕТРОВИЋ 0101990710123001", signer_root_key, signer_root
        )

        tsa_root_key, tsa_root = root("Proba TSA Root")
        tsa_key, tsa_cert = leaf("Proba TSA", tsa_root_key, tsa_root, time_stamping=True)
        timestamper = timestamps.DummyTimeStamper(
            tsa_cert=as_asn1(tsa_cert),
            tsa_key=as_asn1_key(tsa_key),
            certs_to_embed=[as_asn1(tsa_root)],
        )

        # Signed with no time stamp inside the signature, then stamped over
        # the whole file: exactly the shape eUprava produces.
        signed = _sign(blank_pdf(), signer_key, signer_cert, [signer_root])
        writer = IncrementalPdfFileWriter(io.BytesIO(signed))
        out = PdfTimeStamper(timestamper).timestamp_pdf(
            writer, "sha256", timestamper=timestamper
        )
        pdf = out.getvalue()

        folder = tmp_path_factory.mktemp("trust")
        write_pem(folder / "proba-root.crt", signer_root)
        write_pem(folder / "proba-tsa-root.crt", tsa_root)
        return pdf, folder

    def test_the_stamp_is_found(self, stamped, monkeypatch):
        pdf, folder = stamped
        monkeypatch.setattr(signing, "TRUST", folder)
        verdict = signing.validate(pdf)
        assert verdict["documentTimestamp"]["present"] is True
        assert verdict["timestamped"] is True

    def test_it_says_whether_it_covers_the_whole_file(self, stamped, monkeypatch):
        pdf, folder = stamped
        monkeypatch.setattr(signing, "TRUST", folder)
        stamp = signing.validate(pdf)["documentTimestamp"]
        assert stamp["coversWholeFile"] is True
        assert stamp["intact"] is True

    def test_a_trusted_stamp_raises_no_warning(self, stamped, monkeypatch):
        pdf, folder = stamped
        monkeypatch.setattr(signing, "TRUST", folder)
        verdict = signing.validate(pdf)
        assert verdict["documentTimestamp"]["trusted"] is True
        assert not any("vremenski žig" in one.lower() for one in verdict["warnings"])

    def test_the_personal_number_does_not_come_out_with_it(self, stamped, monkeypatch):
        import json
        import re

        pdf, folder = stamped
        monkeypatch.setattr(signing, "TRUST", folder)
        verdict = signing.validate(pdf)
        said = json.dumps(verdict, ensure_ascii=False)
        assert "0101990710123" not in said
        # Not inside a fingerprint: sixty-four random hexadecimal signs have
        # thirteen digits in a row about once in fifteen runs.
        assert not re.search(r"(?<![0-9A-Fa-f])\d{13,}(?![0-9A-Fa-f])", said)
        assert verdict["signer"]["name"] == "ПЕТАР ПЕТРОВИЋ"
