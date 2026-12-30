"""Check the ES module and serialized trace in Chromium with offline mode enabled."""

import json
import shutil
import subprocess
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


PACKAGE = Path(__file__).resolve().parents[1]
ZERO = {"years": 0, "months": 0, "days": 0}
CASE_D01 = {
    "birthDate": "1966-06-10",
    "asOf": "2026-06-10",
    "through": "2027-01-01",
    "rulesVersion": "si-zpiz2o-1.0.0",
    "mode": "confirmed",
    "specialConditions": "none",
    "snapshot": {"date": "1986-06-10", "zd": ZERO, "pd": ZERO, "pdbd": ZERO},
    "periods": [
        {"kind": "compulsory", "evidence": "confirmed", "from": "1986-06-10", "until": "2026-06-10"}
    ],
    "award": {
        "kind": "old-age", "date": "2026-06-10",
        "lastInsuredDay": "2026-06-09", "endedInsurance": True,
    },
}
NODE_RUNNER = """
import { calculatePension } from './src/index.js'
let input = ''
for await (const chunk of process.stdin) input += chunk
process.stdout.write(JSON.stringify(calculatePension(JSON.parse(input))))
"""


class EngineServer(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/":
            content = b"<!doctype html><title>Offline pension engine smoke test</title>"
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(content)))
            self.end_headers()
            self.wfile.write(content)
            return
        super().do_GET()

    def log_message(self, *_):
        pass


def main():
    expected = json.loads(subprocess.run(
        ["node", "--input-type=module", "-e", NODE_RUNNER],
        input=json.dumps(CASE_D01), cwd=PACKAGE, text=True, capture_output=True, check=True,
    ).stdout)
    handler = partial(EngineServer, directory=PACKAGE / "src")
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        runner = Thread(target=server.serve_forever, daemon=True)
        runner.start()
        try:
            with sync_playwright() as playwright:
                chromium = shutil.which("chromium")
                if not chromium:
                    raise RuntimeError("Preizkus zahteva ukaz chromium na poti PATH.")
                browser = playwright.chromium.launch(executable_path=chromium)
                context = browser.new_context()
                page = context.new_page()
                page.goto(f"http://127.0.0.1:{server.server_port}/")
                page.evaluate(
                    "async () => { globalThis.verifyPension = "
                    "(await import('/index.js')).calculatePension }"
                )
                requests = []
                context.on("request", lambda request: requests.append(request.url))
                context.set_offline(True)
                result = page.evaluate("(input) => globalThis.verifyPension(input)", CASE_D01)
                assert result == expected
                assert result["starost"]["date"] == "2026-06-10"
                assert result["rate"]["grossBps"] == 6350
                assert requests == []
                browser.close()
        finally:
            server.shutdown()
            runner.join()
    print("OK: Chromium brez povezave vrne isti izid in isto sled kot Node.js.")


if __name__ == "__main__":
    main()
