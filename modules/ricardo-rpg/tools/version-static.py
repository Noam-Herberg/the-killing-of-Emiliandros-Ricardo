#!/usr/bin/env python3
"""Change the browser cache key only when a script or stylesheet changes."""
from hashlib import sha256
from pathlib import Path
import re
import sys

game = Path(__file__).resolve().parents[1]
index = game / "index.html"
source = index.read_text()


def key(match):
    prefix, path = match.groups()
    digest = sha256((game / path).read_bytes()).hexdigest()[:10]
    return f'{prefix}="{path}?v={digest}"'


output = re.sub(r'(src|href)="((?:\.\./)?[a-zA-Z0-9./-]+\.(?:js|css))(?:\?v=[^"]*)?"', key, source)
if "--check" in sys.argv:
    if output != source:
        raise SystemExit("Local asset stamps changed. Run tools/version-static.py after editing JS or CSS.")
else:
    index.write_text(output)
