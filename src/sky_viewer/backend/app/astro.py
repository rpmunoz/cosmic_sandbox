"""Astronomical WCS projection, educational catalogs, and live SIMBAD/VizieR lookup."""

from __future__ import annotations

import json
import math
import urllib.parse
import urllib.request
from typing import Any

from pydantic import BaseModel, Field


class WcsCalibration(BaseModel):
    """Linearized TAN (gnomonic) World Coordinate System calibration."""

    crpix_x: float
    crpix_y: float
    crval_ra: float
    crval_dec: float
    cd1_1: float
    cd1_2: float
    cd2_1: float
    cd2_2: float
    pixel_scale_arcsec: float


class WavelengthBand(BaseModel):
    color: str
    swatch: str
    wavelength: str
    meaning: str


class MissionInfo(BaseModel):
    telescope: str
    release_id: str
    release_url: str
    object_name: str
    distance_ly: str
    span_ly: str
    summary: str
    credit: str
    wavelength_guide: list[WavelengthBand]


class BrightStar(BaseModel):
    id: str
    name: str
    common_name: str
    ra: float
    dec: float
    x: float
    y: float
    magnitude: float
    spectral_type: str
    color_hex: str
    distance_ly: str
    summary: str
    learn_more: str


class NebulaZone(BaseModel):
    id: str
    title: str
    subtitle: str
    category: str = Field(..., description="gas | dust | stars | cluster")
    ra: float
    dec: float
    x: float
    y: float
    radius_px: float
    zoom_target: float
    what_you_see: str
    why_these_colors: str
    fun_fact: str


class ImageAstroGuide(BaseModel):
    image_id: str
    wcs: WcsCalibration
    mission: MissionInfo
    bright_stars: list[BrightStar]
    nebula_zones: list[NebulaZone]


class AstroLookupMatch(BaseModel):
    source: str
    main_id: str
    object_type_code: str
    object_type_label: str
    object_type_explainer: str
    ra: float
    dec: float
    separation_arcsec: float
    magnitude_v: float | None = None
    spectral_type: str | None = None
    distance_ly: float | None = None
    simbad_url: str | None = None


class AstroLookupResponse(BaseModel):
    ra: float
    dec: float
    ra_hms: str
    dec_dms: str
    radius_arcsec: float
    aladin_url: str
    simbad_region_url: str
    vizier_url: str
    matches: list[AstroLookupMatch]
    note: str | None = None


# Calibrated TAN WCS for NASA Roman Space Telescope Orion Nebula mosaic (roman20261207b)
ORION_WCS = WcsCalibration(
    crpix_x=27660.0,
    crpix_y=28922.0,
    crval_ra=83.853001,
    crval_dec=-5.417629,
    cd1_1=-2.580281340e-05,
    cd1_2=-1.484306412e-05,
    cd2_1=1.481326188e-05,
    cd2_2=-2.671613211e-05,
    pixel_scale_arcsec=0.109,
)


def sky_to_pixel(ra: float, dec: float, wcs: WcsCalibration) -> tuple[float, float]:
    """Convert J2000 (RA, Dec) in degrees to image pixel (x, y) using the calibrated CD matrix."""
    cosd = math.cos(math.radians(wcs.crval_dec))
    xi = (ra - wcs.crval_ra) * cosd
    eta = dec - wcs.crval_dec
    det = wcs.cd1_1 * wcs.cd2_2 - wcs.cd1_2 * wcs.cd2_1
    dx = (wcs.cd2_2 * xi - wcs.cd1_2 * eta) / det
    dy = (-wcs.cd2_1 * xi + wcs.cd1_1 * eta) / det
    return round(wcs.crpix_x + dx, 1), round(wcs.crpix_y + dy, 1)


