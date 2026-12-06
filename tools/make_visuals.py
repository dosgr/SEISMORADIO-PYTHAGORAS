# SPDX-License-Identifier: AGPL-3.0-only
"""Prepare Earth textures, backdrops, icons and social cards from NASA imagery."""
from argparse import ArgumentParser
from pathlib import Path
from urllib.error import URLError
from urllib.request import urlretrieve

import numpy as np
from PIL import Image, ImageDraw, ImageFont

DAY = "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography-bathymetry/january/world.topo.bathy.200401.3x5400x2700.jpg"
NIGHT = "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/144000/144897/BlackMarble_2016_01deg_gray.jpg"
CLOUDS = "https://eoimages.gsfc.nasa.gov/images/imagerecords/57000/57747/cloud_combined_2048.jpg"
CLOUDS_MIRROR = "https://phys23p.sl.psu.edu/phys_anim/astro/parallax/cloud_combined_2048.jpg"
FONT = Path("/usr/share/fonts/truetype/dejavu")
LANCZOS = Image.Resampling.LANCZOS


def textures(originals, output):
    images = {}
    for name, url in (("day", DAY), ("night", NIGHT), ("clouds", CLOUDS)):
        local = originals / f"{name}.jpg"
        if not local.exists():
            try:
                urlretrieve(url, local)
            except URLError:
                if name != "clouds":
                    raise
                urlretrieve(CLOUDS_MIRROR, local)
        mode = "RGB" if name == "day" else "L"
        with Image.open(local) as source:
            if source.width != 2 * source.height:
                raise ValueError(f"{local} is not a 2:1 raster")
            images[name] = source.convert(mode)
        for size, suffix, quality in ((2048, "", 86), (1024, "-low", 79)):
            images[name].resize((size, size // 2), LANCZOS).save(
                output / f"earth-{name}{suffix}.webp", quality=quality, method=6
            )
    return images


def globe(images, size=640, center=(38, 24), light_side="left"):
    """Orthographic color composite with an atmospheric rim and illuminated cities."""
    width = size
    radius = size * .465
    grid = (np.arange(width) - (width - 1) / 2) / radius
    east, y = np.meshgrid(grid, -grid)
    rho = np.sqrt(east ** 2 + y ** 2)
    facing = np.sqrt(np.maximum(0, 1 - rho ** 2))
    center_lat, center_lon = np.radians(center)
    lat = np.arcsin(np.clip(facing * np.sin(center_lat) + y * np.cos(center_lat), -1, 1))
    lon = center_lon + np.arctan2(east, facing * np.cos(center_lat) - y * np.sin(center_lat))
    u = (lon / (2 * np.pi) + .5) % 1
    v = np.clip(.5 - lat / np.pi, 0, 1)

    def sample(image):
        tex = np.asarray(image).astype(np.float32) / 255
        return tex[np.rint(v * (image.height - 1)).astype(int), np.rint(u * (image.width - 1)).astype(int)]

    direction = -.84 if light_side == "left" else .62
    illumination = direction * east + .44 * y + .33 * facing
    lit = np.clip((illumination + .16) / 1.03, 0, 1)
    day = sample(images["day"])
    night = sample(images["night"])
    clouds = np.clip((sample(images["clouds"]) - .06) / .77, 0, .92) ** 1.28
    day = np.clip(day ** .84 * np.array([.88, 1.07, 1.19]), 0, 1)
    day = day * (1 - .68 * clouds[..., None]) + np.array([.77, .87, .92]) * .68 * clouds[..., None]
    lit_surface = day * (.22 + .83 * lit[..., None] ** .64)
    dark_surface = np.array([.012, .038, .074]) + day * .022
    urban = np.maximum(0, (night - .05) / .95) ** .68 * (1 - np.clip((illumination + .22) / .40, 0, 1))
    dark_surface += urban[..., None] * np.array([.93, .64, .29])
    daylight = np.clip((illumination + .16) / .30, 0, 1)
    surface = dark_surface * (1 - daylight[..., None]) + lit_surface * daylight[..., None]
    air = (1 - facing) ** 6 * (.12 + (lit ** .28) * .56)
    surface += air[..., None] * np.array([.17, .50, .79])
    glow_opacity = np.exp(-np.maximum(rho - .998, 0) * 112) * (.17 + np.clip(illumination, 0, 1) * .51)
    surface = np.where((rho <= 1)[..., None], surface, np.array([.25, .66, 1]))
    opacity = np.where(rho <= 1, 1, glow_opacity)
    pixels = np.dstack((surface, opacity))
    return Image.fromarray(np.uint8(np.clip(pixels, 0, 1) * 255))


def font(name, size):
    return ImageFont.truetype(str(FONT / f"DejaVuSans-{name}.ttf"), size)


def tracked(draw, x, y, text, face, color, spacing):
    for char in text:
        draw.text((x, y), char, font=face, fill=color, anchor="lt")
        x += face.getlength(char) + spacing
    return x


def orbit(draw, center, width, height, rotation, colors):
    theta = np.linspace(0, 2 * np.pi, 1200, endpoint=False)
    xp, yp = np.cos(theta) * width, np.sin(theta) * height
    x = center[0] + np.cos(rotation) * xp - np.sin(rotation) * yp
    y = center[1] + np.sin(rotation) * xp + np.cos(rotation) * yp
    xy = np.stack((x, y), axis=1)
    draw.line([tuple(point) for point in xy[30:610]], fill=colors[0], width=1)
    draw.line([tuple(point) for point in xy[625:1110]], fill=colors[1], width=1)
    return xy


def backdrop(width, height):
    x, y = np.meshgrid(np.linspace(0, 1, width), np.linspace(0, 1, height))
    diffuse = np.exp(-((x - .72) ** 2 / .14 + (y - .42) ** 2 / .21))
    haze = np.exp(-((x - .18) ** 2 / .10 + (y - .8) ** 2 / .12))
    rng = np.random.default_rng(411)
    rgb = np.array([4, 9, 19]) + diffuse[..., None] * [4, 17, 26] + haze[..., None] * [0, 5, 6]
    rgb += rng.normal(0, .46, (height, width, 1))
    return Image.fromarray(np.uint8(np.clip(rgb, 0, 255))).convert("RGBA")


def wave_art(draw, left, right, y, offset, seismic, color):
    x = np.arange(left, right + 1)
    t = (x - left) / (right - left)
    if seismic:
        envelope = .10 + .38 * np.exp(-np.square((t - .43) / .135)) + .66 * np.exp(-np.square((t - .62) / .06))
        signal = envelope * (17 * np.sin(294 * t) + 10 * np.cos(649 * t) + 7 * np.sin(1037 * t))
    else:
        envelope = np.exp(-np.square((t - .54) / .38))
        signal = envelope * (10 * np.sin(62 * t + offset) + 5 * np.sin(119 * t + offset))
    draw.line(list(zip(x, y + signal)), fill=color, width=1)


def social_card(output, planet, language):
    width, height = 1200, 630
    art = backdrop(width, height).convert("RGB")
    draw = ImageDraw.Draw(art, "RGBA")
    rng = np.random.default_rng(2211)
    for x, y, alpha in zip(rng.integers(16, 1184, 230), rng.integers(14, 618, 230), rng.integers(22, 126, 230)):
        draw.point((int(x), int(y)), fill=(185, 218, 253, int(alpha)))
    center = (897, 307)
    orbit(draw, center, 322, 92, -.48, ((64, 203, 202, 105), (84, 138, 187, 75)))
    art.paste(planet, (center[0] - planet.width // 2, center[1] - planet.height // 2), planet)
    draw = ImageDraw.Draw(art, "RGBA")
    orbit(draw, center, 319, 82, .22, ((88, 200, 201, 80), (82, 147, 177, 69)))
    draw.rectangle((30, 26, 1169, 603), outline=(79, 159, 181, 50), width=1)
    draw.line((30, 69, 30, 26, 72, 26), fill=(99, 222, 216, 173), width=2)
    draw.line((1127, 603, 1169, 603, 1169, 561), fill=(99, 222, 216, 173), width=2)

    # Text remains clear against the texture and at reduced share-card sizes.
    tracked(draw, 70, 91, "dOs.Gr", font("Bold", 21), "#93b7c8", 1.8)
    label = "Σεισμοράδιο" if language == "el" else "SEISMORADIO"
    face = font("Bold", 65 if language == "el" else 61)
    title_width = draw.textlength(label, font=face)
    if title_width > 530:
        face = font("Bold", int(face.size * 530 / title_width))
    draw.text((67, 196), label, font=face, fill="#ecfaff", anchor="lt")
    subtitle = "Ο ήχος του πλανήτη μας." if language == "el" else "The Sound of Our Planet."
    draw.text((70, 289), subtitle, font=ImageFont.truetype(str(FONT / "DejaVuSans.ttf"), 32), fill="#cbdee7", anchor="lt")

    # Decorative traces deliberately differ from the live instrument UI.
    draw.line((70, 454, 511, 454), fill=(88, 163, 187, 65), width=1)
    wave_art(draw, 70, 511, 441, 0, True, (122, 224, 225, 175))
    wave_art(draw, 70, 511, 470, .4, False, (135, 174, 245, 180))
    track = "Infinite Music. One Planet."
    draw.text((70, 534), track, font=font("Bold", 17), fill="#9dbccc", anchor="lt")
    art.convert("RGB").save(output / f"og-{language}.png", optimize=True)


def icon(output):
    dimension = 512
    art = Image.new("RGB", (dimension, dimension), "#081522")
    draw = ImageDraw.Draw(art)
    draw.ellipse((64, 64, 448, 448), fill="#0c2537", outline="#75ead8", width=20)
    draw.ellipse((157, 65, 355, 447), outline="#397c99", width=8)
    draw.line((73, 256, 439, 256), fill="#397c99", width=8)
    signal = ((89, 256), (145, 256), (179, 218), (205, 292), (248, 140),
              (286, 351), (323, 221), (350, 256), (423, 256))
    draw.line(signal, fill="#ecffff", width=20, joint="curve")
    for x, y in signal:
        draw.ellipse((x - 9, y - 9, x + 9, y + 9), fill="#ecffff")
    draw.ellipse((357, 91, 405, 139), fill="#75ead8", outline="#081522", width=8)
    art.resize((180, 180), LANCZOS).save(output / "apple-touch-icon.png", optimize=True)
    art.resize((64, 64), LANCZOS).save(output / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
    (output / "favicon.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
        '<rect width="64" height="64" rx="14" fill="#081522"/>'
        '<circle cx="32" cy="32" r="24" fill="#0c2537" stroke="#75ead8" stroke-width="2.5"/>'
        '<ellipse cx="32" cy="32" rx="12.4" ry="24" fill="none" stroke="#397c99"/>'
        '<path d="M9 32h46" stroke="#397c99"/>'
        '<path d="M11 32h7l4.4-4.8 3.2 9.3 5.4-19 4.8 26.4 4.6-16.3 3.4 4.4H53"'
        ' fill="none" stroke="#ecffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'
        '<circle cx="47.6" cy="14.4" r="3" fill="#75ead8" stroke="#081522"/></svg>\n',
        encoding="utf-8",
    )


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--originals", type=Path, required=True)
    parser.add_argument("--out", type=Path, default=Path(__file__).resolve().parents[1] / "assets")
    args = parser.parse_args()
    args.originals.mkdir(parents=True, exist_ok=True)
    args.out.mkdir(parents=True, exist_ok=True)
    images = textures(args.originals, args.out)
    globe(images).save(args.out / "earth-fallback.webp", quality=89, method=6)
    planet = globe(images, 628, light_side="right")
    for lang in ("el", "en"):
        social_card(args.out, planet, lang)
    icon(args.out)


if __name__ == "__main__":
    main()
