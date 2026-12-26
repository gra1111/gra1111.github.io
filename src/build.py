"""Build index.html (English) and es/index.html (Spanish) from index.src.html.

In the source, [[English||Español]] marks text that changes with the language.
Run:  python src/build.py
"""
import re
from pathlib import Path

SRC = Path(__file__).parent
ROOT = SRC.parent
source = (SRC / "index.src.html").read_text(encoding="utf-8")

for lang, out in ((0, ROOT / "index.html"), (1, ROOT / "es" / "index.html")):
    html = re.sub(r"\[\[(.*?)\|\|(.*?)\]\]", lambda m: m.group(lang + 1), source, flags=re.S)
    out.parent.mkdir(exist_ok=True)
    out.write_text(html, encoding="utf-8", newline="\n")
    print("wrote", out.relative_to(ROOT))
