"""Install a new Avoiuli build and re-cut every weight the site serves.

    pnpm font:avoiuli /path/to/Avoiuli.ttf     # or no path to rebuild from the in-repo copy

Copies the .ttf to src/app/fonts/Avoiuli/, then writes Avoiuli.woff2 (the source
subset-fonts.ts reads) with two patches, and runs `pnpm subset-fonts --force`:
  - STAT removed: hb-subset empties it, and browsers then reject the whole font.
  - an n+g -> ŋ ligature (ccmp + liga), so data can spell it "ng". Skipped if the font
    already has a GSUB, on the assumption the ligature is designed in.

Needs fonttools: `python3 -m pip install fonttools brotli`.
"""
import shutil, subprocess, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString

ROOT = Path(__file__).resolve().parent.parent
DIR = ROOT / "src/app/fonts/Avoiuli"

if len(sys.argv) > 1:
    shutil.copyfile(sys.argv[1], DIR / "Avoiuli.ttf")

font = TTFont(DIR / "Avoiuli.ttf")
if "STAT" in font:
    del font["STAT"]
if "GSUB" in font:
    print("[avoiuli] font has its own GSUB; not adding the ng ligature")
else:
    cmap = font.getBestCmap()
    n, g, ng = cmap[ord("n")], cmap[ord("g")], cmap[0x14B]
    addOpenTypeFeaturesFromString(font, f"""
        languagesystem DFLT dflt;
        languagesystem latn dflt;
        lookup NG {{ sub {n} {g} by {ng}; }} NG;
        feature ccmp {{ lookup NG; }} ccmp;
        feature liga {{ lookup NG; }} liga;
    """)
font.flavor = "woff2"
font.save(DIR / "Avoiuli.woff2")

# The whole-font excerpt cuts are only made when missing, so clear them to force a recut.
for f in (DIR / "full").glob("*.woff2"):
    f.unlink()
subprocess.run(["pnpm", "-s", "subset-fonts", "--force"], cwd=ROOT, check=True)
