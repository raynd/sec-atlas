"""Mount each isolated static build exactly once, after its search index is complete."""

from html import escape
from pathlib import Path
from shutil import copytree, rmtree
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET

from sites import APPS, BASE, NODE, ORIGIN, ROOT, redirects

NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
ET.register_namespace("", NS)


def mount(app, stage, index, seen):
    source = Path("apps", app["id"], "dist")
    if NODE and app["id"] == "portal":
        source /= "client"
    target = stage / app["destination"]
    if target.exists():
        raise SystemExit(f'{app["id"]}: occupied output prefix {target}')
    required = ["favicon.svg", "pagefind/pagefind.js", "pagefind/pagefind-entry.json",
                "bundled-licenses.json", "third-party-notices.txt",
                "ibm-plex-sans-OFL.txt", "fira-code-OFL.txt",
                "sitemap-index.xml", *(f'{locale}/index.html' for locale in app["locales"])]
    # Standalone Astro serves the portal root redirect from its server manifest.
    if not (NODE and app["id"] == "portal"):
        required.append("index.html")
    if app["id"] == "portal":
        required.extend(["404.html", "legacy-redirect.js"])
    for name in required:
        if not (source / name).is_file():
            raise SystemExit(f"Missing build output: {source / name}")
    if not any((source / "_astro").glob("*.css")):
        raise SystemExit(f"Missing styles in {source}")
    for name in ("client", "server", "api", "sec-atlas"):
        if (source / name).exists():
            raise SystemExit(f"Unexpected non-static or wrapped output: {source / name}")
    if source.is_symlink() or any(path.is_symlink() for path in source.rglob("*")):
        raise SystemExit(f"Unexpected symlink in {source}")
    for page in app["pages"]:
        path = source / page["url"].removeprefix(app["base"]) / "index.html"
        if not path.is_file():
            raise SystemExit(f"Missing article: {path}")
    prefix = ORIGIN + app["base"]
    leaves = ET.parse(source / "sitemap-index.xml").findall(f"{{{NS}}}sitemap")
    if not leaves:
        raise SystemExit(f"Empty sitemap index: {source}")
    for entry in leaves:
        url = entry.findtext(f"{{{NS}}}loc", "")
        name = url.removeprefix(prefix)
        if not url.startswith(prefix) or "/" in name or url in seen or not name.endswith(".xml"):
            raise SystemExit(f"Duplicate or invalid sitemap in {source}: {url}")
        if ET.parse(source / name).getroot().tag != f"{{{NS}}}urlset":
            raise SystemExit(f"Nested or invalid sitemap: {url}")
        seen.add(url)
        index.append(entry)
    copytree(source, target)


def compatibility_pages(stage):
    for old, new, locale in redirects():
        target = stage / old / "index.html"
        destination = stage / new.removeprefix(BASE) / "index.html"
        if not target.resolve().is_relative_to(stage.resolve()) or target.exists():
            raise SystemExit(f"Invalid or occupied redirect: {old}")
        if not destination.is_file():
            raise SystemExit(f"Missing redirect destination: {new}")
        lang = APPS["portal"]["locales"][locale]["lang"]
        title = "Seite verschoben" if lang == "de" else "Page moved"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(f"""<!doctype html><html lang="{lang}"><head>
<meta charset="utf-8"><meta name="robots" content="noindex">
<title>{title} | SecAtlas</title><link rel="canonical" href="{ORIGIN}{escape(new)}">
<noscript><meta http-equiv="refresh" content="0;url={escape(new)}"></noscript>
<script defer src="{BASE}legacy-redirect.js"></script></head>
<body><main><a href="{escape(new)}">{title} — SecAtlas</a></main></body></html>
""", encoding="utf-8")


ROOT.parent.mkdir(exist_ok=True)
with TemporaryDirectory(dir=ROOT.parent) as temp:
    stage = Path(temp) / "site"
    index = ET.Element(f"{{{NS}}}sitemapindex")
    seen = set()
    for app in sorted(APPS.values(), key=lambda a: a["destination"]):
        mount(app, stage, index, seen)
    compatibility_pages(stage)
    ET.ElementTree(index).write(stage / "sitemap-index.xml", encoding="utf-8", xml_declaration=True)
    if NODE:
        server = ROOT.parent / "server"
        if not Path("apps/portal/dist/server/bundled-licenses.json").is_file():
            raise SystemExit("Missing standalone server license records")
        copytree("apps/portal/dist/server", Path(temp) / "server")
        if server.exists():
            rmtree(server)
        (Path(temp) / "server").rename(server)
    if ROOT.exists():
        rmtree(ROOT)
    stage.rename(ROOT)
print(f"Composed {len(APPS)} applications in {ROOT}")
