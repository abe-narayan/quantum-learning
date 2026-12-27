"""Builds SQMath.woff2 from STIX Two Math 2.13 b171 (OFL, STIXTwo-OFL.txt).

Source file: fonts/static_otf_woff2/STIXTwoMath-Regular.woff2 at tag v2.13b171
of github.com/stipub/stixfonts. The Google Fonts copy will not do: it drops the
ssty and ss04 features, and primes then float too high.

    python sqmath.py STIXTwoMath-Regular.woff2 SQMath.woff2 [used.txt]

used.txt holds any characters to add to ALWAYS. src/lib/math/__tests__ fails if
a formula on the site uses a character the font lacks. Needs fontTools, brotli.
Then run subsets.py, which cuts SQSymbols.woff2 from the new file.
"""
import sys

from fontTools import subset
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables

# Latin, Greek, the operators and brackets text also uses (app/layout.tsx), and
# the math alphabets the site writes: italic, bold, script, double-struck, sans.
ALWAYS = (
    "U+0020-007E,U+00A0-00FF,U+0142,U+02C6,U+02D9,U+02DC,U+0302,U+0303,U+0338,U+0370-03C9,"
    "U+03D1,U+03D5,U+03F5,U+2013,U+2016,U+2018,U+2019,U+2020,U+2026,U+2032-2034,U+203E,U+2061,U+20D7,"
    "U+2102,U+210B-2113,U+2115,U+2119-211D,U+2124,U+2130-2133,U+2190-2199,U+21A6,U+21D0-21D5,"
    "U+2200-2213,U+2216-22EF,U+2308-230B,U+23DC-23E1,U+25A0,U+2713,U+27C2,U+27E8-27EB,"
    "U+27F5-27FA,U+2A00-2A06,U+1D400-1D467,U+1D49C-1D4CF,U+1D538-1D56B,U+1D5A0-1D5D3,"
    "U+1D6A8-1D7CB,U+1D7CE-1D7FF"
)

RADICAL = "\u221a"


def steepen_radicals(font):
    """Give every size of the radical sign the advance of the smallest.

    Chromium reserves the width of the widest size for every msqrt, which left
    0.42em of blank space after a radical. The larger sizes are sheared towards
    the vertical to fit, as TeX's own large radicals are: two points at the same
    height move together, so stroke widths are kept.
    """
    construction = font["MATH"].table.MathVariants
    base = font.getBestCmap()[ord(RADICAL)]
    entry = construction.VertGlyphConstruction[construction.VertGlyphCoverage.glyphs.index(base)]
    names = [record.VariantGlyph for record in entry.MathGlyphVariantRecord]
    names += [part.glyph for part in entry.GlyphAssembly.PartRecords]
    width = font["hmtx"][base][0]

    glyphs = font.getGlyphSet()
    top = font["CFF "].cff.topDictIndex[0]
    charstrings = top.CharStrings
    for name in dict.fromkeys(names):
        advance, bearing = font["hmtx"][name]
        excess = advance - width
        if excess <= 0:
            continue
        recording = RecordingPen()
        glyphs[name].draw(recording)
        points = [point for _, args in recording.value for point in args]
        low = min(y for _, y in points)
        high = max(y for _, y in points)

        def move(point):
            x, y = point
            # The assembly pieces are a vertical stem, moved whole, and a hook
            # to its left, moved far enough to stay a hook.
            if name.endswith((".x", ".t")):
                return (x - excess, y)
            if name.endswith(".s4"):
                return (x - excess if x >= 800 else x - 80, y)
            # The sized glyphs: the long stroke leans, the left tick stays.
            if x < 500:
                return (x, y)
            return (round(x - excess * min(1, (y - low) / (high - low - 80))), y)

        private = charstrings[name].private
        pen = T2CharStringPen(width - private.nominalWidthX, None)
        for operator, args in recording.value:
            getattr(pen, operator)(*[move(point) for point in args])
        charstrings[name] = pen.getCharString(private, top.GlobalSubrs)
        ink = min(move(point)[0] for point in points)
        font["hmtx"][name] = (width, ink)


