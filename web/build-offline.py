import hashlib
import json
from pathlib import Path
import shutil
import sys


WEB = Path(__file__).resolve().parent
INSTALL_FILES = (
    "manifest.webmanifest",
    "offline.css",
    "offline.js",
    "icon-192.png",
    "icon-512.png",
)
HEAD = """<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png" type="image/png">
<link rel="apple-touch-icon" href="icon-192.png">
<link rel="stylesheet" href="offline.css">
<script defer src="offline.js"></script>"""


def add_offline_support(output):
    for name in INSTALL_FILES:
        shutil.copyfile(WEB / name, output / name)

    index = output / "index.html"
    html = index.read_text(encoding="utf-8")
    if "</title>" not in html:
        raise ValueError(f"{index} has no title element")
    index.write_text(html.replace("</title>", f"</title>\n{HEAD}\n", 1), encoding="utf-8")

    template = (WEB / "sw.js").read_text(encoding="utf-8")
    assets = sorted(path for path in output.rglob("*") if path.is_file() and path != output / "sw.js")
    names = [path.relative_to(output).as_posix() for path in assets]
    version = hashlib.sha256(template.encode())
    for name, path in zip(names, assets):
        version.update(name.encode())
        version.update(b"\0")
        version.update(hashlib.sha256(path.read_bytes()).digest())

    worker = template.replace("__OFFLINE_VERSION__", json.dumps(version.hexdigest()[:16]))
    worker = worker.replace("__OFFLINE_ASSETS__", json.dumps(names))
    (output / "sw.js").write_text(worker, encoding="utf-8")


if __name__ == "__main__":
    add_offline_support(Path(sys.argv[1]))
