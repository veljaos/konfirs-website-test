"""Two checks the specification asks for, beyond the pixel comparison.

  vectors    every page is drawn, not photographed, and carries its fonts
  serbian    the Cyrillic documents use the Serbian letter shapes

Both read what was actually produced, not what the code meant to produce.
"""

import io
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import gen  # noqa: E402
import render as render_module  # noqa: E402

GOLDENS = Path(__file__).resolve().parent.parent / "goldens"

# The glyphs whose shape Serbian changes: б г д п т, and their capitals where
# the shape differs at all. A font without `locl`, or a page that forgets to
# say which language it is in, draws the Russian forms instead.
SERBIAN_LETTERS = "бгдпт"


def vector_report(pdf_bytes):
    """What a PDF holds: raster images, and fonts with no file inside them."""
    from pypdf import PdfReader

    reader = PdfReader(io.BytesIO(pdf_bytes))
    images = []
    loose_fonts = []
    for number, page in enumerate(reader.pages, start=1):
        resources = page.get("/Resources")
        if resources is None:
            continue
        resources = resources.get_object()

        xobjects = resources.get("/XObject")
        if xobjects is not None:
            for name, ref in xobjects.get_object().items():
                obj = ref.get_object()
                if obj.get("/Subtype") == "/Image":
                    images.append(f"page {number}: {name}")

        fonts = resources.get("/Font")
        if fonts is not None:
            for name, ref in fonts.get_object().items():
                font = ref.get_object()
                for descendant in font.get("/DescendantFonts", []) or []:
                    font = descendant.get_object()
                descriptor = font.get("/FontDescriptor")
                if descriptor is None:
                    loose_fonts.append(f"page {number}: {name} has no descriptor")
                    continue
                descriptor = descriptor.get_object()
                embedded = any(
                    key in descriptor for key in ("/FontFile", "/FontFile2", "/FontFile3")
                )
                if not embedded:
                    loose_fonts.append(f"page {number}: {name} is not embedded")

    return {"images": images, "looseFonts": loose_fonts, "pages": len(reader.pages)}


def vectors():
    """Every golden PDF: no photograph of a document, and no borrowed font."""
    bad = []
    for pdf in sorted(GOLDENS.glob("*.pdf")):
        report = vector_report(pdf.read_bytes())
        problems = report["images"] + report["looseFonts"]
        state = "ok" if not problems else "BAD"
        print(f"  {pdf.stem:32} {report['pages']} page(s), "
              f"{len(report['images'])} image(s), "
              f"{len(report['looseFonts'])} loose font(s)  {state}")
        bad.extend(f"{pdf.stem}: {problem}" for problem in problems)

    if bad:
        print("\nThese documents are not pure vector with their fonts inside them:")
        for problem in bad:
            print(f"  {problem}")
        return 1
    print("\nEvery document is vector, and every font is embedded.")
    return 0


def _letters_png(lang, chrome):
    body = gen.T(10, 20, SERBIAN_LETTERS, 16, "Noto Sans", "#000")
    html = gen.page_html("letters", body, ["noto-sans/400"], lang=lang)
    return render_module.render(html, png=True, chrome=chrome)["png"]


def serbian():
    """The Serbian shapes are really being chosen, not just asked for.

    The same five letters are drawn twice from the same font file, once as
    Serbian and once as Russian. If `locl` is working the two pictures differ;
    if the font or the page lost the language they are identical, which is the
    failure this catches.
    """
    from PIL import Image, ImageChops

    with render_module.browser() as chrome:
        serbian_png = _letters_png("sr-Cyrl", chrome)
        russian_png = _letters_png("ru", chrome)

    first = Image.open(io.BytesIO(serbian_png)).convert("L")
    second = Image.open(io.BytesIO(russian_png)).convert("L")
    changed = sum(
        count
        for value, count in enumerate(ImageChops.difference(first, second).histogram())
        if value > 8
    )
    print(f"  {SERBIAN_LETTERS} as Serbian and as Russian: {changed} pixels differ")
    if changed == 0:
        print("\nThe Serbian letter shapes are not being used.")
        return 1

    # And the documents themselves say which language they are in.
    import certificate
    import confirmation
    import documents

    for name, kind, data in (
        ("sertifikat", "certificate", certificate.demo_data("sr-Cyrl")),
        ("potvrda", "confirmation", confirmation.demo_data("sr-Cyrl")),
    ):
        html = documents.build_html(kind, "sr-Cyrl", data)
        if 'lang="sr-Cyrl"' not in html:
            print(f"\n{name} does not say it is written in Serbian Cyrillic.")
            return 1
        print(f"  {name:32} says lang=\"sr-Cyrl\"")

    print("\nThe Cyrillic documents use the Serbian letter shapes.")
    return 0
