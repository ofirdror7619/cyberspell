"""Generate the E, e, and Ξ glyphs used by the site's CSS font stack."""

from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen


def bars(width, height, thickness):
    pen = TTGlyphPen(None)
    for bottom in (0, (height - thickness) // 2, height - thickness):
        pen.moveTo((55, bottom))
        pen.lineTo((width - 55, bottom))
        pen.lineTo((width - 55, bottom + thickness))
        pen.lineTo((55, bottom + thickness))
        pen.closePath()
    return pen.glyph()


font = FontBuilder(1000, isTTF=True)
font.setupGlyphOrder([".notdef", "E", "e"])
font.setupCharacterMap({0x45: "E", 0x65: "e", 0x39E: "E"})
font.setupGlyf({
    ".notdef": TTGlyphPen(None).glyph(),
    "E": bars(565, 705, 95),
    "e": bars(480, 510, 72),
})
font.setupHorizontalMetrics({".notdef": (500, 0), "E": (565, 55), "e": (480, 55)})
font.setupHorizontalHeader(ascent=800, descent=-200)
font.setupNameTable({
    "familyName": "Cyberspell Bars",
    "styleName": "Regular",
    "fullName": "Cyberspell Bars Regular",
    "psName": "CyberspellBars-Regular",
})
font.setupOS2(sTypoAscender=800, sTypoDescender=-200, usWinAscent=800, usWinDescent=200)
font.setupPost()
font.save(Path(__file__).resolve().parents[1] / "public" / "cyberspell-bars.ttf")
