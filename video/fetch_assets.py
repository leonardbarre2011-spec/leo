"""Download CC0 assets from Poly Haven (https://polyhaven.com, CC0) into assets/.

Textures: diffuse + GL normal + ARM (ao/rough/metal). HDRIs: .hdr for lighting & sky.
Usage: python3 fetch_assets.py
"""
import json, os, urllib.request

opener = urllib.request.build_opener()
opener.addheaders = [("User-Agent", "asset-fetcher/1.0")]
urllib.request.install_opener(opener)

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "assets")
TEX = {  # name: resolution
    "cobblestone_floor_08": "2k",
    "grass_ground": "1k",       # unused if missing
    "forest_ground_04": "1k",
    "stony_dirt_path": "1k",
    "white_plaster_rough_02": "1k",
    "clay_roof_tiles_02": "1k",
    "brown_planks_05": "1k",
    "old_stone_wall": "1k",
    "bark_brown_02": "1k",
    "cotton_jersey": "1k",
    "denim_fabric": "1k",
    "knitted_fleece": "1k",
    "brown_leather": "1k",
}
HDRI = {
    "kloofendal_48d_partly_cloudy_puresky": "4k",
    "qwantani_late_afternoon_puresky": "4k",
    "qwantani_dusk_2_puresky": "4k",
}


def get(url, dst):
    if os.path.exists(dst):
        return
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    print("get", url)
    urllib.request.urlretrieve(url, dst)


def files(name):
    with urllib.request.urlopen(f"https://api.polyhaven.com/files/{name}") as r:
        return json.load(r)


for name, res in TEX.items():
    f = files(name)
    for key, short in (("Diffuse", "diff"), ("nor_gl", "nor"), ("arm", "arm")):
        if key not in f:
            continue
        url = f[key][res]["jpg"]["url"]
        get(url, os.path.join(OUT, "tex", name, f"{short}.jpg"))

for name, res in HDRI.items():
    f = files(name)
    get(f["hdri"][res]["hdr"]["url"], os.path.join(OUT, "hdri", f"{name}.hdr"))
print("ok")
