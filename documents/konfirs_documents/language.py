"""Serbian and English, as the documents print them.

A certificate is read by a person, so the words have to agree with that
person: the verb with their gender, the noun "čas" with the number of hours,
the month with the case the sentence puts it in. None of that can be done by
interpolating a date into a string, so it is done here, once, and the
templates in texts.py only ask for the pieces.
"""

# Latin to Serbian Cyrillic. The digraphs go first, longest first, because
# "nj" is one letter and "n" + "j" is two.
DIGRAPHS = [("Lj", "Љ"), ("LJ", "Љ"), ("lj", "љ"), ("Nj", "Њ"), ("NJ", "Њ"), ("nj", "њ"),
            ("Dž", "Џ"), ("DŽ", "Џ"), ("dž", "џ"), ("Dj", "Ђ"), ("dj", "ђ")]
LETTERS = {
    "A": "А", "B": "Б", "V": "В", "G": "Г", "D": "Д", "Đ": "Ђ", "E": "Е", "Ž": "Ж", "Z": "З",
    "I": "И", "J": "Ј", "K": "К", "L": "Л", "M": "М", "N": "Н", "O": "О", "P": "П", "R": "Р",
    "S": "С", "T": "Т", "Ć": "Ћ", "U": "У", "F": "Ф", "H": "Х", "C": "Ц", "Č": "Ч", "Š": "Ш",
    "a": "а", "b": "б", "v": "в", "g": "г", "d": "д", "đ": "ђ", "e": "е", "ž": "ж", "z": "з",
    "i": "и", "j": "ј", "k": "к", "l": "л", "m": "м", "n": "н", "o": "о", "p": "п", "r": "р",
    "s": "с", "t": "т", "ć": "ћ", "u": "у", "f": "ф", "h": "х", "c": "ц", "č": "ч", "š": "ш",
}

# Towns a document is likely to name, in the three forms it needs them in.
# Anything not here is transliterated for Cyrillic, left as written for
# English, and given the usual "u <town>u" locative, which the admin can
# override per training.
PLACES = {
    "Beograd": {"sr-Cyrl": "Београд", "en": "Belgrade", "locative": "Beogradu"},
    "Novi Sad": {"sr-Cyrl": "Нови Сад", "en": "Novi Sad", "locative": "Novom Sadu"},
    "Niš": {"sr-Cyrl": "Ниш", "en": "Niš", "locative": "Nišu"},
    "Kragujevac": {"sr-Cyrl": "Крагујевац", "en": "Kragujevac", "locative": "Kragujevcu"},
    "Subotica": {"sr-Cyrl": "Суботица", "en": "Subotica", "locative": "Subotici"},
}


def to_cyrillic(text):
    """Serbian Latin to Serbian Cyrillic."""
    for latin, cyrillic in DIGRAPHS:
        text = text.replace(latin, cyrillic)
    return "".join(LETTERS.get(ch, ch) for ch in text)


def parse_day(value):
    """An ISO day, as (year, month, day). A moment is not accepted: these are
    calendar days, and a timestamp would bring a time zone with it."""
    if isinstance(value, (tuple, list)):
        return tuple(value)
    year, month, day = str(value)[:10].split("-")
    return int(year), int(month), int(day)


def date(lang, value):
    """The one date form: `10.12.2026.`, and `10.12.2026` in English.

    Veljko's decision in round 7b: one shape for every date the site writes,
    on a page, in an e-mail and in a document we draw ourselves. There used
    to be three functions here, one with the month in the genitive, one in
    the nominative and one numeric, and the first two drifted from what the
    pages printed. A document reads `dana 10.12.2026. godine`, which is how
    a Serbian document writes a date anyway.
    """
    y, m, d = parse_day(value)
    if lang == "en":
        return f"{d:02d}.{m:02d}.{y}"
    return f"{d:02d}.{m:02d}.{y}."


# The three names the templates used, kept so a caller does not have to know
# which sentence it is writing. They are the same date now.
date_sentence = date
date_issued = date
date_table = date


def hours(lang, count):
    """`1 čas`, `3 časa`, `8 časova`; the 11 to 14 exception included."""
    if lang == "en":
        return f"{count} hour" if count == 1 else f"{count} hours"
    last_two, last = count % 100, count % 10
    if 11 <= last_two <= 14:
        word = "časova"
    elif last == 1:
        word = "čas"
    elif last in (2, 3, 4):
        word = "časa"
    else:
        word = "časova"
    text = f"{count} {word}"
    return to_cyrillic(text) if lang == "sr-Cyrl" else text


def place_name(lang, place):
    """The town's name in this language."""
    known = PLACES.get(place)
    if lang == "en":
        return known["en"] if known else place
    if lang == "sr-Cyrl":
        return known["sr-Cyrl"] if known else to_cyrillic(place)
    return place


def place_in(lang, place, locative=None):
    """The town after `u`: `u Beogradu`, `in Belgrade`."""
    if lang == "en":
        return place_name("en", place)
    known = PLACES.get(place)
    text = locative or (known["locative"] if known else f"{place}u")
    return to_cyrillic(text) if lang == "sr-Cyrl" else text


def completed_verb(lang, gender):
    """`završila` or `završio`, and nothing to agree with in English."""
    if lang == "en":
        return ""
    text = "završila" if gender == "f" else "završio"
    return to_cyrillic(text) if lang == "sr-Cyrl" else text


def person_name(lang, name, override=None):
    """The holder's name. Cyrillic is transliterated unless a name was given
    by hand, which is how a foreign name keeps its spelling."""
    if lang == "sr-Cyrl":
        return override or to_cyrillic(name)
    return name
