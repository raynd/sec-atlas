from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
import argparse
from functools import lru_cache


ROOT = Path("dist/client").resolve()
ORIGIN = "https://raynd.github.io"
BASE = "/sec-atlas/"
errors = []
parser = argparse.ArgumentParser()
parser.add_argument("--allow-missing-snapshot", action="store_true")
args = parser.parse_args()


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


for page in ROOT.rglob("*.html"):
    checker = LinkChecker(page)
    checker.feed(page.read_text(encoding="utf-8"))

# The removed name is retained only as a regression check, never in published output.
for path in ROOT.rglob("*"):
    if "dentsu" in path.relative_to(ROOT).as_posix().lower():
        errors.append(f"{path}: removed organization in published path")
    if path.is_file() and b"dentsu" in path.read_bytes().lower():
        errors.append(f"{path}: removed organization in published content")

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
