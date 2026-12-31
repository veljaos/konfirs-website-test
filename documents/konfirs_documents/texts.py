"""Every word the certificate prints, per language.

sr-Latn is the approved original; sr-Cyrl and en follow it line by line.
"""

CERT = {
    "sr-Latn": dict(
        font="Space Grotesk", mono="Space Mono", fonts=["space-grotesk/300", "space-grotesk/400", "space-grotesk/500",
                                                       "space-grotesk/600", "space-mono/400"],
        academy="AKADEMIJA", title="Sertifikat", sub="o završenoj obuci", lead="OVIM SE POTVRĐUJE DA JE",
        name="Jelena Marković", done="uspešno je završila obuku", course="Čitanje bilansa za vlasnike",
        detail="U trajanju od 3 časa, 10. decembra 2026. godine, u Beogradu",
        issued_k="IZDAT", issued="Beograd, 10. decembar 2026.", fp="OTISAK DOKUMENTA (SHA-256)",
        signer="Veljko Stanojević", role="direktor",
        verify="Elektronski potpisano kvalifikovanim potpisom. Verodostojnost proverite skeniranjem QR koda.",
        micro="KONFIRS AKADEMIJA · SERTIFIKAT",
        note="Sertifikat je potpisan kvalifikovanim elektronskim potpisom i kvalifikovanim vremenskim žigom. "
             "Svaka izmena posle potpisivanja poništava potpis. · ",
    ),
    "sr-Cyrl": dict(
        font="Commissioner", mono="JetBrains Mono", fonts=["commissioner/300", "commissioner/400", "commissioner/500",
                                                          "commissioner/600", "jetbrains-mono/400"],
        academy="АКАДЕМИЈА", title="Сертификат", sub="о завршеној обуци", lead="ОВИМ СЕ ПОТВРЂУЈЕ ДА ЈЕ",
        name="Јелена Марковић", done="успешно је завршила обуку", course="Читање биланса за власнике",
        detail="У трајању од 3 часа, 10. децембра 2026. године, у Београду",
        issued_k="ИЗДАТ", issued="Београд, 10. децембар 2026.", fp="ОТИСАК ДОКУМЕНТА (SHA-256)",
        signer="Вељко Станојевић", role="директор",
        verify="Електронски потписано квалификованим потписом. Веродостојност проверите скенирањем QR кода.",
        micro="KONFIRS AKADEMIJA · СЕРТИФИКАТ",
        note="Сертификат је потписан квалификованим електронским потписом и квалификованим временским жигом. "
             "Свака измена после потписивања поништава потпис. · ",
    ),
    "en": dict(
        font="Space Grotesk", mono="Space Mono", fonts=["space-grotesk/300", "space-grotesk/400", "space-grotesk/500",
                                                       "space-grotesk/600", "space-mono/400"],
        academy="ACADEMY", title="Certificate", sub="of completion", lead="THIS IS TO CERTIFY THAT",
        name="Jelena Marković", done="has successfully completed the training", course="Reading Financial Statements for Owners",
        detail="3 hours, 10 December 2026, Belgrade",
        issued_k="ISSUED", issued="Belgrade, 10 December 2026", fp="DOCUMENT FINGERPRINT (SHA-256)",
        signer="Veljko Stanojević", role="Director",
        verify="Signed with a qualified electronic signature. Scan the QR code to verify.",
        micro="KONFIRS ACADEMY · CERTIFICATE",
        note="This certificate bears a qualified electronic signature and a qualified electronic time stamp. "
             "Any change after signing invalidates the signature. · ",
    ),
}



# --------------------------------------------------------------- the templates
#
# The dictionaries above are the approved samples, demo data and all. What a
# real document prints is the same wording with this document's own name,
# course, hours, dates and place in it, which is what the two builders below
# produce. Every fixed word is still taken from the dictionaries, so changing
# a label changes it in one place.

import language as _lang  # noqa: E402

CERT_DONE = {
    "sr-Latn": "uspešno je {verb} obuku",
    "sr-Cyrl": "успешно је {verb} обуку",
    "en": "has successfully completed the training",
}

CERT_DETAIL = {
    "sr-Latn": "U trajanju od {hours}, {date} godine, u {place}",
    "sr-Cyrl": "У трајању од {hours}, {date} године, у {place}",
    "en": "{hours}, {date}, {place}",
}


# Only a training about rules prints this, so the approved samples have no
# such line and stay as they are.
CERT_LAW = {
    "sr-Latn": "Sadržaj je usklađen sa propisima na dan {date}",
    "sr-Cyrl": "Садржај је усклађен са прописима на дан {date}",
    "en": "The content complies with the rules in force on {date}",
}


def certificate_text(lang, data):
    """The certificate's words for this document: the fixed ones from CERT,
    the rest composed from the data."""
    text = dict(CERT[lang])
    place = data.get("place", "Beograd")
    text["name"] = _lang.person_name(lang, data["name"], data.get("nameCyrl"))
    text["course"] = data.get(f"course_{lang}") or data["course"]
    text["done"] = CERT_DONE[lang].format(
        verb=_lang.completed_verb(lang, data.get("gender", "m"))
    )
    text["detail"] = CERT_DETAIL[lang].format(
        hours=_lang.hours(lang, data["hours"]),
        date=_lang.date_sentence(lang, data["completedOn"]),
        place=_lang.place_in(lang, place, data.get("placeLocative")),
    )
    if data.get("lawAsOf"):
        year, month, day = str(data["lawAsOf"])[:10].split("-")
        text["law"] = CERT_LAW[lang].format(date=f"{day}.{month}.{year}.")
    text["issued"] = (
        f"{_lang.place_name(lang, place)}, {_lang.date_issued(lang, data.get('issuedOn', data['completedOn']))}"
    )
    return text


