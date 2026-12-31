"""Build a private temporary deployment. Change a single remote without replacing host.js."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import os
import subprocess
from playwright.sync_api import sync_playwright, expect

with TemporaryDirectory() as temp, sync_playwright() as playwright:
    directory = Path(temp)
    key = directory / 'signing.pem'
    subprocess.run(['node', '-e', """
      const {privateKey} = require('node:crypto').generateKeyPairSync('ec', {namedCurve:'prime256v1'});
      require('node:fs').writeFileSync(process.argv[1], privateKey.export({type:'pkcs8',format:'pem'}));
    """, str(key)], check=True)
    env = dict(os.environ, ANGNATIVE_SIGNING_KEY=str(key), ANGNATIVE_FEDERATION_OUT=str(directory))
    build = ['node', 'scripts/build-federation.mjs']
    subprocess.run(build, check=True, env=env)
    web = directory / 'web'
    host = (web / 'host.js').read_bytes()
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(web)))
    Thread(target=server.serve_forever, daemon=True).start()
    chrome = Path(r'C:\Program Files\Google\Chrome\Application\chrome.exe')
    browser = playwright.chromium.launch(executable_path=str(chrome) if chrome.exists() else None)
    try:
        page = browser.new_page()
        page.set_default_timeout(5000)
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        expect(page.get_by_text('12 invoices pending')).to_be_visible()
        config = json.loads(Path('packages/testing/fixtures/federation/remotes.json').read_text())
        updated = directory / 'finance.js'
        updated.write_text(Path(config[0]['entry']).read_text(encoding='utf8').replace('12 invoices', '42 invoices'), encoding='utf8')
        config[0].update(entry=str(updated), version='2.0.0')
        spec = directory / 'upgrade.json'
        spec.write_text(json.dumps(config))
        subprocess.run([*build, str(spec), '--remotes-only'], check=True, env=env)
        assert host == (web / 'host.js').read_bytes()
        update = page.get_by_role('button', name='Check updates')
        update.click()
        expect(page.get_by_text('42 invoices pending')).to_be_visible()
        expect(page.get_by_text('Operations / 2.0.0')).to_be_visible()
        page.get_by_role('button', name='Rollback').click()
        expect(page.get_by_text('12 invoices pending')).to_be_visible()
        manifest = web / 'remotes' / 'manifest.json'
        envelope = json.loads(manifest.read_text())
        envelope['payload'] = 'e30='
        manifest.write_text(json.dumps(envelope))
        update.click()
        expect(page.get_by_text('Unavailable: Invalid federation signature')).to_be_visible()
        expect(page.get_by_text('12 invoices pending')).to_be_visible()
        print('PASS independent upgrade, rollback and rejected signature with previous view retained')
    finally:
        browser.close()
        server.shutdown()
        server.server_close()