def format_ra_hms(ra_deg: float) -> str:
    ra_norm = ra_deg % 360.0
    total_sec = ra_norm / 15.0 * 3600.0
    h = int(total_sec // 3600)
    m = int((total_sec % 3600) // 60)
    s = total_sec % 60.0
    return f"{h:02d}h {m:02d}m {s:04.1f}s"


def format_dec_dms(dec_deg: float) -> str:
    sign = "-" if dec_deg < 0 else "+"
    total_sec = abs(dec_deg) * 3600.0
    d = int(total_sec // 3600)
    m = int((total_sec % 3600) // 60)
    s = total_sec % 60.0
    return f"{sign}{d:02d}° {m:02d}' {s:04.1f}\""


def _build_orion_guide(image_id: str) -> ImageAstroGuide:
    raw_stars = [
        (
            "tet01_ori_c",
            "θ¹ Orionis C",
            "Trapezium Core Powerhouse",
            83.81858,
            -5.38967,
            5.13,
            "O6Vp",
            "#93c5fd",
            "~1,344 ly",
            "The brightest and most massive star in the Trapezium Cluster — about 33 times the mass of our Sun and 200,000 times more luminous.",
            "Its fierce ultraviolet radiation carves out the glowing blue cavity of the Orion Nebula and evaporates nearby protoplanetary disks.",
        ),
        (
            "iot_ori",
            "ι Orionis",
            "Hatysa (Tip of Orion's Sword)",
            83.85825,
            -5.90989,
            2.77,
            "O9III",
            "#bae6fd",
            "~1,340 ly",
            "The brightest star in this entire mosaic — a massive, scorching blue giant that is actually a quadruple star system.",
            "Its two main stars orbit each other in a dramatically elongated ellipse every 29 days, pulling tidal waves across each other's surfaces.",
        ),
        (
            "42_ori",
            "42 Orionis (c Ori)",
            "Running Man Illuminator",
            83.84650,
            -4.83836,
            4.59,
            "B1V",
            "#a5b4fc",
            "~900 ly",
            "A hot blue-white B-type star sitting at the heart of the Running Man Nebula (NGC 1977).",
            "Instead of ionizing the surrounding gas, its blue starlight bounces off fine interstellar dust grains — the same Rayleigh-like scattering that makes Earth's daytime sky blue.",
        ),
        (
            "45_ori",
            "45 Orionis",
            "Running Man Companion",
            83.91450,
            -4.85606,
            5.24,
            "F0III",
            "#fef08a",
            "~350 ly",
            "A foreground yellow-white giant star positioned along our line of sight next to the Running Man Nebula.",
            "Even though it looks right next to 42 Orionis in the sky, it is actually much closer to Earth — a classic cosmic perspective effect!",
        ),
        (
            "nu_ori",
            "NU Orionis",
            "De Mairan's Nebula Engine",
            83.88071,
            -5.26739,
            6.83,
            "B0.5V",
            "#93c5fd",
            "~1,350 ly",
            "A young, massive triple-star system illuminating M43 (De Mairan's Nebula), just north of the main Orion core.",
            "Because it is slightly cooler than θ¹ Ori C, it carves a smaller, rounder, calmer bubble of glowing hydrogen gas.",
        ),
        (
            "tet02_ori_a",
            "θ² Orionis A",
            "Orion Bar Neighbor",
            83.84543,
            -5.41606,
            5.02,
            "O9.5V",
            "#bae6fd",
            "~1,344 ly",
            "A brilliant triple star system sitting just southeast of the bright Orion Bar ionization front.",
            "Together with the Trapezium, its radiation sculpts the sharp ridge of dense gas and dust known as the Orion Bar.",
        ),
        (
            "v372_ori",
            "V372 Orionis",
            "Variable Star in the Nebula",
            83.69567,
            -5.57072,
            8.03,
            "B9.5V",
            "#e0f2fe",
            "~1,340 ly",
            "An Orion-type variable star whose brightness flickers irregularly as dusty circumstellar material drifts in front of it.",
            "Surrounded by swirling filaments of glowing gas and dark dust in the southern half of M42.",
        ),
        (
            "lp_ori",
            "LP Orionis",
            "Dust-Embedded Young Star",
            83.79110,
            -5.46506,
            8.46,
            "B1.5V",
            "#bfdbfe",
            "~1,340 ly",
            "A hot young B-type star surrounded by a compact reflection halo inside the Orion Nebula.",
            "Stars like LP Ori help astronomers study how dust grains survive intense radiation inside active star-forming regions.",
        ),
    ]

    bright_stars = []
    for sid, name, common, ra, dec, mag, sp, color, dist, summary, more in raw_stars:
        x, y = sky_to_pixel(ra, dec, ORION_WCS)
        bright_stars.append(
            BrightStar(
                id=sid,
                name=name,
                common_name=common,
                ra=ra,
                dec=dec,
                x=x,
                y=y,
                magnitude=mag,
                spectral_type=sp,
                color_hex=color,
                distance_ly=dist,
                summary=summary,
                learn_more=more,
            )
        )

    raw_zones = [
        (
            "trapezium_core",
            "The Trapezium Cluster",
            "Stellar Nursery Powerhouse",
            "stars",
            83.81858,
            -5.38967,
            2600,
            0.35,
            "Four ultra-bright, newborn massive stars packed into a region only ~1.5 light-years wide at the blinding heart of the Orion Nebula.",
            "The intense blue-white glow comes from blazing-hot O-type stars (up to 39,000 °C) and blindingly bright ionized gas around them.",
            "Zoom all the way in here! Around these stars, space telescopes have spotted 'proplyds' — tiny glowing cocoons of gas and dust forming new solar systems.",
        ),
        (
            "m42_cavity",
            "Orion Nebula Cavity (M42)",
            "Glowing Ionized Hydrogen & Oxygen Gas",
            "gas",
            83.805,
            -5.455,
            8500,
            0.09,
            "A colossal blister of glowing gas hollowed out from the front face of a giant dark molecular cloud, ~24 light-years across.",
            "In Roman's optical + near-infrared composite, blue and cyan tones trace scattered starlight and hot ionized gas heated to ~10,000 °C.",
            "M42 is the closest massive star-forming region to Earth and is even visible to the naked eye as the fuzzy 'middle star' in Orion's Sword.",
        ),
        (
            "dark_bay",
            "The Dark Bay (Fish's Mouth)",
            "Dense Cosmic Dust Curtain",
            "dust",
            83.855,
            -5.345,
            3400,
            0.22,
            "A dramatic dark wedge of cold interstellar dust and molecular gas jutting across the bright heart of the nebula, separating M42 from M43.",
            "In visible light this wedge looks pitch black, but Roman's 2.1 µm infrared vision reveals warm rusty-orange glowing dust and hidden stars behind it.",
            "Cosmic dust is not like household dust — it's made of microscopic grains of carbon, silicates, and ice that eventually clump together to build rocky planets like Earth.",
        ),
        (
            "m43_demairan",
            "De Mairan's Nebula (M43)",
            "Single-Star Ionized Bubble",
            "gas",
            83.88071,
            -5.26739,
            3200,
            0.22,
            "A round, glowing pocket of hydrogen gas physically connected to M42, but separated from our view by a foreground lane of dark dust.",
            "Soft peach, pink, and white hues show warm gas and dust illuminated from within by a single hot young star, NU Orionis.",
            "First sketched in 1731 by French astronomer Jean-Jacques Dortous de Mairan, it's a miniature laboratory for how one star shapes its surrounding cloud.",
        ),
        (
            "running_man",
            "Running Man Nebula (NGC 1977)",
            "Blue Reflection Nebula",
            "dust",
            83.850,
            -4.855,
            6200,
            0.12,
            "A sweeping cloud of interstellar dust illuminated by the trio of bright stars 42 Orionis, 45 Orionis, and HD 37018 at the northern edge of the mosaic.",
            "Its vivid sapphire-blue color comes from fine dust grains scattering short-wavelength starlight — while the warm orange rim shows where dust meets ionized gas.",
            "Look closely at the dark silhouette inside the blue cloud: many observers see the shape of a runner striding across the stars!",
        ),
        (
            "omc2_ridge",
            "OMC-2 Dust & Protostar Ridge",
            "Hidden Baby Stars & Infrared Jets",
            "dust",
            83.865,
            -5.100,
            5200,
            0.16,
            "A turbulent bridge of warm, fibrous molecular clouds linking M43 to the Running Man Nebula, packed with newly forming protostars.",
            "Glowing fiery orange and amber in Roman's near-infrared bands (1.4–2.1 µm), which slice straight through dust that completely blocks optical telescopes.",
            "Many tiny orange knots here are Herbig-Haro objects — supersonic jets of gas blasted out by newborn stars crashing into surrounding clouds.",
        ),
        (
            "ngc1980_hatysa",
            "NGC 1980 & Hatysa (ι Orionis)",
            "Young Open Star Cluster",
            "cluster",
            83.85825,
            -5.90989,
            5000,
            0.16,
            "A sparkling open cluster of young stars (~4–5 million years old) surrounding the dazzling blue giant Hatysa at the southern tip of Orion's Sword.",
            "Clean blue-white pinpoints of starlight stand out against faint wisps of reddish dust left over from an earlier wave of star formation.",
            "These stars are slightly older 'siblings' of the Trapezium stars — showing what the Orion Nebula's core will look like a few million years from now once its gas clears!",
        ),
    ]

    nebula_zones = []
    for zid, title, sub, cat, ra, dec, rad, zoom, what, colors, fact in raw_zones:
        x, y = sky_to_pixel(ra, dec, ORION_WCS)
        nebula_zones.append(
            NebulaZone(
                id=zid,
                title=title,
                subtitle=sub,
                category=cat,
                ra=ra,
                dec=dec,
                x=x,
                y=y,
                radius_px=rad,
                zoom_target=zoom,
                what_you_see=what,
                why_these_colors=colors,
                fun_fact=fact,
            )
        )

    mission = MissionInfo(
        telescope="NASA Nancy Grace Roman Space Telescope (WFI)",
        release_id="roman20261207b",
        release_url="https://roman.ipac.caltech.edu/image/roman20261207b",
        object_name="Orion Nebula (M42) & Molecular Cloud Complex",
        distance_ly="~1,344 – 1,500 light-years",
        span_ly="~42 light-years across",
        summary=(
            "A 3.2-gigapixel mosaic stitched from 8 Wide Field Instrument pointings captured in just "
            "10 hours during Roman's commissioning phase — revealing thousands of newborn stars, "
            "glowing gas cavities, cosmic dust pillars, and protoplanetary disks."
        ),
        credit="NASA, STScI, Caltech/IPAC",
        wavelength_guide=[
            WavelengthBand(
                color="Blue / Cyan",
                swatch="#38bdf8",
                wavelength="0.63 µm (Optical) & 1.1 µm (Near-IR)",
                meaning="Hot ionized gas cavities and starlight scattered by fine dust (like the blue Running Man Nebula).",
            ),
            WavelengthBand(
                color="White / Pale Gold",
                swatch="#f8fafc",
                wavelength="1.1 – 1.4 µm (Near-IR)",
                meaning="Young stars, dense starlight, and bright shock fronts where stellar winds sculpt the cloud.",
            ),
            WavelengthBand(
                color="Orange / Deep Red",
                swatch="#f97316",
                wavelength="2.1 µm (Infrared)",
                meaning="Warm cosmic dust filaments, hidden newborn stars inside dusty cocoons, and supersonic Herbig-Haro jets.",
            ),
        ],
    )

    return ImageAstroGuide(
        image_id=image_id,
        wcs=ORION_WCS,
        mission=mission,
        bright_stars=bright_stars,
        nebula_zones=nebula_zones,
    )


def get_astro_guide(image_id: str) -> ImageAstroGuide | None:
    """Return astronomical WCS calibration and educational guide for supported images."""
    if "orion" in image_id.lower():
        return _build_orion_guide(image_id)
    return None


# Friendly translations of SIMBAD object type codes for non-astronomers
OTYPE_TRANSLATIONS: dict[str, tuple[str, str]] = {
    "*": ("Star", "A luminous ball of hot plasma powered by nuclear fusion, like our Sun."),
    "**": ("Double / Binary Star", "Two stars orbiting a common center of gravity."),
    "SB*": ("Spectroscopic Binary Star", "A tight pair of stars orbiting so closely they can only be separated by their light spectrum."),
    "Or*": ("Orion Variable Star", "A young, unstable star in a nebula whose brightness fluctuates as dust and gas swirl around it."),
    "Y*O": ("Young Stellar Object (Baby Star)", "A star in the earliest stages of birth, still surrounded by its natal cocoon of gas and dust."),
    "Y*?": ("Candidate Baby Star", "An infrared source likely to be a newly forming star hidden inside cosmic dust."),
    "TT*": ("T Tauri Star", "A very young, Sun-like star still contracting under gravity before settling into adulthood."),
    "Em*": ("Emission-Line Star", "A star surrounded by glowing shells or disks of hot hydrogen gas."),
    "V*": ("Variable Star", "A star whose apparent brightness changes over time."),
    "HII": ("Ionized Gas Nebula (H II Region)", "A glowing cloud of hydrogen gas energized by intense ultraviolet light from hot young stars."),
    "RNe": ("Reflection Nebula", "A cloud of interstellar dust shining by reflecting the light of nearby bright stars."),
    "DNe": ("Dark Dust Nebula", "A dense, cold cloud of cosmic dust blocking background starlight."),
    "Cl*": ("Star Cluster", "A group of stars born together from the same giant molecular cloud."),
    "OpC": ("Open Star Cluster", "A loosely bound family of dozens to thousands of young stars."),
    "HH": ("Herbig-Haro Object", "A bright patch of shocked gas created when a supersonic jet from a newborn star slams into nearby clouds."),
    "pr*": ("Pre-Main-Sequence Star", "A young star still gathering mass and contracting before full hydrogen fusion begins."),
    "IR": ("Infrared Source", "An object glowing strongly in infrared light — often a dusty star or warm cloud core."),
    "X": ("X-Ray Source", "A high-energy object emitting X-rays — in Orion, usually magnetically active young stars."),
    "G": ("Background Galaxy", "A distant island of billions of stars shining from far beyond our Milky Way!"),
    "Neb": ("Nebula", "A vast interstellar cloud of gas and cosmic dust."),
    "Gaia": ("Gaia Catalog Star", "A star precisely mapped by the European Space Agency's Gaia space observatory."),
}


def _describe_otype(code: str) -> tuple[str, str]:
    clean = (code or "").strip()
    if clean in OTYPE_TRANSLATIONS:
        return OTYPE_TRANSLATIONS[clean]
    if "*" in clean:
        return ("Star", "A cataloged star recorded in professional astronomical surveys.")
    return (
        clean or "Astronomical Object",
        "A cataloged celestial source recorded in the CDS SIMBAD/VizieR astronomical archives.",
    )


def _angular_sep_arcsec(ra1: float, dec1: float, ra2: float, dec2: float) -> float:
    cosd = math.cos(math.radians((dec1 + dec2) * 0.5))
    return math.hypot((ra1 - ra2) * cosd, dec1 - dec2) * 3600.0


def lookup_sky_objects(ra: float, dec: float, radius_arcsec: float = 25.0) -> AstroLookupResponse:
    """Query local Orion landmarks, CDS SIMBAD TAP, VizieR, and ESA Gaia DR3 around a J2000 coordinate."""
    radius_deg = max(1.0, min(180.0, radius_arcsec)) / 3600.0
    matches: list[AstroLookupMatch] = []
    notes: list[str] = []

    # 0. Instant match against curated Orion landmarks (works even if external archives are in maintenance)
    orion_guide = _build_orion_guide("orion")
    for star in orion_guide.bright_stars:
        sep = _angular_sep_arcsec(ra, dec, star.ra, star.dec)
        if sep <= max(radius_arcsec * 2.0, 45.0):
            matches.append(
                AstroLookupMatch(
                    source="Orion Catalog",
                    main_id=f"{star.name} ({star.common_name})",
                    object_type_code=star.spectral_type,
                    object_type_label=f"Bright Star ({star.spectral_type})",
                    object_type_explainer=f"{star.summary} {star.learn_more}",
                    ra=round(star.ra, 6),
                    dec=round(star.dec, 6),
                    separation_arcsec=round(sep, 2),
                    magnitude_v=star.magnitude,
                    spectral_type=star.spectral_type,
                    simbad_url=(
                        "https://simbad.cds.unistra.fr/simbad/sim-id?Ident="
                        + urllib.parse.quote(star.name.split(" (")[0])
                    ),
                )
            )

    # 1. Query CDS SIMBAD TAP (fast, open, authoritative)
    adql = (
        "SELECT TOP 8 main_id, otype, ra, dec, sp_type, plx_value, "
        f"DISTANCE(POINT('ICRS', ra, dec), POINT('ICRS', {ra:.6f}, {dec:.6f})) AS dist "
        "FROM basic "
        f"WHERE CONTAINS(POINT('ICRS', ra, dec), CIRCLE('ICRS', {ra:.6f}, {dec:.6f}, {radius_deg:.6f})) = 1 "
        "ORDER BY dist ASC"
    )
    simbad_tap = (
        "https://simbad.cds.unistra.fr/simbad/sim-tap/sync?"
        + urllib.parse.urlencode(
            {"request": "doQuery", "lang": "adql", "format": "json", "query": adql}
        )
    )

    try:
        req = urllib.request.Request(
            simbad_tap,
            headers={"User-Agent": "CosmicSandbox-SkyViewer/1.0 (https://orbitacientifica.ai)"},
        )
        with urllib.request.urlopen(req, timeout=5) as resp:
            payload: dict[str, Any] = json.loads(resp.read().decode("utf-8"))
            for row in payload.get("data", []):
                main_id = str(row[0]).strip()
                otype = str(row[1] or "").strip()
                obj_ra = float(row[2])
                obj_dec = float(row[3])
                sp_type = str(row[4]).strip() if row[4] else None
                plx = float(row[5]) if row[5] is not None else None
                dist_arcsec = float(row[6]) * 3600.0 if row[6] is not None else 0.0
                dist_ly = round(3261.56 / plx, 0) if (plx and plx > 0.05) else None
                label, explainer = _describe_otype(otype)
                matches.append(
                    AstroLookupMatch(
                        source="SIMBAD",
                        main_id=main_id,
                        object_type_code=otype or "Obj",
                        object_type_label=label,
                        object_type_explainer=explainer,
                        ra=round(obj_ra, 6),
                        dec=round(obj_dec, 6),
                        separation_arcsec=round(dist_arcsec, 2),
                        spectral_type=sp_type,
                        distance_ly=dist_ly,
                        simbad_url=(
                            "https://simbad.cds.unistra.fr/simbad/sim-id?Ident="
                            + urllib.parse.quote(main_id)
                        ),
                    )
                )
    except Exception:
        notes.append("CDS SIMBAD is temporarily unreachable; using fallback archives.")

    # 2. Query VizieR Gaia DR3 (or ESA Gaia Archive fallback) for faint stars
    if len(matches) < 3:
        viz_adql = (
            'SELECT TOP 5 "I/355/gaiadr3".Source, "I/355/gaiadr3".RA_ICRS, '
            '"I/355/gaiadr3".DE_ICRS, "I/355/gaiadr3".Gmag, "I/355/gaiadr3".Plx, '
            f'DISTANCE(POINT(\'ICRS\', "I/355/gaiadr3".RA_ICRS, "I/355/gaiadr3".DE_ICRS), '
            f"POINT('ICRS', {ra:.6f}, {dec:.6f})) AS dist "
            'FROM "I/355/gaiadr3" '
            f'WHERE 1=CONTAINS(POINT(\'ICRS\', "I/355/gaiadr3".RA_ICRS, "I/355/gaiadr3".DE_ICRS), '
            f"CIRCLE('ICRS', {ra:.6f}, {dec:.6f}, {radius_deg:.6f})) "
            "ORDER BY dist ASC"
        )
        viz_url = (
            "https://tapvizier.cds.unistra.fr/TAPVizieR/tap/sync?"
            + urllib.parse.urlencode(
                {"request": "doQuery", "lang": "adql", "format": "json", "query": viz_adql}
            )
        )
        gaia_found = False
        try:
            req = urllib.request.Request(
                viz_url,
                headers={"User-Agent": "CosmicSandbox-SkyViewer/1.0 (https://orbitacientifica.ai)"},
            )
            with urllib.request.urlopen(req, timeout=5) as resp:
                payload = json.loads(resp.read().decode("utf-8"))
                label, explainer = _describe_otype("Gaia")
                for row in payload.get("data", []):
                    gaia_found = True
                    src_id = f"Gaia DR3 {row[0]}"
                    obj_ra = float(row[1])
                    obj_dec = float(row[2])
                    gmag = round(float(row[3]), 2) if row[3] is not None else None
                    plx = float(row[4]) if row[4] is not None else None
                    dist_arcsec = float(row[5]) * 3600.0 if row[5] is not None else 0.0
                    dist_ly = round(3261.56 / plx, 0) if (plx and plx > 0.05) else None
                    matches.append(
                        AstroLookupMatch(
                            source="VizieR (Gaia DR3)",
                            main_id=src_id,
                            object_type_code="Gaia",
                            object_type_label=label,
                            object_type_explainer=explainer,
                            ra=round(obj_ra, 6),
                            dec=round(obj_dec, 6),
                            separation_arcsec=round(dist_arcsec, 2),
                            magnitude_v=gmag,
                            distance_ly=dist_ly,
                            simbad_url=(
                                "https://vizier.cds.unistra.fr/viz-bin/VizieR-S?"
                                + urllib.parse.quote(src_id)
                            ),
                        )
                    )
        except Exception:
            pass

        if not gaia_found:
            esa_adql = (
                "SELECT TOP 5 source_id, ra, dec, phot_g_mean_mag, parallax, "
                f"DISTANCE(POINT(ra, dec), POINT({ra:.6f}, {dec:.6f}))*3600 AS sep "
                "FROM gaiadr3.gaia_source "
                f"WHERE 1=CONTAINS(POINT(ra, dec), CIRCLE({ra:.6f}, {dec:.6f}, {radius_deg:.6f})) "
                "ORDER BY sep ASC"
            )
            esa_url = (
                "https://gea.esac.esa.int/tap-server/tap/sync?"
                + urllib.parse.urlencode(
                    {"REQUEST": "doQuery", "LANG": "ADQL", "FORMAT": "json", "QUERY": esa_adql}
                )
            )
            try:
                req = urllib.request.Request(
                    esa_url,
                    headers={"User-Agent": "CosmicSandbox-SkyViewer/1.0 (https://orbitacientifica.ai)"},
                )
                with urllib.request.urlopen(req, timeout=6) as resp:
                    payload = json.loads(resp.read().decode("utf-8"))
                    label, explainer = _describe_otype("Gaia")
                    for row in payload.get("data", []):
                        src_id = f"Gaia DR3 {row[0]}"
                        obj_ra = float(row[1])
                        obj_dec = float(row[2])
                        gmag = round(float(row[3]), 2) if row[3] is not None else None
                        plx = float(row[4]) if row[4] is not None else None
                        dist_arcsec = float(row[5]) if row[5] is not None else 0.0
                        dist_ly = round(3261.56 / plx, 0) if (plx and plx > 0.05) else None
                        matches.append(
                            AstroLookupMatch(
                                source="ESA Gaia DR3",
                                main_id=src_id,
                                object_type_code="Gaia",
                                object_type_label=label,
                                object_type_explainer=explainer,
                                ra=round(obj_ra, 6),
                                dec=round(obj_dec, 6),
                                separation_arcsec=round(dist_arcsec, 2),
                                magnitude_v=gmag,
                                distance_ly=dist_ly,
                                simbad_url=(
                                    "https://vizier.cds.unistra.fr/viz-bin/VizieR-S?"
                                    + urllib.parse.quote(src_id)
                                ),
                            )
                        )
            except Exception:
                pass

    matches.sort(key=lambda m: m.separation_arcsec)

    target_str = f"{ra:.6f} {dec:+.6f}"
    aladin_url = (
        "https://aladin.cds.unistra.fr/AladinLite/?"
        + urllib.parse.urlencode({"target": target_str, "fov": "0.12", "survey": "P/DSS2/color"})
    )
    simbad_region_url = (
        "https://simbad.cds.unistra.fr/simbad/sim-coo?"
        + urllib.parse.urlencode(
            {"Coord": target_str, "Radius": str(int(radius_arcsec)), "Radius.unit": "arcsec"}
        )
    )
    vizier_url = (
        "https://vizier.cds.unistra.fr/viz-bin/VizieR-4?"
        + urllib.parse.urlencode({"-c": target_str, "-c.rs": str(int(radius_arcsec))})
    )

    return AstroLookupResponse(
        ra=round(ra, 6),
        dec=round(dec, 6),
        ra_hms=format_ra_hms(ra),
        dec_dms=format_dec_dms(dec),
        radius_arcsec=radius_arcsec,
        aladin_url=aladin_url,
        simbad_region_url=simbad_region_url,
        vizier_url=vizier_url,
        matches=matches,
        note="; ".join(notes) if notes and not matches else None,
    )
