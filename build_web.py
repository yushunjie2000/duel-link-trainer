"""Assemble the offline training page from the live practice sources."""

from base64 import b64encode
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from PIL import Image, ImageDraw

PROJECT = Path(__file__).resolve().parent
WEB = PROJECT / "web"
SOURCE = PROJECT / "index.template.html"
OUTPUT = PROJECT / "out"
CARD_DIR = PROJECT / "cards"
RUNTIME = PROJECT / "runtime"
OFFLINE = '''if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator &&
    typeof location !== 'undefined' && location.hostname !== 'appassets.androidplatform.net' &&
    (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Offline cache:',error));
}'''


def draw_icon() -> Image.Image:
    """Create an original token emblem using the same palette as the playmat."""
    icon = Image.new("RGB", (512, 512), "#161a26")
    shape = ImageDraw.Draw(icon)
    shape.rounded_rectangle((99, 99, 413, 413), radius=66, fill="#2c2635", outline="#745461", width=8)
    shape.line([(156, 204), (256, 156), (356, 204)], fill="#f1b095", width=14, joint="curve")
    shape.line([(156, 204), (206, 313), (256, 354), (306, 313), (356, 204)], fill="#a6e5d5", width=14, joint="curve")
    shape.line([(256, 156), (256, 354)], fill="#745461", width=10)
    for x, y in [(156, 204), (256, 156), (356, 204), (206, 313), (306, 313), (256, 354)]:
        shape.ellipse((x - 11, y - 11, x + 11, y + 11), fill="#f3eef1")
    return icon


def build_web() -> None:
    html = SOURCE.read_text(encoding="utf-8")
    artwork = {}
    for image in sorted(CARD_DIR.glob("*.jpg")):
        with Image.open(image) as card:
            if card.format != "JPEG" or card.height <= card.width:
                raise ValueError(f"Expected a portrait JPEG: {image}")
            card.verify()
        artwork[int(image.stem)] = "data:image/jpeg;base64," + b64encode(image.read_bytes()).decode("ascii")
    if not artwork:
        raise FileNotFoundError(f"No card images found under {CARD_DIR}")
    card_support = RUNTIME / "recommended"
    additional = json.loads((card_support / "cards.json").read_text(encoding="utf-8"))
    supplemental = {
        "cards": additional,
        "scripts": {f"c{code}.lua": (card_support / f"c{code}.lua").read_text(encoding="utf-8")
                    for code in additional},
    }
    replacements = {
        "@@MOBILE_CSS@@": (PROJECT / "mobile.css").read_text(encoding="utf-8"),
        "@@ENGINE@@": (RUNTIME / "engine.html").read_text(encoding="utf-8"),
        "@@SKILL_IMAGE@@": "data:image/jpeg;base64," + b64encode((RUNTIME / "skill.jpg").read_bytes()).decode("ascii"),
        "@@ART@@": json.dumps(artwork, separators=(",", ":")),
        "@@CARD_SUPPORT@@": json.dumps(supplemental, ensure_ascii=False).replace("</", "<\\/"),
        "@@ROUTES@@": (PROJECT / "duel-routes.js").read_text(encoding="utf-8"),
        "@@UI@@": (PROJECT / "duel-ui.js").read_text(encoding="utf-8"),
        "@@OFFLINE@@": OFFLINE,
    }
    for token, content in replacements.items():
        if html.count(token) != 1:
            raise ValueError(f"Expected one {token} in {SOURCE.name}")
        html = html.replace(token, content)
    (WEB / "index.html").write_text(html, encoding="utf-8", newline="\n")
    icon = draw_icon()
    for size in (192, 512):
        icon.resize((size, size), Image.Resampling.LANCZOS).save(WEB / f"icon-{size}.png", optimize=True)

    OUTPUT.mkdir(exist_ok=True)
    destination = OUTPUT / "机关傀儡训练场-Web.zip"
    with ZipFile(destination, "w", ZIP_DEFLATED) as archive:
        for name in ["index.html", "manifest.webmanifest", "sw.js", "icon-192.png", "icon-512.png"]:
            archive.write(WEB / name, name)
    print(f"Web entry: {WEB / 'index.html'}")
    print(f"Web archive: {destination}")


if __name__ == "__main__":
    build_web()
