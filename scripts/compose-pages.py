"""Stage the two static builds at the paths GitHub Pages serves below /sec-atlas/."""

from pathlib import Path
from shutil import copytree, rmtree
from xml.etree import ElementTree as ET


output = Path("dist/pages")
if output.exists():
    rmtree(output)

copytree("apps/portal/dist", output)
# copytree deliberately fails if the portal already owns the reserved prefix.
copytree("apps/cybersecurity/dist", output / "cybersecurity")

# Sitemap indexes must reference the individual sitemaps, not another index.
ET.register_namespace("", "http://www.sitemaps.org/schemas/sitemap/0.9")
index = ET.parse(output / "sitemap-index.xml")
index.getroot().extend(ET.parse(output / "cybersecurity/sitemap-index.xml").getroot())
index.write(output / "sitemap-index.xml", encoding="utf-8", xml_declaration=True)
