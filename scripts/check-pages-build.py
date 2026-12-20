import argparse
import json
import re
import subprocess
from collections import Counter
from functools import lru_cache
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree as ET

from sites import APPS, BASE, LEGACY, NODE, ORIGIN, ROOT, manifest, redirects

errors = []
parser = argparse.ArgumentParser()
parser.add_argument("--allow-missing-snapshot", action="store_true")
args = parser.parse_args()
if NODE:
    raise SystemExit("The Pages validator requires static application builds")

site = ORIGIN + BASE
prefixes = sorted((app["base"] for app in APPS.values()), key=len, reverse=True)


def owner(url):
    return next((prefix for prefix in prefixes if url.startswith(ORIGIN + prefix)), None)


class AnchorCollector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.anchors = set()

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if attributes.get("id"):
            self.anchors.add(attributes["id"])
        if tag == "a" and attributes.get("name"):
            self.anchors.add(attributes["name"])


@lru_cache(maxsize=None)
def page_anchors(path):
    parser = AnchorCollector()
    parser.feed(path.read_text(encoding="utf-8"))
    return parser.anchors


class LinkChecker(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        route = path.relative_to(ROOT).as_posix()
        if route.endswith("index.html"):
            route = route[: -len("index.html")]
        self.url = f"{ORIGIN}{BASE}{route}"

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name not in ("href", "src", "action") or not value:
                continue
            url = urlsplit(urljoin(self.url, value))
            if url.hostname in ("localhost", "127.0.0.1"):
                errors.append(f"{self.path}: development URL: {value}")
            if url.scheme not in ("http", "https") or url.netloc != urlsplit(ORIGIN).netloc:
                continue
            if not url.path.startswith(BASE):
                errors.append(f"{self.path}: outside base path: {value}")
                continue
            relative = unquote(url.path[len(BASE):])
            target = (ROOT / relative).resolve()
            if not target.is_relative_to(ROOT):
                errors.append(f"{self.path}: invalid path: {value}")
                continue
            if target.is_dir():
                target = target / "index.html"
            if not target.is_file():
                errors.append(f"{self.path}: missing target: {value}")
            elif url.fragment and target.suffix == ".html":
                fragment = unquote(url.fragment).split(":~:text=", 1)[0]
                if fragment and fragment != "top" and fragment not in page_anchors(target):
                    errors.append(f"{self.path}: missing anchor: {value}")


class Page(LinkChecker):
    def __init__(self, path):
        super().__init__(path)
        self.lang = None
        self.canonicals = []
        self.alternates = {}
        self.languages = set()
        self.links = set()
        self.refresh = None
        self.classes = Counter()
        self.scripts = set()
        self.styles = set()
        self.font_preloads = []
        self.font_urls = set()
        self.in_style = False
        self.images = set()
        self.icon = None
        self.sitemap = None
        self.sidebar = False
        self.viewer = False
        self.tabs = False
        self.brands = []
        self.heroes = []
        self.motifs = []
        self.cards = []
        self.domain_links = []
        self.portal_returns = []
        self.in_header = False
        self.headings = 0

    def handle_data(self, data):
        if self.in_style and "@font-face" in data:
            for face in re.findall(r"@font-face\s*\{([^}]+)\}", data):
                self.font_urls.update(re.findall(r"""url\(\s*['"]?([^'")\s]+)""", face))

    def handle_endtag(self, tag):
        if tag == "header":
            self.in_header = False
        elif tag == "style":
            self.in_style = False

    def handle_starttag(self, tag, attrs):
        super().handle_starttag(tag, attrs)
        data = dict(attrs)
        href = data.get("href")
        self.classes.update(data.get("class", "").split())
        self.sidebar |= "data-sidebar-nav" in data
        self.viewer |= "data-graphic-viewer" in data
        self.tabs |= tag == "starlight-tabs"
        if tag == "header":
            self.in_header = True
        elif tag == "style":
            self.in_style = True
        if self.in_header and "data-application" in data:
            self.brands.append((data["data-application"], data.get("data-brand")))
        if self.in_header and tag == "a" and "data-portal-return" in data:
            self.portal_returns.append(href)
        if "data-hero" in data:
            self.heroes.append(data["data-hero"])
        if tag == "svg" and "data-motif" in data:
            self.motifs.append((data["data-motif"], data.get("aria-hidden")))
        if "data-app-card" in data:
            self.cards.append((data["data-app-card"], data.get("data-palette")))
        if tag == "h1":
            self.headings += 1
        if tag == "html":
            self.lang = data.get("lang")
        elif tag == "a" and href:
            self.links.add(urljoin(self.url, href))
            if "data-palette" in data:
                self.domain_links.append((urljoin(self.url, href), data["data-palette"]))
        elif tag == "meta" and data.get("http-equiv") == "refresh":
            self.refresh = data.get("content")
        elif tag == "link" and data.get("rel") == "canonical":
            self.canonicals.append(href)
        elif tag == "link" and data.get("rel") == "alternate":
            if data.get("hreflang") in self.alternates:
                errors.append(f"{self.path}: duplicate hreflang {data.get('hreflang')}")
            self.alternates[data.get("hreflang")] = href
        elif tag == "link" and data.get("rel") == "sitemap":
            self.sitemap = href
        elif tag == "link" and data.get("rel") == "shortcut icon":
            self.icon = href
        elif tag == "link" and data.get("rel") == "stylesheet":
            self.styles.add(href)
        elif tag == "link" and data.get("rel") == "preload" and data.get("as") == "font":
            self.font_preloads.append(href)
            if "crossorigin" not in data:
                errors.append(f"{self.path}: font preload without crossorigin")
        elif tag == "script" and data.get("src"):
            self.scripts.add(data["src"])
        elif tag == "img":
            self.images.add(data.get("src"))
        elif tag == "option" and data.get("value", "").startswith("/"):
            self.languages.add(data["value"])

        is_asset_link = tag == "link" and data.get("rel") in ("stylesheet", "shortcut icon")
        asset = href if is_asset_link else data.get("src")
        if asset and not asset.startswith("data:"):
            url = urljoin(self.url, asset)
            if owner(url) != owner(self.url) and asset != BASE + "legacy-redirect.js":
                errors.append(f"{self.path}: asset outside application: {asset}")


def sitemap_locations(path, kind):
    tree = ET.parse(path)
    if tree.getroot().tag != "{http://www.sitemaps.org/schemas/sitemap/0.9}" + kind:
        errors.append(f"{path}: expected {kind}")
    return [node.text for node in tree.findall("./{*}*/{*}loc")]


def check_redirect(path, destination, legacy=False):
    page = pages.get(path)
    if (not page or page.refresh != f"0;url={destination}"
            or page.canonicals != [ORIGIN + destination] or ORIGIN + destination not in page.links):
        errors.append(f"{path}: expected direct redirect and fallback link to {destination}")
    if legacy and (not page or BASE + "legacy-redirect.js" not in page.scripts):
        errors.append(f"{path}: missing fragment-preserving script")


def check_search(app, root):
    search = root / "pagefind"
    languages = json.loads((search / "pagefind-entry.json").read_text(encoding="utf-8"))["languages"]
    expected = Counter(app["locales"][p["locale"]]["lang"] for p in app["pages"])
    if {lang: meta["page_count"] for lang, meta in languages.items()} != expected:
        errors.append(f"{root}: Pagefind languages or counts differ from {expected}")
    for meta in languages.values():
        for name in ("pagefind.js", f'pagefind.{meta["hash"]}.pf_meta', f'wasm.{meta["wasm"]}.pagefind'):
            if not (search / name).is_file():
                errors.append(f"{root}: missing Pagefind asset {name}")
    scripts = list((root / "_astro").glob("Search*.js"))
    if not scripts or not all(
        all(re.search(rf'{key}:\s*["`]{re.escape(app["base"])}["`]', s.read_text(encoding="utf-8"))
            for key in ("baseUrl", "bundlePath")) for s in scripts
    ):
        errors.append(f"{root}: missing or misplaced search bootstrap")


def check_article(app, article):
    path = ROOT / article["url"].removeprefix(BASE) / "index.html"
    page = pages.get(path)
    if not page:
        errors.append(f"Missing static route: {path}")
        return
    locale = article["locale"]
    lang = app["locales"][locale]["lang"]
    base = app["base"]
    suffix = article["slug"] + "/" if article["slug"] else ""
    if page.lang != lang or page.canonicals != [ORIGIN + article["url"]] or page.refresh:
        errors.append(f"{path}: incorrect language, canonical or unexpected redirect")
    translations = {item["lang"]: base + key + "/" + suffix for key, item in app["locales"].items()}
    if page.languages != set(translations.values()):
        errors.append(f"{path}: incorrect language selector")
    translations["x-default"] = translations["en"]
    if page.alternates != {key: ORIGIN + url for key, url in translations.items()}:
        errors.append(f"{path}: incorrect hreflang alternates")
    if page.sitemap != base + "sitemap-index.xml" or page.icon != base + "favicon.svg":
        errors.append(f"{path}: incorrect favicon or sitemap link")
    if not page.styles or not page.scripts or not page.images or not page.viewer:
        errors.append(f"{path}: missing styles, scripts, image or graphic viewer")
    if len(page.font_preloads) != 1 or page.font_preloads[0] not in page.font_urls:
        errors.append(f"{path}: expected one preload matching a declared webfont")
    for url in page.font_urls:
        if not url.startswith(base + "_astro/fonts/") or not (ROOT / url.removeprefix(BASE)).is_file():
            errors.append(f"{path}: missing or non-local webfont: {url}")
    if article["metadata"].get("template") != "splash":
        topics = {ORIGIN + p["url"] for p in app["pages"] if p["locale"] == locale and p["slug"]}
        if not page.sidebar or not topics <= page.links:
            errors.append(f"{path}: missing sidebar or topic links: {topics - page.links}")
    if not page.classes["review-status"] or bool(page.classes["review-status__badge--reviewed"]) != (
        "review" in article["metadata"]
    ):
        errors.append(f"{path}: missing or incorrect review status")
    if page.classes["mermaid"] != article["diagrams"]:
        errors.append(f"{path}: incorrect Mermaid diagram count")
    if "tabs" in article["tags"] and not page.tabs:
        errors.append(f"{path}: missing rendered tabs")
    markers = {"related-concepts": "related-concepts", "knowledge-answer": "knowledge-answer",
               "severity": "sev", "cardgrid": "card-grid", "steps": "sl-steps", "aside": "starlight-aside",
               "security-alerts": "security-alerts", "badge": "sl-badge", "linkcard": "sl-link-card",
               "app-card": "app-card", "palette-guide": "swatches"}
    for tag, marker in markers.items():
        if tag in article["tags"] and not page.classes[marker]:
            errors.append(f"{path}: missing rendered {tag}")
    required = {ORIGIN + link for link in article["links"]}
    if page.brands != [(app["id"], app["palette"])] or page.headings != 1:
        errors.append(f"{path}: incorrect header identity or page heading count")
    returns = [] if app["id"] == "portal" else [BASE + locale + "/"]
    if page.portal_returns != returns:
        errors.append(f"{path}: incorrect header return link {page.portal_returns}")
    if suffix:
        if page.heroes or page.motifs or page.classes["sa-landing"]:
            errors.append(f"{path}: landing layout on an article")
    elif (page.heroes != [app["id"]] or page.motifs != [(app["motif"], "true")]
          or page.classes["sa-landing"] != 1 or not page.classes["sa-grid"] or page.sidebar):
        errors.append(f"{path}: missing landing layout or incorrect hero identity")
    if app["id"] != "portal":
        required.add(site + locale + "/")
        if not suffix:
            if not all(page.classes[name] for name in ("topics", "references", "related")):
                errors.append(f"{path}: missing topic, resource or related domain section")
            required.update(page.url + t["paths"][locale] for t in app["topics"])
            required.update(r["href"] for r in app["resources"])
            destinations = [APPS[key] for key in app["related"]]
            expected = [(ORIGIN + dest["base"] + locale + "/", dest["palette"]) for dest in destinations]
            if page.domain_links != expected:
                errors.append(f"{path}: incorrect related domain links or destination palettes")
    elif not suffix:
        domains = [a for a in APPS.values() if a["visible"]]
        if page.cards != [(a["id"], a["palette"]) for a in domains]:
            errors.append(f"{path}: incorrect domain cards or palettes")
        for domain in domains:
            home = ORIGIN + domain["base"] + locale + "/"
            required.add(home)
            required.update(home + t["paths"][locale] for t in domain["topics"])
            required.update(r["href"] for r in domain.get("resources", []))
            if not 2 <= len(domain["topics"]) <= 3:
                errors.append(f"{path}: expected 2–3 topics for {domain['id']}")
    if not required <= page.links:
        errors.append(f"{path}: missing localized links: {required - page.links}")
    for link in page.links:
        prefix = owner(link)
        if prefix and not link.startswith(ORIGIN + prefix + locale + "/"):
            errors.append(f"{path}: unexpected locale or cross-app route: {link}")


def check_notices(root):
    for family in ("ibm-plex-sans", "fira-code"):
        notice = root / f"{family}-OFL.txt"
        original = Path("packages/config/node_modules/@fontsource-variable", family, "LICENSE")
        if not notice.is_file() or notice.read_bytes() != original.read_bytes():
            errors.append(f"{notice}: missing or altered font license")
    notices = root / "third-party-notices.txt"
    text = notices.read_text(encoding="utf-8") if notices.is_file() else ""
    for source in ("LICENSE", "THIRD_PARTY_NOTICES.md"):
        if Path(source).read_text(encoding="utf-8") not in text:
            errors.append(f"{notices}: missing or outdated {source}")
    for name in ("mermaid/THIRD_PARTY_NOTICES", "pagefind/LICENSE/LICENSE", "es-toolkit/NOTICE"):
        if name not in text:
            errors.append(f"{notices}: missing {name}")
    licenses = root / "bundled-licenses.json"
    if not licenses.is_file() or not any(
        entry.get("name") == "@astrojs/starlight" and entry.get("text")
        for entry in json.loads(licenses.read_text(encoding="utf-8"))
    ):
        errors.append(f"{licenses}: missing bundled license texts")


def check_workspace():
    all_maps = []
    expected = {ROOT / "404.html"}
    public = Path("apps/portal/public")
    for static in public.rglob("*.html"):
        expected.add(ROOT / static.relative_to(public))
    for app in APPS.values():
        root = ROOT / app["destination"]
        expected.add(root / "index.html")
        for name in ("client", "server", "api", "sec-atlas"):
            if (root / name).exists():
                errors.append(f"{root}: unexpected output directory: {name}")
        check_redirect(root / "index.html", app["base"] + "default/")
        check_search(app, root)
        check_notices(root)
        if any(p["diagrams"] for p in app["pages"]) and not any(
            re.search(r'securityLevel:\s*["`]strict["`]', script.read_text(encoding="utf-8"))
            for script in (root / "_astro").glob("page.*.js")
        ):
            errors.append(f"{root}: missing strict Mermaid bootstrap")
        for css in (root / "_astro").glob("*.css"):
            url = ORIGIN + app["base"] + "_astro/" + css.name
            for name in re.findall(r"""url\(\s*['"]?([^'")\s]+)""", css.read_text(encoding="utf-8")):
                if name.startswith(("data:", "#")):
                    continue
                asset = urljoin(url, name)
                path = ROOT / unquote(urlsplit(asset).path.removeprefix(BASE))
                if owner(asset) != app["base"] or not path.is_file():
                    errors.append(f"{css}: missing or non-local CSS asset: {name}")
        locations = []
        leaves = sorted(root.glob("sitemap-[0-9]*.xml"))
        for leaf in leaves:
            locations.extend(sitemap_locations(leaf, "urlset"))
        if sorted(locations) != sorted(ORIGIN + article["url"] for article in app["pages"]):
            errors.append(f"{root}: sitemap does not match canonical routes")
        maps = [ORIGIN + app["base"] + leaf.name for leaf in leaves]
        if root != ROOT and sorted(sitemap_locations(root / "sitemap-index.xml", "sitemapindex")) != maps:
            errors.append(f"{root}: incorrect sitemap index")
        all_maps.extend(maps)
        for article in app["pages"]:
            expected.add(ROOT / article["url"].removeprefix(BASE) / "index.html")
            check_article(app, article)
    if sorted(sitemap_locations(ROOT / "sitemap-index.xml", "sitemapindex")) != sorted(all_maps):
        errors.append("The combined index must contain every leaf sitemap exactly once")
    not_found = pages.get(ROOT / "404.html")
    if not not_found or not {site + key + "/" for key in APPS["portal"]["locales"]} <= not_found.links:
        errors.append("Missing project-wide 404 with both portal links")
    for old, new, locale in redirects():
        path = ROOT / old / "index.html"
        expected.add(path)
        check_redirect(path, new, legacy=True)
        if path in pages and pages[path].lang != APPS["portal"]["locales"][locale]["lang"]:
            errors.append(f"{path}: wrong compatibility page language")
    for path in expected.symmetric_difference(pages):
        errors.append(f"{path}: unexpected or missing HTML route")
    for row in LEGACY:
        original = site + row["locale"] + "/" + (row["slug"] + "/" if row["slug"] else "")
        if original != row["url"]:
            errors.append(f"{row['url']}: missing original URL mapping")
        path = ROOT / APPS[row["owner"]]["destination"] / row["locale"] / row["slug"] / "index.html"
        if path.is_file():
            missing = set(row["fragments"]) - page_anchors(path)
            if missing:
                errors.append(f"{path}: lost legacy fragments {missing}")


pages = {}
for page in ROOT.rglob("*.html"):
    checker = Page(page)
    checker.feed(page.read_text(encoding="utf-8"))
    pages[page] = checker

# The removed name is retained only as a regression check, never in published output.
for path in ROOT.rglob("*"):
    if path.is_symlink() or path.suffix == ".mjs":
        errors.append(f"{path}: symlink or server module in Pages artifact")
    if "dentsu" in path.relative_to(ROOT).as_posix().lower():
        errors.append(f"{path}: removed organization in published path")
    if path.is_file() and b"dentsu" in path.read_bytes().lower():
        errors.append(f"{path}: removed organization in published content")

check_workspace()

for locale in APPS["portal"]["locales"]:
    page = ROOT / locale / "index.html"
    html = page.read_text(encoding="utf-8")
    if "data-snapshot=" not in html or "security-alerts.json" not in html:
        errors.append(f"{page}: missing snapshot mode")

# Headings previously published on merged pages must still be valid redirect targets.
legacy_anchors = {
    "default/introduction/overview/index.html": {
        "purpose-and-scope", "safety-and-security", "governance-and-responsibility", "continue-learning",
    },
    "de/introduction/overview/index.html": {
        "zweck-und-umfang", "safety-und-security", "governance-und-verantwortung", "weiterlernen",
    },
    "default/security-subdomains/overview/index.html": {"security-and-its-specialized-areas"},
    "de/security-subdomains/overview/index.html": {"sicherheit-und-spezialisierte-bereiche"},
}
for page, anchors in legacy_anchors.items():
    path = ROOT / page
    missing = anchors - page_anchors(path)
    if missing:
        errors.append(f"{path}: missing legacy redirect anchors: {', '.join(sorted(missing))}")

if (ROOT / "security-alerts.json").is_file():
    subprocess.run(["node", "scripts/generate-alert-snapshot.mjs", "--check"], check=True)
elif not args.allow_missing_snapshot:
    errors.append("Missing alert snapshot")

if errors:
    raise SystemExit("\n".join(errors))
subprocess.run(["node", "scripts/check-runtime.mjs"], input=json.dumps(manifest), text=True, check=True)
print(f"Verified {len(APPS)} apps, {len(pages)} HTML files, links, assets, search and sitemaps." + (
    " Alert snapshot present." if (ROOT / "security-alerts.json").is_file()
    else " Alert snapshot unavailable."
))
