#!/usr/bin/env python3
"""Export the selected Hilal Icon Composer document to the checked-in packages."""
from __future__ import annotations

import argparse
import base64
import io
import json
from pathlib import Path
import re
import shutil
import struct
import subprocess
import tempfile
from xml.etree import ElementTree

from PIL import Image, ImageChops, ImageCms, ImageDraw, ImageFilter, ImageFont, ImageOps

BRAND_DIR = Path(__file__).resolve().parents[1]
SOURCE = BRAND_DIR / "tools/AppIcon.icon"
ROOT = BRAND_DIR.parents[3]
RES = ROOT / "android/app/src/main/res"
WEB = ROOT / "www/public"
STORE = ROOT / "playstore/graphics/app_icon"
MIDNIGHT = (18, 24, 38, 255)
CYAN = (95, 212, 230, 255)
WHITE = (255, 255, 255, 255)

# Material Design color palettes applied to the Clear Glass AppIcon.icon.
COLOR_VARIANTS = {
    "purple": ("#E1BEE7", "#6A1B9A", "#21005D"),
    "blue": ("#BBDEFB", "#1565C0", "#041E49"),
    "turquoise": ("#B2DFDB", "#00796B", "#00251A"),
    "green": ("#C8E6C9", "#2E7D32", "#0A2E0D"),
    "yellow": ("#FFF9C4", "#F9A825", "#3E2700"),
    "orange": ("#FFE0B2", "#EF6C00", "#3E1500"),
    "red": ("#FFCDD2", "#C62828", "#410E0B"),
    "pink": ("#F8BBD0", "#AD1457", "#3E0421"),
}


