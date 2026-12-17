"""Run with python test_demo.py while the local server is running."""
from playwright.sync_api import sync_playwright
from shutil import which

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page(permissions=["clipboard-read", "clipboard-write"])
    page.set_default_timeout(3000)
    page.goto("http://127.0.0.1:3000/")
    assert page.locator(".card").count() == 3
    for card in page.locator(".card").all():
        card.click()
        page.click("#simple")
        assert page.is_visible("#short")
        page.click("#save")
        page.keyboard.press("Escape")
    page.click("#list")
    page.click("#copy")
    page.wait_for_selector("#status:text('Vprašanja so kopirana.')")
    assert len(page.evaluate("navigator.clipboard.readText()").splitlines()) == 3
    page.locator("[data-index]").first.click()
    assert page.inner_text("#count") == "2"
    page.evaluate("Object.defineProperty(navigator,'clipboard',{value:null})")
    page.click("#copy")
    assert page.is_visible("textarea")
    page.reload()
    assert page.inner_text("#count") == "0"
    page.select_option("#year","2024")
    page.locator(".card").first.click()
    assert page.inner_text("#title") == "Potreben je pregled"
    page.keyboard.press("Escape")
    page.click("#sources")
    assert page.locator("dialog a").count() == 2
    page.keyboard.press("Escape")
    for width in (320,390,768,1280):
        page.set_viewport_size({"width":width,"height":850})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    browser.close()
    print("OK")
