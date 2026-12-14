"""The seven sample documents, and the goldens they are compared with.

Three certificates and four confirmations: each language, plus the
confirmation with ten topics, which is the case where the list goes into two
columns and the footer has the least room.
"""

import certificate
import confirmation

LANGUAGES = ("sr-Latn", "sr-Cyrl", "en")

TEN_TOPICS = {
    "sr-Latn": [
        "prihod i trošak;", "rezultat godine;", "potraživanja i gotovina;",
        "zalihe i njihova vrednost;", "obaveze prema dobavljačima;", "krediti i kamate;",
        "osnovna sredstva;", "amortizacija;", "porez na dobit;", "izveštaj o novčanim tokovima.",
    ],
    "sr-Cyrl": [
        "приход и трошак;", "резултат године;", "потраживања и готовина;",
        "залихе и њихова вредност;", "обавезе према добављачима;", "кредити и камате;",
        "основна средства;", "амортизација;", "порез на добит;", "извештај о новчаним токовима.",
    ],
    "en": [
        "income and expenses;", "result for the year;", "receivables and cash;",
        "inventory and its value;", "trade payables;", "loans and interest;",
        "fixed assets;", "depreciation;", "corporate income tax;", "the cash flow statement.",
    ],
}


def samples():
    """`(name, kind, lang, data)` for every sample, in a fixed order."""
    out = []
    for lang in LANGUAGES:
        out.append((f"sertifikat-{lang}", "certificate", lang, certificate.demo_data(lang)))
    for lang in LANGUAGES:
        out.append((f"potvrda-{lang}", "confirmation", lang, confirmation.demo_data(lang)))
    wide = confirmation.demo_data("sr-Latn", topics=TEN_TOPICS["sr-Latn"])
    wide["topics_sr-Cyrl"] = TEN_TOPICS["sr-Cyrl"]
    wide["topics_en"] = TEN_TOPICS["en"]
    out.append(("potvrda-sr-Latn-10-tema", "confirmation", "sr-Latn", wide))
    return out