def save_doc_ico(path: Path, label: str, sizes: list[int]):
    """A simple document icon: navy page with cyan band + label."""
    imgs = []
    for s in sizes:
        img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        margin = max(1, s // 16)
        # Page
        d.rounded_rectangle(
            [margin, margin, s - margin, s - margin],
            radius=max(2, s // 16), fill=(240, 243, 248, 255),
            outline=MIDNIGHT[:3] + (255,), width=max(1, s // 32))
        # Folded corner
        fc = s // 4
        d.polygon([(s - margin - fc, margin), (s - margin, margin + fc),
                   (s - margin - fc, margin + fc)],
                  fill=(200, 210, 225, 255))
        # Cyan band with label
        band_h = max(4, s // 6)
        band_y = s // 2 - band_h // 2
        d.rounded_rectangle(
            [s // 5, band_y, 4 * s // 5, band_y + band_h],
            radius=max(2, s // 32), fill=CYAN[:3] + (255,))
        # Draw label if size is large enough
        if s >= 32:
            try:
                font = ImageFont.truetype(
                    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
                    max(8, band_h - max(2, s // 20)))
                bbox = d.textbbox((0, 0), label, font=font)
                tw = bbox[2] - bbox[0]
                th = bbox[3] - bbox[1]
                d.text(((s - tw) // 2, band_y + (band_h - th) // 2 - bbox[1]),
                       label, fill=WHITE, font=font)
            except Exception:
                pass
        imgs.append(img)
    # Save largest first; Pillow stores append_images at their own sizes.
    imgs_sorted = sorted(imgs, key=lambda im: -im.size[0])
    imgs_sorted[0].save(path, format="ICO",
                        sizes=[im.size for im in imgs_sorted],
                        append_images=imgs_sorted[1:])


def save_icns_macos(path: Path, source_png_for_size):
    """Use macOS iconutil to assemble an .icns from an iconset directory."""
    with tempfile.TemporaryDirectory() as tmp:
        iconset = Path(tmp) / "Hilal.iconset"
        iconset.mkdir()
        spec = [
            (16, False), (16, True), (32, False), (32, True),
            (128, False), (128, True), (256, False), (256, True),
            (512, False), (512, True),
        ]
        for size, retina in spec:
            actual = size * 2 if retina else size
            name = f"icon_{size}x{size}{'@2x' if retina else ''}.png"
            img = source_png_for_size(actual)
            img.save(iconset / name)
        subprocess.run(["iconutil", "-c", "icns", str(iconset),
                        "-o", str(path)], check=True)


def save_document_icons():
    def doc_icon_for_size(size, label="DOC"):
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        m = max(1, size // 16)
        d.rounded_rectangle([m, m, size - m, size - m],
                            radius=max(2, size // 16),
                            fill=(240, 243, 248, 255),
                            outline=MIDNIGHT[:3] + (255,),
                            width=max(1, size // 32))
        fc = size // 4
        d.polygon([(size - m - fc, m), (size - m, m + fc),
                   (size - m - fc, m + fc)], fill=(200, 210, 225, 255))
        band_h = max(4, size // 6)
        band_y = size // 2 - band_h // 2
        d.rounded_rectangle(
            [size // 5, band_y, 4 * size // 5, band_y + band_h],
            radius=max(2, size // 32), fill=CYAN[:3] + (255,))
        if size >= 32:
            try:
                font = ImageFont.truetype(
                    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
                    max(8, band_h - max(2, size // 20)))
                bbox = d.textbbox((0, 0), label, font=font)
                tw = bbox[2] - bbox[0]
                th = bbox[3] - bbox[1]
                d.text(((size - tw) // 2,
                        band_y + (band_h - th) // 2 - bbox[1]),
                       label, fill=WHITE, font=font)
            except Exception:
                pass
        return img

    save_icns_macos(BRAND_DIR / "document.icns",
                    lambda s: doc_icon_for_size(s, "DOC"))

    save_doc_ico(BRAND_DIR / "document.ico", "DOC", [16, 24, 32, 48, 64])
    save_doc_ico(BRAND_DIR / "document_pdf.ico", "PDF", [16, 24, 32, 48, 64])


def render(document, destination):
    developer = Path(subprocess.check_output(["xcode-select", "-p"], text=True).strip())
    ictool = developer.parent / "Applications/Icon Composer.app/Contents/Executables/ictool"
    subprocess.run([ictool, document, "--export-image", "--platform", "macOS",
                    "--rendition", "Default", "--design-generation", "27",
                    "--width", "1024", "--height", "1024", "--scale", "1",
                    "--output-file", destination], check=True)
    with Image.open(destination) as image:
        profile = ImageCms.ImageCmsProfile(io.BytesIO(image.info["icc_profile"]))
        srgb = ImageCms.profileToProfile(image, profile, ImageCms.createProfile("sRGB"))
        srgb.info.clear()
        return srgb


def scaled(image, size):
    return image.resize((size, size), Image.Resampling.LANCZOS)


def inset(image, side, size):
    result = Image.new("RGBA", (size, size))
    offset = (size - side) // 2
    result.alpha_composite(scaled(image, side), (offset, offset))
    return result


def private(image):
    result = ImageOps.colorize(ImageOps.grayscale(image), "#19122c", "#eadbff").convert("RGBA")
    result.putalpha(image.getchannel("A"))
    return result


def save_ico(path, sizes, image):
    # Shell and NSIS readers use the AND mask in the small DIB frames.
    directory = bytearray(struct.pack("<HHH", 0, 1, len(sizes)))
    frames = bytearray()
    for size in sizes:
        layer = scaled(image, size)
        if size >= 128:
            buffer = io.BytesIO()
            layer.save(buffer, format="PNG")
            frame = buffer.getvalue()
        else:
            bottom_up = layer.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
            pixels = bottom_up.tobytes("raw", "BGRA")
            alpha = bottom_up.getchannel("A").point(lambda a: 255 if a == 0 else 0, "1")
            mask = alpha.tobytes()
            stride = (size + 7) // 8
            padded = ((size + 31) // 32) * 4
            rows = [mask[i:i + stride].ljust(padded, bytes(1)) for i in range(0, len(mask), stride)]
            header = struct.pack("<IiiHHIIiiII", 40, size, size * 2, 1, 32, 0, len(pixels), 0, 0, 0, 0)
            frame = header + pixels + b"".join(rows)
        offset = 6 + 16 * len(sizes) + len(frames)
        directory.extend(struct.pack("<BBBBHHII", size % 256, size % 256, 0, 0, 1, 32, len(frame), offset))
        frames.extend(frame)
    path.write_bytes(directory + frames)


def desktop(master, temp):
    subprocess.run(["xcrun", "actool", "--compile", temp, "--platform", "macosx",
                    "--target-device", "mac", "--minimum-deployment-target", "10.15",
                    "--app-icon", "AppIcon", "--output-partial-info-plist", temp / "info.plist",
                    SOURCE], check=True)
    shutil.copyfile(temp / "Assets.car", BRAND_DIR / "Assets.car")
    save_icns_macos(BRAND_DIR / "firefox.icns", lambda s: inset(master, round(s * 824 / 1024), s))
    shutil.copyfile(BRAND_DIR / "firefox.icns", BRAND_DIR / "disk.icns")

    for size in (16, 22, 24, 32, 48, 64, 128, 256):
        inset(master, round(size * 0.9), size).save(BRAND_DIR / f"default{size}.png")
    sizes = (16, 20, 24, 32, 40, 48, 64, 128, 256)
    purple = private(master)
    for name, frames, image in (("firefox", sizes, master), ("firefox64", sizes[:7], master),
                                ("newtab", sizes[:6], master), ("newwindow", sizes[:6], master),
                                ("pbmode", sizes[:6], purple)):
        save_ico(BRAND_DIR / f"{name}.ico", frames, image)
    for name, image in (("VisualElements", master), ("PrivateBrowsing", purple)):
        for size in (70, 150):
            inset(image, round(size * 0.86), size).save(BRAND_DIR / f"{name}_{size}.png")
    content = BRAND_DIR / "content"
    for size, suffix in ((128, ""), (256, "@2x")):
        scaled(master, size).save(content / f"about-logo{suffix}.png")
        scaled(purple, size).save(content / f"about-logo-private{suffix}.png")
    scaled(master, 512).save(content / "about.png")
    for name, size, xy, side in (("wizHeader.bmp", (150, 57), (8, 4), 49),
                                 ("wizHeaderRTL.bmp", (150, 57), (93, 4), 49),
                                 ("wizWatermark.bmp", (164, 314), (22, 40), 120),
                                 ("stubinstaller/bgstub.jpg", (1344, 822), (64, 560), 180)):
        banner = Image.new("RGBA", size, MIDNIGHT)
        banner.alpha_composite(scaled(master, side), xy)
        banner.convert("RGB").save(BRAND_DIR / name)


def adaptive_layers(master, temp):
    # Render an empty copy to isolate the glass including its shadow and rim light.
    background_doc = temp / "Background.icon"
    background_doc.mkdir()
    document = json.loads((SOURCE / "icon.json").read_text())
    document["groups"] = []
    (background_doc / "icon.json").write_text(json.dumps(document))
    background = render(background_doc, temp / "background.png")
    w, h = master.size
    blurred = [im.convert("RGB").filter(ImageFilter.BoxBlur(1)) for im in (master, background)]
    differences = ImageChops.difference(*blurred).split()
    changed = ImageChops.lighter(ImageChops.lighter(*differences[:2]), differences[2])
    alpha = changed.point(lambda delta: max(0, min(255, (delta - 2) * 36)))
    # Dithering and specular pixels at the system tile edge do not belong to the glyph.
    interior = Image.new("L", master.size)
    pad = w // 20
    ImageDraw.Draw(interior).rounded_rectangle((pad, pad, w - pad, h - pad), radius=w // 4, fill=255)
    foreground = master.copy()
    foreground.putalpha(ImageChops.multiply(alpha, interior))
    # Extend the vertical backdrop beyond the launcher's mask.
    margin = round(h * 0.025)
    stripe = background.crop((w // 2, margin, w // 2 + 1, h - margin))
    full = Image.new("RGBA", master.size, stripe.getpixel((0, 0)))
    full.paste(stripe.resize((w, h - 2 * margin)), (0, margin))
    full.paste(stripe.getpixel((0, stripe.height - 1)), (0, h - margin, w, h))
    return foreground, full


def mobile(master, temp):
    foreground, background = adaptive_layers(master, temp)
    square = Image.alpha_composite(background, foreground)
    nodpi = RES / "drawable-nodpi"
    nodpi.mkdir(exist_ok=True)
    # At rest an adaptive icon exposes the middle 72 dp of its 108 dp canvas.
    inset(foreground, 288, 432).save(nodpi / "ic_launcher_glass.png")
    stripe = background.resize((1, 288), Image.Resampling.LANCZOS)
    backdrop = Image.new("RGBA", (1, 432), stripe.getpixel((0, 0)))
    backdrop.paste(stripe, (0, 72))
    backdrop.paste(stripe.getpixel((0, 287)), (0, 360, 1, 432))
    backdrop.save(nodpi / "ic_launcher_gradient.png")
    layer = ElementTree.parse(SOURCE / "Assets/Crescent.svg").find("{http://www.w3.org/2000/svg}path")
    match = re.fullmatch(r"translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)", layer.attrib["transform"])
    x, y, scale = map(float, match.groups())
    ratio = 72 / master.width
    path = " ".join(layer.attrib["d"].split())
    (RES / "drawable/ic_launcher_monochrome.xml").write_text(f'''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp"
    android:viewportWidth="108" android:viewportHeight="108">
    <group android:translateX="{18 + x * ratio:g}" android:translateY="{18 + y * ratio:g}"
        android:scaleX="{scale * ratio:g}" android:scaleY="{scale * ratio:g}">
        <path android:fillColor="#FFFFFFFF" android:pathData="{path}" />
    </group>
</vector>
''')
    circle = Image.new("L", square.size)
    ImageDraw.Draw(circle).ellipse((0, 0, square.width - 1, square.height - 1), fill=255)
    round_icon = square.copy()
    round_icon.putalpha(circle)
    for density, size in (("mdpi", 48), ("hdpi", 72), ("xhdpi", 96), ("xxhdpi", 144), ("xxxhdpi", 192)):
        folder = RES / f"mipmap-{density}"
        scaled(master, size).save(folder / "ic_launcher.png")
        scaled(round_icon, size).save(folder / "ic_launcher_round.png")
    scaled(master, 256).save(RES / "drawable/ic_hilal_logo.png")
    for name in ("icon_512x512.png", "icon_512x512_playstore.png"):
        scaled(square, 512).save(STORE / name)
    scaled(master, 512).save(STORE / "icon_512x512_squircle_preview.png")
    scaled(square, 180).convert("RGB").save(WEB / "apple-touch-icon.png")


def web(master):
    scaled(master, 128).save(WEB / "default128.png")
    buffer = io.BytesIO()
    scaled(master, 48).save(buffer, format="PNG")
    data = base64.b64encode(buffer.getvalue()).decode("ascii")
    (WEB / "favicon.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 48 48">\n'
        f'  <image width="48" height="48" xlink:href="data:image/png;base64,{data}"/>\n</svg>\n'
    )


def hex_to_srgb_str(hex_color):
    h = hex_color.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))
    return f"srgb:{r:.5f},{g:.5f},{b:.5f},1.00000"


def variants(master, temp):
    logos_dir = BRAND_DIR / "content/logos"
    icons_dir = BRAND_DIR / "icons"
    logos_dir.mkdir(parents=True, exist_ok=True)
    icons_dir.mkdir(parents=True, exist_ok=True)

    shutil.copyfile(BRAND_DIR / "firefox.ico", icons_dir / "default.ico")
    scaled(master, 128).save(logos_dir / "logo-default.png")
    inset(master, round(512 * 824 / 1024), 512).save(logos_dir / "macos-default.png")

    ico_sizes = (16, 20, 24, 32, 40, 48, 64, 128, 256)
    gtk_sizes = (16, 32, 48, 64, 128, 256)

    for vid, (crescent_hex, top_hex, bottom_hex) in COLOR_VARIANTS.items():
        var_doc = temp / f"AppIcon-{vid}.icon"
        shutil.copytree(SOURCE, var_doc)

        crescent_svg = (var_doc / "Assets/Crescent.svg").read_text()
        (var_doc / "Assets/Crescent.svg").write_text(
            crescent_svg.replace("#B1D9F2", crescent_hex)
        )

        icon_json = json.loads((var_doc / "icon.json").read_text())
        icon_json["fill"] = {
            "linear-gradient": [hex_to_srgb_str(top_hex), hex_to_srgb_str(bottom_hex)]
        }
        (var_doc / "icon.json").write_text(json.dumps(icon_json, indent=2) + "\n")

        var_master = render(var_doc, temp / f"icon-{vid}.png")
        scaled(var_master, 128).save(logos_dir / f"logo-{vid}.png")
        inset(var_master, round(512 * 824 / 1024), 512).save(logos_dir / f"macos-{vid}.png")

        for size in gtk_sizes:
            inset(var_master, round(size * 0.9), size).save(icons_dir / f"hilal-{vid}{size}.png")
        save_ico(icons_dir / f"hilal-{vid}.ico", ico_sizes, var_master)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--include-documents", action="store_true", help="also regenerate file-type icons")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as directory:
        temp = Path(directory)
        master = render(SOURCE, temp / "icon.png")
        desktop(master, temp)
        variants(master, temp)
        mobile(master, temp)
        web(master)
    if args.include_documents:
        save_document_icons()


if __name__ == "__main__":
    main()
