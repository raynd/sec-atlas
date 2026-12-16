from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit


ROOT = Path("dist/client").resolve()
ORIGIN = "https://raynd.github.io"
BASE = "/sec-atlas/"
errors = []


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


for page in ROOT.rglob("*.html"):
    checker = LinkChecker(page)
    checker.feed(page.read_text(encoding="utf-8"))

for page in (ROOT / "index.html", ROOT / "de/index.html"):
    if "data-snapshot=" not in page.read_text(encoding="utf-8"):
        errors.append(f"{page}: missing snapshot mode")
if "https://raynd.github.io/sec-atlas/" not in (ROOT / "sitemap-0.xml").read_text(encoding="utf-8"):
    errors.append("Sitemap is missing the Pages canonical URL")
if not (ROOT / "security-alerts.json").is_file():
    errors.append("Missing alert snapshot")

if errors:
    raise SystemExit("\n".join(errors))
print("GitHub Pages links, sitemap and snapshot verified.")
