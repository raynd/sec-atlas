import argparse
import json
from functools import lru_cache
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree as ET


ORIGIN = "https://raynd.github.io"
BASE = "/sec-atlas/"
errors = []
parser = argparse.ArgumentParser()
parser.add_argument("--allow-missing-snapshot", action="store_true")
parser.add_argument("--poc", action="store_true", help="Check the combined static workspace build")
args = parser.parse_args()
ROOT = Path("dist/pages" if args.poc else "dist/client").resolve()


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
        if self.path.name == "404.html" and tag == "link" and dict(attrs).get("rel") in ("canonical", "alternate"):
            return
        for name, value in attrs:
            if name not in ("href", "src", "action") or not value:
                continue
            url = urlsplit(urljoin(self.url, value))
            if url.scheme not in ("http", "https") or url.netloc != "raynd.github.io":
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


class PocChecker(LinkChecker):
    def __init__(self, path):
        super().__init__(path)
        self.lang = None
        self.canonicals = []
        self.alternates = {}
        self.languages = set()
        self.links = set()
        self.refresh = None

    def handle_starttag(self, tag, attrs):
        super().handle_starttag(tag, attrs)
        data = dict(attrs)
        href = data.get("href")
        if tag == "html":
            self.lang = data.get("lang")
        elif tag == "a" and href:
            self.links.add(urljoin(self.url, href))
        elif tag == "meta" and data.get("http-equiv") == "refresh":
            self.refresh = data.get("content")
        elif tag == "link" and data.get("rel") == "canonical":
            self.canonicals.append(href)
        elif tag == "link" and data.get("rel") == "alternate":
            self.alternates[data.get("hreflang")] = href
        elif tag == "option" and data.get("value", "").startswith("/"):
            self.languages.add(data["value"])

        is_asset_link = tag == "link" and data.get("rel") in ("stylesheet", "shortcut icon")
        asset = href if is_asset_link else data.get("src")
        if asset:
            url = urljoin(self.url, asset)
            domain = ORIGIN + BASE + "cybersecurity/"
            if not url.startswith(ORIGIN + BASE) or url.startswith(domain) != self.url.startswith(domain):
                errors.append(f"{self.path}: asset outside application: {asset}")


def sitemap_locations(path):
    return sorted(node.text for node in ET.parse(path).findall("./{*}*/{*}loc"))


def check_poc(pages):
    locales = {"default": "en", "de": "de"}
    domains = {"": [""], "cybersecurity/": ["", "fundamentals/cia-triad/", "fundamentals/backups/"]}
    site = ORIGIN + BASE
    not_found = pages.get(ROOT / "404.html")
    if not not_found or not {site + locale + "/" for locale in locales} <= not_found.links:
        errors.append("Expected project-wide 404.html with links to both portal languages")
    for prefix, slugs in domains.items():
        root = ROOT / prefix
        base = BASE + prefix
        for name in ("client", "server", "api", "sec-atlas"):
            if (root / name).exists():
                errors.append(f"{root}: unexpected output directory: {name}")
        if not any((root / "_astro").glob("*.css")):
            errors.append(f"{root}: missing bundled styles")
        for name in ("pagefind/pagefind.js", "favicon.svg"):
            if not (root / name).is_file():
                errors.append(f"{root}: missing asset: {name}")
        search = json.loads((root / "pagefind/pagefind-entry.json").read_text(encoding="utf-8"))["languages"]
        for lang in locales.values():
            if search.get(lang, {}).get("page_count") != len(slugs):
                errors.append(f"{root}: incorrect {lang} search index")

        entry = pages.get(root / "index.html")
        destination = ORIGIN + base + "default/"
        if (
            not entry or entry.refresh != f"0;url={base}default/"
            or entry.canonicals != [destination] or destination not in entry.links
        ):
            errors.append(f"{root}: expected redirect and fallback link to {base}default/")

        expected = []
        for locale, lang in locales.items():
            home = ORIGIN + base + locale + "/"
            for slug in slugs:
                path = root / locale / slug / "index.html"
                expected.append(home + slug)
                page = pages.get(path)
                if not page:
                    errors.append(f"Missing static route: {path}")
                    continue
                if page.lang != lang or page.canonicals != [home + slug] or page.refresh:
                    errors.append(f"{path}: incorrect language, canonical or unexpected redirect")
                translations = {code: base + key + "/" + slug for key, code in locales.items()}
                if page.languages != set(translations.values()):
                    errors.append(f"{path}: incorrect language selector")
                translations["x-default"] = translations["en"]
                if page.alternates != {key: ORIGIN + url for key, url in translations.items()}:
                    errors.append(f"{path}: incorrect language alternates")
                if not slug:
                    other = "" if prefix else "cybersecurity/"
                    if site + other + locale + "/" not in page.links:
                        errors.append(f"{path}: missing localized cross-app link")
                    for topic in slugs[1:]:
                        if home + topic not in page.links:
                            errors.append(f"{path}: missing link to {topic}")

        if sitemap_locations(root / "sitemap-0.xml") != sorted(expected):
            errors.append(f"{root}: sitemap does not match canonical routes")
        indexes = domains if not prefix else [prefix]
        expected_index = sorted(site + p + "sitemap-0.xml" for p in indexes)
        if sitemap_locations(root / "sitemap-index.xml") != expected_index:
            errors.append(f"{root}: incorrect sitemap index")


pages = {}
for page in ROOT.rglob("*.html"):
    checker = PocChecker(page) if args.poc else LinkChecker(page)
    checker.feed(page.read_text(encoding="utf-8"))
    if args.poc:
        pages[page] = checker

# The removed name is retained only as a regression check, never in published output.
for path in ROOT.rglob("*"):
    if "dentsu" in path.relative_to(ROOT).as_posix().lower():
        errors.append(f"{path}: removed organization in published path")
    if path.is_file() and b"dentsu" in path.read_bytes().lower():
        errors.append(f"{path}: removed organization in published content")

if args.poc:
    check_poc(pages)
    if errors:
        raise SystemExit("\n".join(errors))
    print("Combined Pages routes, links, assets, search, locales, canonicals and sitemaps verified.")
    raise SystemExit(0)

for page in (ROOT / "default/index.html", ROOT / "de/index.html"):
    if "data-snapshot=" not in page.read_text(encoding="utf-8"):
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

if "https://raynd.github.io/sec-atlas/" not in (ROOT / "sitemap-0.xml").read_text(encoding="utf-8"):
    errors.append("Sitemap is missing the Pages canonical URL")
if not (ROOT / "security-alerts.json").is_file() and not args.allow_missing_snapshot:
    errors.append("Missing alert snapshot")

if errors:
    raise SystemExit("\n".join(errors))
print("GitHub Pages links and sitemap verified." + (
    " Alert snapshot present." if (ROOT / "security-alerts.json").is_file()
    else " Alert snapshot unavailable."
))
