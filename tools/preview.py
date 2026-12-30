#!/usr/bin/env python3
"""Preview Haven as Home Assistant would serve it, on this computer or on the fridge.

    python3 tools/preview.py [--demo] [port]

Builds a copy of ha/www/haven with the page in app/ (as tools/publish_app.py does) in a temporary
folder, and serves it at http://localhost:PORT/local/haven/app/ (default port 8123). It listens on
every network interface, so the fridge can open http://<this-computer-IP>:PORT/local/haven/app/.

--demo  adds tools/demo-ha.js to the page: a pretend Home Assistant with sample sensors, lights,
        weather, cameras, energy, photos and calendars, so every page shows filled in. Without it the page
        has no Home Assistant behind it (add ?nologin=1 so it doesn't look for a login page).

Rebuilds the copy at every start: run it again after changing files.
"""
import os
import shutil
import subprocess
import sys
import tempfile

here = os.path.dirname(os.path.abspath(__file__))
repo = os.path.join(here, "..")
args = [a for a in sys.argv[1:] if a != "--demo"]
demo = "--demo" in sys.argv[1:]
port = args[0] if args else "8123"

out = os.path.join(tempfile.gettempdir(), "haven-preview")
if os.path.isdir(out):
    shutil.rmtree(out)
shutil.copytree(os.path.join(repo, "ha", "www", "haven"), out)
subprocess.check_call([sys.executable, "-I", os.path.join(here, "publish_app.py"), out], stdout=subprocess.DEVNULL)

if demo:
    shutil.copyfile(os.path.join(here, "demo-ha.js"), os.path.join(out, "app", "demo-ha.js"))
    page = os.path.join(out, "app", "index.html")
    with open(page, encoding="utf-8") as f:
        html = f.read()
    tag = '<script src="shell/boot.js"></script>'
    if html.count(tag) != 1:
        sys.exit("could not find the shell's script tag in index.html")
    html = html.replace(tag, '<script src="demo-ha.js"></script>\n' + tag)
    with open(page, "w", encoding="utf-8") as f:
        f.write(html)

print("Haven preview%s:" % (" with sample data" if demo else ""))
print("  http://localhost:%s/local/haven/app/%s" % (port, "" if demo else "?nologin=1"))
print("  on the fridge: http://<this-computer-IP>:%s/local/haven/app/%s" % (port, "" if demo else "?nologin=1"))
sys.stdout.flush()
os.execv(sys.executable, [sys.executable, "-I", os.path.join(here, "serve.py"), out, port])
