"""Every word the certificate and the confirmation print, per language.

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

CONF = {
    "sr-Latn": dict(
        academy="AKADEMIJA", firm="Konfirs d.o.o. Beograd", addr="Timočka 22, 11118 Beograd-Vračar",
        ids="PIB: 114457216 · MB: 22026429", k_no="Broj", k_date="Datum", date="10.12.2026.",
        title="POTVRDA", sub="O ZAVRŠENOJ OBUCI", name="Veljko Stanojević",
        body="Potvrđuje se da je <b>{name}</b> uspešno završio obuku „{course}“, koju je organizovala Konfirs "
             "Akademija, u trajanju od 3 časa. Obuka je završena 10. decembra 2026. godine u Beogradu.",
        course="Čitanje bilansa za vlasnike", th=("Podatak", "Opis"),
        rows=[("Naziv obuke", "Čitanje bilansa za vlasnike"), ("Trajanje", "3 časa"),
              ("Datum završetka", "10.12.2026."), ("Mesto održavanja", "Beograd"),
              ("Predavač", "Veljko Stanojević, ovlašćeni računovođa")],
        topics_intro="Obuka je obuhvatila sledeće teme:",
        topics=["prihod i trošak;", "rezultat godine;", "potraživanja i gotovina."],
        place="U Beogradu,<br>10. decembra 2026. godine",
        note="Potvrda je potpisana kvalifikovanim elektronskim potpisom i kvalifikovanim vremenskim žigom.",
        role="DIREKTOR", signer="Veljko Stanojević",
        foot="Konfirs d.o.o. Beograd · Konfirs Akademija · office@konfirs.com · {no} · Strana 1 od 1",
        micro="KONFIRS AKADEMIJA · POTVRDA",
    ),
    "sr-Cyrl": dict(
        academy="АКАДЕМИЈА", firm="Konfirs d.o.o. Beograd", addr="Тимочка 22, 11118 Београд-Врачар",
        ids="ПИБ: 114457216 · МБ: 22026429", k_no="Број", k_date="Датум", date="10.12.2026.",
        title="ПОТВРДА", sub="О ЗАВРШЕНОЈ ОБУЦИ", name="Вељко Станојевић",
        body="Потврђује се да је <b>{name}</b> успешно завршио обуку „{course}“, коју је организовала Konfirs "
             "Akademija, у трајању од 3 часа. Обука је завршена 10. децембра 2026. године у Београду.",
        course="Читање биланса за власнике", th=("Податак", "Опис"),
        rows=[("Назив обуке", "Читање биланса за власнике"), ("Трајање", "3 часа"),
              ("Датум завршетка", "10.12.2026."), ("Место одржавања", "Београд"),
              ("Предавач", "Вељко Станојевић, овлашћени рачуновођа")],
        topics_intro="Обука је обухватила следеће теме:",
        topics=["приход и трошак;", "резултат године;", "потраживања и готовина."],
        place="У Београду,<br>10. децембра 2026. године",
        note="Потврда је потписана квалификованим електронским потписом и квалификованим временским жигом.",
        role="ДИРЕКТОР", signer="Вељко Станојевић",
        foot="Konfirs d.o.o. Beograd · Konfirs Akademija · office@konfirs.com · {no} · Страна 1 од 1",
        micro="KONFIRS AKADEMIJA · ПОТВРДА",
    ),
    "en": dict(
        academy="ACADEMY", firm="Konfirs d.o.o. Beograd", addr="Timočka 22, 11118 Belgrade, Serbia",
        ids="Tax ID: 114457216 · Registration No.: 22026429", k_no="No.", k_date="Date", date="10 December 2026",
        title="CONFIRMATION", sub="OF COMPLETED TRAINING", name="Veljko Stanojević",
        body="This is to confirm that <b>{name}</b> has successfully completed the training “{course}”, organised "
             "by Konfirs Academy, with a duration of 3 hours. The training was completed on 10 December 2026 in Belgrade.",
        course="Reading Financial Statements for Owners", th=("Item", "Details"),
        rows=[("Training", "Reading Financial Statements for Owners"), ("Duration", "3 hours"),
              ("Completed on", "10 December 2026"), ("Venue", "Belgrade"),
              ("Lecturer", "Veljko Stanojević, certified accountant")],
        topics_intro="The training covered the following topics:",
        topics=["income and expenses;", "result for the year;", "receivables and cash."],
        place="Belgrade,<br>10 December 2026",
        note="This confirmation bears a qualified electronic signature and a qualified electronic time stamp.",
        role="DIRECTOR", signer="Veljko Stanojević",
        foot="Konfirs d.o.o. Beograd · Konfirs Academy · office@konfirs.com · {no} · Page 1 of 1",
        micro="KONFIRS ACADEMY · CONFIRMATION",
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

CONF_BODY = {
    "sr-Latn": (
        "Potvrđuje se da je <b>{{name}}</b> uspešno {verb} obuku „{{course}}“, koju je organizovala "
        "Konfirs Akademija, u trajanju od {hours}. Obuka je završena {date} godine u {place}."
    ),
    "sr-Cyrl": (
        "Потврђује се да је <b>{{name}}</b> успешно {verb} обуку „{{course}}“, коју је организовала "
        "Konfirs Akademija, у трајању од {hours}. Обука је завршена {date} године у {place}."
    ),
    "en": (
        "This is to confirm that <b>{{name}}</b> has successfully completed the training “{{course}}”, "
        "organised by Konfirs Academy, with a duration of {hours}. The training was completed on "
        "{date} in {place}."
    ),
}

CONF_PLACE = {
    "sr-Latn": "U {place},<br>{date} godine",
    "sr-Cyrl": "У {place},<br>{date} године",
    "en": "{place},<br>{date}",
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
    text["issued"] = (
        f"{_lang.place_name(lang, place)}, {_lang.date_issued(lang, data.get('issuedOn', data['completedOn']))}"
    )
    return text


def confirmation_text(lang, data):
    """The confirmation's words for this document."""
    text = dict(CONF[lang])
    place = data.get("place", "Beograd")
    name = _lang.person_name(lang, data["name"], data.get("nameCyrl"))
    course = data.get(f"course_{lang}") or data["course"]
    completed = _lang.date_table(lang, data["completedOn"])

    text["name"] = name
    text["course"] = course
    text["date"] = _lang.date_table(lang, data.get("issuedOn", data["completedOn"]))
    text["body"] = CONF_BODY[lang].format(
        verb=_lang.completed_verb(lang, data.get("gender", "m")),
        hours=_lang.hours(lang, data["hours"]),
        date=_lang.date_sentence(lang, data["completedOn"]),
        place=_lang.place_in(lang, place, data.get("placeLocative")),
    )
    labels = [row[0] for row in CONF[lang]["rows"]]
    lecturer = data.get(f"lecturer_{lang}") or data.get("lecturer") or CONF[lang]["rows"][4][1]
    text["rows"] = [
        (labels[0], course),
        (labels[1], _lang.hours(lang, data["hours"])),
        (labels[2], completed),
        (labels[3], _lang.place_name(lang, place)),
        (labels[4], lecturer),
    ]
    topics = data.get(f"topics_{lang}") or data.get("topics") or []
    if lang == "sr-Cyrl" and not data.get("topics_sr-Cyrl"):
        topics = [_lang.to_cyrillic(topic) for topic in topics]
    text["topics"] = list(topics)
    text["place"] = CONF_PLACE[lang].format(
        place=_lang.place_in(lang, place, data.get("placeLocative"))
        if lang != "en"
        else _lang.place_name("en", place),
        date=_lang.date_sentence(lang, data.get("issuedOn", data["completedOn"])),
    )
    return text
