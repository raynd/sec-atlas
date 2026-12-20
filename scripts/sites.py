"""Read the validated workspace registry and its localized source manifest."""

import json
import os
import subprocess
from pathlib import Path

manifest = json.loads(subprocess.check_output(["node", "scripts/apps.mjs", "manifest", "all"]))
ORIGIN = manifest["origin"]
BASE = manifest["projectBase"]
APPS = {app["id"]: app for app in manifest["applications"]}
NODE = os.environ.get("SECATLAS_NODE") == "true"
ROOT = Path("dist/client" if NODE else "dist/pages").absolute()
if ROOT.is_symlink() or ROOT.parent.is_symlink():
    raise SystemExit(f"Refusing symlinked output: {ROOT}")
LEGACY = json.loads(Path("docs/migration.json").read_text(encoding="utf-8"))


def redirects():
    for old in LEGACY:
        owner = APPS[old["owner"]]
        if owner["destination"]:
            path = f'{old["locale"]}/{old["slug"]}/'
            yield path, owner["base"] + path, old["locale"]
    for app in APPS.values():
        for source, target in app.get("aliases", {}).items():
            for locale in app["locales"]:
                yield (f'{app["destination"]}{locale}/{source}/',
                       f'{app["base"]}{locale}/{target}/', locale)
