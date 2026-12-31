"""Serve just the built demo, then exercise real ESM remotes and offline fallback."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

handler = partial(SimpleHTTPRequestHandler, directory="dist/federation/web")
with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as playwright:
    Thread(target=server.serve_forever, daemon=True).start()
    chrome = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
    browser = playwright.chromium.launch(executable_path=str(chrome) if chrome.exists() else None)
    page = browser.new_page()
    errors, requests = [], []
    page.on("console", lambda msg: print(msg.text[:400]))
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("request", lambda req: requests.append(req.url) if req.url.endswith(".mjs") else None)
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    page.wait_for_timeout(500)
    print(page.locator("body").inner_text()[:300], errors)
    expect(page.get_by_text("12 invoices pending")).to_be_visible()
    assert len(requests) == 1, requests
    page.get_by_role("button", name="Inventory").click(timeout=3000)
    expect(page.get_by_text("38 items in stock")).to_be_visible()
    expect(page.get_by_text("12 invoices pending")).to_have_count(0)
    page.get_by_role("button", name="Finance").click()
    expect(page.get_by_text("12 invoices pending")).to_be_visible()
    assert len(requests) == 2, requests
    page.route("**/remotes/**", lambda route: route.abort())
    page.reload()
    expect(page.get_by_text("12 invoices pending")).to_be_visible()
    page.get_by_role("button", name="Inventory").click()
    expect(page.get_by_text("38 items in stock")).to_be_visible()
    assert not errors, errors
    print("PASS lazy loading, navigation, module cache and offline remote recovery")
    browser.close()
    server.shutdown()
