#!/usr/bin/env python3
"""Refresh docs/data/media-manifest.json from the three image folders.

@author dxtr_dev / ebraind — https://freelance.ebraind.com/portfolio/benfettouma-wail-abderrahmane/

Usage (from any directory):
    python scripts/sync-images.py

Scans docs/assets/img/{news,wanted,missing}/ for allow-listed image files and writes
bare file names (never paths) into the manifest. Python standard library only.
"""

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
IMG_ROOT = ROOT / "docs" / "assets" / "img"
MANIFEST = ROOT / "docs" / "data" / "media-manifest.json"
CATEGORIES = ("news", "wanted", "missing", "solidarite")
DATA_DIR = ROOT / "docs" / "data"
DEFAULT_NAME = "default.svg"

# Must stay in sync with MEDIA_FILE in docs/assets/js/app.js.
FILE_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,100}\.(jpe?g|png|webp|svg)$", re.IGNORECASE)


def collect(category):
    folder = IMG_ROOT / category
    if not folder.is_dir():
        sys.exit(f"Missing folder: {folder}")
    names = []
    for entry in folder.iterdir():
        name = entry.name
        if name.startswith(".") or ".." in name or entry.is_symlink() or not entry.is_file():
            continue
        if not FILE_RE.match(name):
            continue
        names.append(name)
    if DEFAULT_NAME not in names:
        sys.exit(f"Missing fallback image: {folder / DEFAULT_NAME}")
    return sorted(names)


def warn_missing_references(manifest):
    """Warn (never fail) when a data entry names an explicit "image" that is not in its folder."""
    sources = (
        ("news.json", lambda item: "news"),
        ("cases.json", lambda item: item.get("kind")),
        ("campaigns.json", lambda item: "solidarite"),
    )
    for file_name, category_of in sources:
        path = DATA_DIR / file_name
        if not path.is_file():
            continue
        for item in json.loads(path.read_text(encoding="utf-8")):
            name = item.get("image")
            category = category_of(item)
            if name is None or category not in manifest:
                continue
            if name not in manifest[category]:
                print(f"Warning: {file_name} id {item.get('id')} references missing image {category}/{name}", file=sys.stderr)


def main():
    manifest = {category: collect(category) for category in CATEGORIES}
    warn_missing_references(manifest)
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    with open(MANIFEST, "w", encoding="utf-8", newline="\n") as handle:
        json.dump(manifest, handle, ensure_ascii=False, indent=2)
        handle.write("\n")
    counts = ", ".join(f"{name}: {len(manifest[name])}" for name in CATEGORIES)
    print(f"Wrote {MANIFEST.relative_to(ROOT).as_posix()} ({counts})")


if __name__ == "__main__":
    main()
