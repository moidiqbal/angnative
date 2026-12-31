"""Exercise the browser Native Federation runtime with separate ESM builds.

This is the *interop* end-to-end check for ``@angnative/federation``:

* the real ``@softarc/native-federation-runtime`` (installed under
  ``dist/fed-tools``, see packages/federation/README.md) registers a remote
  described by a Native Federation ``remoteEntry.json``;
* the AOT-compiled fixture remote is bundled as a separate ESM file whose
  ``@angular/core`` import stays external;
* a native browser import map resolves that bare specifier to the same
  ``angular.js`` bundle the host uses, proving the Angular singleton is shared;
* the AngNative web renderer mounts the remote through
  ``nativeFederationLoader`` and the remote's own DI providers render.

It deliberately does NOT exercise AngNative's signed ``webRegistry`` transport
(that is scripts/verify-federation.py + verify-federation-update.py). The
manifest entry here is hard-coded, mirroring a host that obtained its entries
through its own trusted channel.

Prerequisites (run from the repository root)::

    pnpm install
    pnpm build:packages          # builds @angnative/web and other workspace deps
    pnpm build:federation        # builds the federation package + AOT fixtures
    npm install --prefix dist/fed-tools \\
        @softarc/native-federation-runtime@3.5.6

Usage::

    python scripts/verify-federation-native.py
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json
import os
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT)

RUNTIME_SPEC = "@softarc/native-federation-runtime"
RUNTIME_VERSION = "3.5.6"


def fail(message: str) -> "None":
    print("PREFLIGHT FAIL: " + message, file=sys.stderr)
    sys.exit(2)


if not shutil.which("node"):
    fail("node was not found on PATH (Node 20+ required).")

required = {
    "packages/federation/dist/web.js":
        "build the federation package: pnpm --filter @angnative/federation build",
    "packages/web/dist/renderer.js":
        "build workspace packages first: pnpm build:packages",
    "dist/federation-aot/finance.js":
        "compile the federation fixtures: pnpm build:federation",
    "dist/fed-tools/node_modules/" + RUNTIME_SPEC + "/package.json":
        "install the optional Native Federation runtime:\n"
        "  npm install --prefix dist/fed-tools "
        f"{RUNTIME_SPEC}@{RUNTIME_VERSION}",
}
for relative, remedy in required.items():
    if not (ROOT / relative).is_file():
        fail(f"missing {relative}\n  -> {remedy}")

directory = ROOT / "dist/fed-native-browser"
directory.mkdir(parents=True, exist_ok=True)
(directory / "remoteEntry.json").write_text(json.dumps({
    "name": "finance", "shared": [], "exposes": [{"key": "./Screen", "outFileName": "finance.js"}]
}), encoding="utf-8")
(directory / "index.html").write_text("""<!doctype html>
<script type="importmap">{"imports":{"@angular/core":"./angular.js"}}</script>
<angnative-root></angnative-root><script type="module" src="./host.js"></script>""", encoding="utf-8")

# Keep this as a plain (non-f) string: the ${...} tokens are JavaScript.
build_script = """
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const require = createRequire(resolve('dist/fed-tools/package.json'));
const runtime = require.resolve('@softarc/native-federation-runtime').replaceAll(String.fromCharCode(92), '/');
const common = { bundle: true, format: 'esm', define: { ngDevMode: 'false' } };
for (const [name, source] of Object.entries({
  angular: "export * from '@angular/core';",
  finance: "export * from './dist/federation-aot/finance.js';",
  host: `
    import { VERSION } from '@angular/core';
    import { WebRendererFactory2 } from '@angnative/web/renderer';
    import { fetchAndRegisterRemote, loadRemoteModule } from '${runtime}';
    import { nativeFederationLoader } from './packages/federation/dist/web.js';
    import { start } from './scripts/federation-shell.mjs';
    await fetchAndRegisterRemote(new URL('remoteEntry.json', location.href).href);
    const entry = { name:'finance', path:'finance', version:'1.0.0', sha256:'1'.repeat(64), angular:VERSION.full };
    await start(new WebRendererFactory2(), true, { protocol:1, entries:[entry] }, nativeFederationLoader(loadRemoteModule));
  `,
})) {
  await build({ ...common, stdin:{ contents:source, resolveDir:process.cwd() },
    external:name === 'angular' ? [] : ['@angular/core'], outfile:'dist/fed-native-browser/'+name+'.js' });
}
"""
subprocess.run(["node", "--input-type=module", "-e", build_script], check=True)

# The remote must keep @angular/core as a bare import so the page import map
# hands it the host's single Angular instance.
remote_bundle = (directory / "finance.js").read_text(encoding="utf-8")
if "@angular/core" not in remote_bundle:
    fail("finance.js was bundled with Angular inlined; expected an external @angular/core import.")

from playwright.sync_api import sync_playwright, expect  # noqa: E402

handler = partial(SimpleHTTPRequestHandler, directory=str(directory))
with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    chrome_env = os.environ.get("CHROME_PATH")
    candidates = [Path(chrome_env)] if chrome_env else []
    candidates += [
        Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
        Path(r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"),
    ]
    chrome = next((p for p in candidates if p and p.exists()), None)
    browser = pw.chromium.launch(executable_path=str(chrome) if chrome else None)
    errors = []
    requested = []
    try:
        page = browser.new_page()
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.on("request", lambda req: requested.append(req.url))
        page.goto(f"http://127.0.0.1:{server.server_port}/")

        # The remote's providers resolve the Area injection token, so the h2
        # only renders when the remote module and its DI graph mounted.
        expect(page.get_by_role("heading", name="Finance")).to_be_visible()
        expect(page.get_by_text("12 invoices pending")).to_be_visible()

        # The real Native Federation runtime registered this remote.
        page.wait_for_function(
            "() => window.__NATIVE_FEDERATION__?.remoteNamesToRemote?.has('finance') === true"
        )
        registry = page.evaluate(
            "() => window.__NATIVE_FEDERATION__.remoteNamesToRemote.get('finance').exposes[0].key"
        )
        assert registry == "./Screen", registry

        finance_requests = [u for u in requested if u.endswith("/finance.js")]
        angular_requests = [u for u in requested if u.endswith("/angular.js")]
        assert len(finance_requests) == 1, finance_requests
        assert len(angular_requests) == 1, angular_requests
        assert not errors, errors
        print("PASS Native Federation ESM remote, shared Angular singleton and remote DI")
        print(f"  remote: {finance_requests[0]}")
        print(f"  shared core: {angular_requests[0]}")
    finally:
        browser.close()
        server.shutdown()
        server.server_close()
