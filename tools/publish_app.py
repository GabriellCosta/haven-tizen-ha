#!/usr/bin/env python3
"""Copy Haven to Home Assistant, so the fridge's browser can open it.

    python3 tools/publish_app.py TARGET

TARGET is the haven folder on Home Assistant, for example the Samba share:
    macOS:    python3 tools/publish_app.py /Volumes/config/www/haven
    Windows:  python tools\\publish_app.py \\\\homeassistant\\config\\www\\haven
Copies the page (app/index.html, shell/, design/, img/, icon.png) into TARGET/app/ and the
design into TARGET/design/. The fridge then opens http://<HA-IP>:8123/local/haven/app/

Never copies app/shell-config.js: everything under /config/www can be read by anyone on your
network, so a token must never be there.
"""
import os
import shutil
import subprocess
import sys

if len(sys.argv) != 2:
    sys.exit(__doc__)

app = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "app")
target = sys.argv[1]
dst = os.path.join(target, "app")
os.makedirs(dst, exist_ok=True)

for name in ("index.html", "icon.png"):
    shutil.copyfile(os.path.join(app, name), os.path.join(dst, name))
for folder in ("shell", "design", "img"):
    if os.path.isdir(os.path.join(dst, folder)):
        shutil.rmtree(os.path.join(dst, folder))
    shutil.copytree(os.path.join(app, folder), os.path.join(dst, folder))
stale = os.path.join(dst, "shell-config.js")
if os.path.exists(stale):
    os.remove(stale)
    print("removed", stale, "(it may hold a token)")
print("copied the page to", dst, flush=True)

# the live design the page checks for updates
subprocess.check_call([sys.executable, "-I", os.path.join(os.path.dirname(os.path.abspath(__file__)), "publish_design.py"), target])
