"""Build the OFL Cyberspell Display fonts from the pinned Orbitron Medium.

Dependencies: fonttools[woff], skia-pathops. --preview also requires pillow.
"""

from argparse import ArgumentParser
from io import BytesIO
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen

import pathops
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

SOURCE = "https://raw.githubusercontent.com/theleagueof/orbitron/13e6a5222aa6818d81c9acd27edd701a2d744152/"
OUTPUT = Path(__file__).resolve().parents[1] / "public" / "fonts"
FAMILY = "Cyberspell Display"

# Slanted cuts are drawn in the source font's 1000-unit coordinate space.
CUTS = {
    "O": [(507, 585), (554, 585), (632, 744), (585, 744)],
    "R": [(400, 258), (589, 258), (614, 225), (425, 225)],
    "H": [(413, 288), (451, 288), (499, 433), (461, 433)],
    "B": [(653, 493), (759, 533), (759, 569), (653, 529)],
    "D": [(653, 210), (789, 261), (789, 300), (653, 249)],
    "G": [(45, 453), (176, 502), (176, 541), (45, 492)],
    "M": [(48, 152), (176, 200), (176, 237), (48, 189)],
    "N": [(459, 308), (507, 369), (539, 352), (490, 285)],
    "S": [(488, -18), (530, -18), (596, 125), (554, 125)],
}


def download(filename):
    with urlopen(SOURCE + quote(filename), timeout=30) as response:
        return response.read()


def polygon(pen, points):
    pen.moveTo(points[0])
    for point in points[1:]:
        pen.lineTo(point)
    pen.closePath()


def build():
    source = download("Orbitron Medium.ttf")
    license_bytes = download("Open Font License.markdown")
    assert b"SIL Open Font License, Version 1.1" in license_bytes
    font = TTFont(BytesIO(source), recalcTimestamp=False)
    cmap = font.getBestCmap()
    glyphs = font.getGlyphSet()
    outlines = font["glyf"]

    for letter, points in CUTS.items():
        name = cmap[ord(letter)]
        original, cutter = pathops.Path(), pathops.Path()
        glyphs[name].draw(original.getPen())
        polygon(cutter.getPen(), points)
        cut = pathops.op(original, cutter, pathops.PathOp.DIFFERENCE, clockwise=True)
        pen = TTGlyphPen(None)
        cut.draw(pen)
        outlines[name] = pen.glyph()

    pen = TTGlyphPen(None)
    for bottom, right in [(0, 718), (306, 646), (612, 718)]:
        polygon(pen, [(58, bottom), (58, bottom + 108),
                      (right, bottom + 108), (right, bottom)])
    outlines[cmap[ord("E")]] = pen.glyph()

    # Keep the original sidebearings and give A an angular, open silhouette.
    pen = TTGlyphPen(None)
    polygon(pen, [(58, 0), (337, 720), (499, 720), (778, 0),
                  (661, 0), (418, 625), (175, 0)])
    outlines[cmap[ord("A")]] = pen.glyph()

    # Drop cached device metrics for the previous outlines. Keep layout tables,
    # mappings, advance widths, and hinting on the unmodified glyphs.
    for table in ("LTSH", "VDMX", "hdmx", "DSIG"):
        if table in font:
            del font[table]

    names = font["name"]
    replacements = {
        1: FAMILY, 2: "Regular", 3: FAMILY + " Regular 1.000", 4: FAMILY + " Regular",
        5: "Version 1.000", 6: "CyberspellDisplay-Regular",
        10: "Cyberspell Display, a modified version of Orbitron Medium.",
        0: 'Copyright (c) 2009, Matt McInerney <matt@pixelspread.com>, with Reserved Font Name: "Orbitron".',
        13: "Licensed under the SIL Open Font License, Version 1.1.",
        14: "https://openfontlicense.org/",
        16: FAMILY, 17: "Regular", 18: FAMILY + " Regular",
        21: FAMILY, 22: "Regular",
    }
    for record in names.names:
        if record.nameID in replacements:
            record.string = replacements[record.nameID].encode(record.getEncoding())
    for name_id, value in replacements.items():
        names.setName(value, name_id, 3, 1, 0x409)
    font["OS/2"].usWeightClass = 400

    OUTPUT.mkdir(parents=True, exist_ok=True)
    (OUTPUT / "OFL-Orbitron.txt").write_bytes(license_bytes)
    path = OUTPUT / "cyberspell-display.ttf"
    font.save(path)
    font.flavor = "woff2"
    font.save(path.with_suffix(".woff2"))

    with TTFont(BytesIO(source)) as original, TTFont(path) as ttf, TTFont(path.with_suffix(".woff2")) as woff:
        for result in (ttf, woff):
            assert result.getBestCmap() == original.getBestCmap()
            assert result["hmtx"].metrics == original["hmtx"].metrics
            for table in ("kern", "GPOS", "GSUB"):
                assert result.getTableData(table) == original.getTableData(table)
            assert result["glyf"][cmap[ord("E")]].numberOfContours == 3
            for letter in CUTS:
                name = cmap[ord(letter)]
                assert result["glyf"][name].coordinates != original["glyf"][name].coordinates
    return path


def preview(font_path, output):
    from PIL import Image, ImageDraw, ImageFont

    image = Image.new("RGB", (1260, 610), "#080c12")
    draw = ImageDraw.Draw(image)
    samples = [
        "ABCDEFGHIJKLM", "NOPQRSTUVWXYZ", "0123456789  .,:;!? / + & -",
        "CYBERSPELL", "BREAKING THE PATTERN", "THE FALL OF AMON RA",
        "ENTER THE SYSTEM", "BREAK THE CODE",
    ]
    for index, sample in enumerate(samples):
        font = ImageFont.truetype(str(font_path), 54 if index < 2 else 42)
        draw.text((42, 28 + index * 70), sample, font=font, fill="#bdf6ff")
    image.save(output)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--preview", type=Path, help="Optional specimen PNG output")
    args = parser.parse_args()
    font_path = build()
    if args.preview:
        preview(font_path, args.preview)
