#!/usr/bin/env python3
"""The flags of the App language picker (白い熊 UI settings › App language), as bundled images.

One PNG per listed language's country, drawn from Google's Noto Color Emoji (SIL Open Font
License) — never left to the system's own emoji font, which may lack flags or draw them
differently.

    python3 _scripts/skui-flags.py    # writes src/renderer/skui-flags/sk_flag_<cc>.png

Run it again when a language joins SKUI_LANGUAGES in src/renderer/helpers/skuiLanguage.js: add
its country here. "System default" and a language without a country (Esperanto) show the globe.
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
OUT = os.path.join(os.path.dirname(__file__), "..", "src", "renderer", "skui-flags")
COUNTRIES = ("JP US EG AZ BY BG FR CZ GB DK DE GR ES EE IR FI IL HR HU ID IS IT NO NL PL PT RO RU "
             "SK RS SE IN TR UA PK VN CN TW").split()
SIZE = (136, 128)


def main() -> int:
    font = ImageFont.truetype(FONT, 109)
    os.makedirs(OUT, exist_ok=True)
    for country in COUNTRIES:
        flag = "".join(chr(0x1F1E6 + ord(letter) - ord("A")) for letter in country)
        image = Image.new("RGBA", SIZE, (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        box = draw.textbbox((0, 0), flag, font=font, embedded_color=True)
        x = (SIZE[0] - (box[2] - box[0])) // 2 - box[0]
        y = (SIZE[1] - (box[3] - box[1])) // 2 - box[1]
        draw.text((x, y), flag, font=font, embedded_color=True)
        image.save(os.path.join(OUT, f"sk_flag_{country.lower()}.png"), optimize=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
