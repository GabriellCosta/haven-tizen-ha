#!/usr/bin/env python3
"""Pretend to be Home Assistant for desktop testing.

    python3 tools/serve.py [folder] [port]

Serves `folder` (default ha/www/haven) at http://localhost:8123/local/haven/, the same
path Home Assistant uses, with CORS headers so a desktop browser preview can read it.
Then open app/index.html?base=http://localhost:8123/local/haven/ in Chrome.

It listens on every network interface, so a fridge on the same network can open
http://<this-computer-IP>:PORT/local/haven/fridge-probe.html; what that page finds prints here.
"""
import functools
import http.server
import json
import os
import sys

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "ha", "www", "haven"))
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8123
PREFIX = "/local/haven"


class Handler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        path = path.split("?", 1)[0]
        if not path.startswith(PREFIX):
            return os.path.join(ROOT, "__nothing_here__")
        return super().translate_path(path[len(PREFIX):] or "/")

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        # ha/www/haven/fridge-probe.html sends its findings here; print them, store nothing.
        if self.path.split("?", 1)[0] != PREFIX + "/probe-report":
            self.send_error(404)
            return
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            length = 0
        length = max(0, min(length, 64 * 1024))   # a negative length would read until the client hangs up
        body = self.rfile.read(length).decode("utf-8", "replace")
        try:
            body = json.dumps(json.loads(body), indent=2)   # escapes control characters
        except ValueError:
            body = repr(body[:2000])                        # not JSON: never print raw bytes to the terminal
        sys.stderr.write("\n=== fridge probe from %s ===\n%s\n\n" % (self.client_address[0], body))
        self.send_response(204)
        self.end_headers()

    def log_message(self, fmt, *args):
        sys.stderr.write("%s\n" % (fmt % args))


if __name__ == "__main__":
    print(f"Serving {ROOT} at http://localhost:{PORT}{PREFIX}/")
    http.server.ThreadingHTTPServer(("", PORT), functools.partial(Handler, directory=ROOT)).serve_forever()
