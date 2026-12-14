"""HTML to a vector PDF, with headless Chrome.

The same pipeline that drew the approved samples: one page at the document's
own size, device scale factor 2 for the PNG, `print_background` on, and the
fonts waited for before anything is printed. Chrome comes from CHROME_PATH
when it is set, and otherwise from Playwright's own install.
"""

import os
import tempfile
from contextlib import contextmanager
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"

LANDSCAPE = {"width": 1123, "height": 794}
PORTRAIT = {"width": 794, "height": 1123}


@contextmanager
def browser():
    """One Chrome for a batch of documents."""
    with sync_playwright() as play:
        instance = play.chromium.launch(
            executable_path=os.environ.get("CHROME_PATH") or None,
            args=[
                "--no-sandbox",
                # Text has to rasterise the same way on every machine. Left to
                # itself Chrome asks fontconfig how to hint and whether to use
                # subpixel antialiasing, and the answer differs between Linux
                # distributions: the same Chrome then draws the same letter
                # with slightly different edges, which is enough to fail a
                # pixel comparison and not enough to see. These four flags
                # take that decision away from the machine. They change the
                # screenshot only; the PDF is vector and carries no hinting.
                "--font-render-hinting=none",
                "--disable-font-subpixel-positioning",
                "--disable-lcd-text",
                "--force-color-profile=srgb",
            ],
        )
        try:
            yield instance
        finally:
            instance.close()


def render(html, portrait=False, png=False, chrome=None):
    """A PDF, and a PNG when one is asked for, from a page of HTML.

    The HTML is written next to this module so that its relative font links
    (`../node_modules/@fontsource/...`) resolve exactly as they did when the
    samples were drawn.
    """
    if chrome is None:
        with browser() as instance:
            return render(html, portrait, png, instance)

    OUT.mkdir(exist_ok=True)
    size = PORTRAIT if portrait else LANDSCAPE
    page = chrome.new_page(viewport=size, device_scale_factor=2)
    handle = tempfile.NamedTemporaryFile(
        "w", suffix=".html", dir=OUT, encoding="utf-8", delete=False
    )
    try:
        handle.write(html)
        handle.close()
        page.goto(Path(handle.name).as_uri())
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(300)
        picture = page.screenshot() if png else None
        document = page.pdf(
            width="210mm" if portrait else "297mm",
            height="297mm" if portrait else "210mm",
            print_background=True,
        )
        return {"pdf": document, "png": picture}
    finally:
        page.close()
        Path(handle.name).unlink(missing_ok=True)
