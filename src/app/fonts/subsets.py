"""Cuts the small faces app/layout.tsx declares beside the full ones.

    python subsets.py          (in this folder; needs fontTools and brotli)

STIXTwoText-Greek*.woff2 and SQSymbols.woff2 hold exactly what their
unicode-range can ever select, so that no page fetches a whole font twice under
two names, or all of the math font for one arrow in a line of text. Run it after
sqmath.py. The ranges are read from layout.tsx.
"""
import re
from pathlib import Path

from fontTools import subset

HERE = Path(__file__).parent

# layout.tsx names each face's file and range together.
FACES = (
    ("STIXTwoText.woff2", "STIXTwoText-Greek.woff2"),
    ("STIXTwoText-Italic.woff2", "STIXTwoText-GreekItalic.woff2"),
    ("SQMath.woff2", "SQSymbols.woff2"),
)


def range_of(name):
    layout = (HERE.parent / "layout.tsx").read_text(encoding="utf8")
    block = layout[layout.index(f"const {name} = localFont("):]
    block = block[: block.index("});")]
    return re.search(r'"(U\+[0-9A-F][0-9A-F, U+\-]*)"', block).group(1).replace(" ", "")


def cut(source, target, unicodes):
    options = subset.Options(flavor="woff2", layout_features="*", name_IDs="*", notdef_outline=True)
    # Text never uses the MATH table, which only a <math> element reads.
    options.drop_tables += ["MATH"]
    font = subset.load_font(str(HERE / source), options)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=subset.parse_unicodes(unicodes))
    subsetter.subset(font)
    subset.save_font(font, str(HERE / target), options)
    print(target, (HERE / target).stat().st_size, "bytes")


for source, target in FACES:
    cut(source, target, range_of("stixSymbols" if source == "SQMath.woff2" else "stixGreek"))
