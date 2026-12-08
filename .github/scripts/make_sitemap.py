"""Write docs/sitemap.xml: every page of the website and every pack's page, for search engines.

Run from the repository root after adding a pack: python3 .github/scripts/make_sitemap.py
The pack check fails if the sitemap is out of date.
"""
import pathlib, sys
from xml.sax.saxutils import escape

SITE = "https://tonyd365.github.io/World-MTR-Resourcepacks/"
PAGES = ["", "packs.html", "install.html", "faq.html", "contribute.html"]


def sitemap():
    packs = sorted(p.name for p in pathlib.Path("packs").iterdir() if p.is_dir() and (p / "README.md").exists())
    urls = [SITE + page for page in PAGES] + [f"{SITE}pack.html?id={name}" for name in packs]
    lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    lines += [f"  <url><loc>{escape(url)}</loc></url>" for url in urls]
    lines.append("</urlset>")
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    target = pathlib.Path("docs/sitemap.xml")
    if "--check" in sys.argv:
        sys.exit(0 if target.exists() and target.read_text() == sitemap() else 1)
    target.write_text(sitemap())
    print(f"Wrote {target}")