def space_vector_arrow(font):
    """Give the combining arrow U+20D7 (what \\vec draws) a width.

    STIX draws it with no advance, to the left of its origin. Chromium and
    Firefox place it by the MATH table, but WebKit centres the advance, which
    left the arrow half a letter to the left.
    """
    base = font.getBestCmap()[0x20D7]
    attach = font["MATH"].table.MathGlyphInfo.MathTopAccentAttachment
    glyphs = font.getGlyphSet()
    top = font["CFF "].cff.topDictIndex[0]
    charstrings = top.CharStrings
    for name in (base, base + ".ssty", base + ".ssty2"):
        recording = RecordingPen()
        glyphs[name].draw(recording)
        xs = [x for _, args in recording.value for x, _ in args]
        low, width = min(xs), max(xs) - min(xs)
        private = charstrings[name].private
        pen = T2CharStringPen(width - private.nominalWidthX, None)
        for operator, args in recording.value:
            getattr(pen, operator)(*[(x - low, y) for x, y in args])
        charstrings[name] = pen.getCharString(private, top.GlobalSubrs)
        font["hmtx"][name] = (width, 0)
        if name in attach.TopAccentCoverage.glyphs:
            record = attach.TopAccentAttachment[attach.TopAccentCoverage.glyphs.index(name)]
            record.Value = width // 2


def join_arrows(font):
    """Let the right arrow's head join its shaft.

    STIX 2.13 gives uni2192.var no connector where it meets the shaft (0, under
    MinConnectorOverlap), so Chromium rejects the whole assembly and \\xrightarrow
    stays one character long. The left arrow's values, mirrored, fix it.
    """
    variants = font["MATH"].table.MathVariants
    for entry in variants.HorizGlyphConstruction:
        for part in entry.GlyphAssembly.PartRecords if entry.GlyphAssembly else []:
            if part.glyph == "uni2192.var":
                part.StartConnectorLength, part.EndConnectorLength = 200, 0


def stretch_accents(font):
    """Give \\widehat and \\widetilde their sizes.

    STIX lists the wide forms under the combining accents U+0302 and U+0303.
    Temml writes U+02C6 and U+02DC (lib/math/renderMath.mjs), which Chromium
    stretches, and U+0303 it does not, so their glyphs need the same list.
    """
    variants = font["MATH"].table.MathVariants
    cmap = font.getBestCmap()
    listed = dict(zip(variants.HorizGlyphCoverage.glyphs, variants.HorizGlyphConstruction))
    for narrow, combining in ((0x02C6, 0x0302), (0x02DC, 0x0303)):
        name = cmap[narrow]
        own = otTables.MathGlyphVariantRecord()
        own.VariantGlyph, own.AdvanceMeasurement = name, font["hmtx"][name][0]
        construction = otTables.MathGlyphConstruction()
        construction.GlyphAssembly = None
        construction.MathGlyphVariantRecord = [own] + listed[cmap[combining]].MathGlyphVariantRecord[1:]
        construction.VariantCount = len(construction.MathGlyphVariantRecord)
        listed[name] = construction
    # A coverage table is read in glyph order.
    names = sorted(listed, key=font.getGlyphID)
    variants.HorizGlyphCoverage.glyphs = names
    variants.HorizGlyphConstruction = [listed[name] for name in names]
    variants.HorizGlyphCount = len(names)


source, target = sys.argv[1:3]
font = TTFont(source)

# Chromium follows the MathML Core script rules literally; with STIX's values a
# subscript under rho or psi drops low and a dagger rides above a hat. These are
# TeX's two values (sigma19 and sigma18).
constants = font["MATH"].table.MathConstants
constants.SubscriptBaselineDropMin.Value = 50  # STIX ships 160
constants.SuperscriptBaselineDropMax.Value = 386  # STIX ships 230

# OFL: a modified font takes a new name.
for record in font["name"].names:
    if record.nameID in (1, 3, 4, 6, 16):
        record.string = record.toUnicode().replace("STIX Two Math", "SQ Math").replace("STIXTwoMath", "SQMath")

options = subset.Options()
options.layout_features = ["ssty", "ss01", "ss04", "dtls", "flac", "ccmp"]
options.flavor = "woff2"
subsetter = subset.Subsetter(options)
extra = ""
if len(sys.argv) > 3:
    with open(sys.argv[3], encoding="utf-8") as handle:
        extra = "," + handle.read().strip()
subsetter.populate(unicodes=subset.parse_unicodes(ALWAYS + extra))
subsetter.subset(font)
steepen_radicals(font)
space_vector_arrow(font)
join_arrows(font)
stretch_accents(font)
subset.save_font(font, target, options)
