"""The command line the tests and the build use.

  python cli.py goldens            draw every sample into goldens/
  python cli.py check              draw them again and compare, pixel by pixel
  python cli.py vectors            no raster pages, every font embedded
  python cli.py serbian            the Cyrillic pages use the Serbian shapes
  python cli.py render <file.json> one document, from a data file

A golden is a Chrome screenshot at device scale factor 2, taken by the same
code that renders a real document, with the obviously fake signature. The
real signature never goes near this repository, and the server draws no
signature at all.
"""

import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

# The samples carry a drawn signature so that the approved look can be
# compared pixel by pixel. The server draws none at all: what signs a
# document there is the qualified electronic signature, which has no
# picture, and the real tracing of Veljko's hand is never on the server.
os.environ.setdefault("KONFIRS_FAKE_SIGNATURE", "1")

import documents  # noqa: E402
import render as render_module  # noqa: E402
from samples import samples  # noqa: E402

GOLDENS = Path(__file__).resolve().parent.parent / "goldens"

# The share of pixels that may differ before a render counts as changed.
TOLERANCE = 0.005


def draw_all(target):
    target.mkdir(parents=True, exist_ok=True)
    written = []
    with render_module.browser() as chrome:
        for name, kind, lang, data in samples():
            out = documents.build(kind, lang, data, png=True, chrome=chrome)
            (target / f"{name}.pdf").write_bytes(out["pdf"])
            (target / f"{name}.png").write_bytes(out["png"])
            written.append(name)
    return written


def difference(first, second):
    """The share of pixels that differ, 0 to 1."""
    from PIL import Image, ImageChops

    a = Image.open(first).convert("RGB")
    b = Image.open(second).convert("RGB")
    if a.size != b.size:
        return 1.0
    diff = ImageChops.difference(a, b).convert("L")
    changed = sum(count for value, count in enumerate(diff.histogram()) if value > 8)
    return changed / (a.size[0] * a.size[1])


# Where a failed comparison leaves its evidence: the fresh render and a mask
# of the pixels that moved. Without it a build machine can only say a number.
DIFFS = Path(__file__).resolve().parent.parent / "diffs"


def keep_difference(name, golden, fresh):
    """Write the fresh render and a black-on-white mask of what changed."""
    from PIL import Image, ImageChops

    DIFFS.mkdir(parents=True, exist_ok=True)
    first = Image.open(golden).convert("RGB")
    second = Image.open(fresh).convert("RGB")
    second.save(DIFFS / f"{name}-fresh.png")
    if first.size != second.size:
        return
    mask = ImageChops.difference(first, second).convert("L")
    mask.point(lambda value: 0 if value > 8 else 255).save(DIFFS / f"{name}-diff.png")


def check():
    import tempfile

    with tempfile.TemporaryDirectory() as work:
        fresh = Path(work)
        draw_all(fresh)
        bad = []
        for name, *_ in samples():
            golden = GOLDENS / f"{name}.png"
            if not golden.is_file():
                bad.append((name, 1.0, "no golden"))
                continue
            share = difference(golden, fresh / f"{name}.png")
            status = "ok" if share <= TOLERANCE else "CHANGED"
            print(f"  {name:32} {share * 100:6.3f}%  {status}")
            if share > TOLERANCE:
                bad.append((name, share, "differs"))
                keep_difference(name, golden, fresh / f"{name}.png")
    if bad:
        print("\nThese documents no longer look like their goldens:")
        for name, share, why in bad:
            print(f"  {name}: {why} ({share * 100:.3f}%)")
        return 1
    print("\nEvery sample matches its golden.")
    return 0


def main(argv):
    command = argv[0] if argv else "check"
    if command == "goldens":
        for name in draw_all(GOLDENS):
            print(f"  drew {name}")
        return 0
    if command == "check":
        return check()
    if command == "vectors":
        import checks

        return checks.vectors()
    if command == "serbian":
        import checks

        return checks.serbian()
    if command == "render":
        data = json.loads(Path(argv[1]).read_text(encoding="utf-8"))
        out = documents.build(data["kind"], data["lang"], data["data"], png=False)
        Path(argv[2]).write_bytes(out["pdf"])
        return 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
