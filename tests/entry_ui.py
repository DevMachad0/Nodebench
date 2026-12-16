"""Check that root entry never displays the workbench before routing."""
import asyncio
from playwright.async_api import async_playwright
from app_server import running_app


async def check(base_url):
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel='msedge')
        for authenticated in (True, False):
            page = await browser.new_page()
            waiting, release = asyncio.Event(), asyncio.Event()
            errors, scripts = [], []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('request', lambda request: scripts.append(request.url) if request.resource_type == 'script' else None)

            async def session(route):
                waiting.set()
                await release.wait()
                await route.fulfill(status=200 if authenticated else 401, json=(
                    {'user': {'id': 'test', 'name': 'Aluno', 'role': 'aluno', 'mustChangePassword': False}}
                    if authenticated else {'code': 'UNAUTHENTICATED'}
                ))

            await page.route('**/api/auth/me', session)
            await page.route('**/api/stats', lambda route: route.fulfill(json={'projects': {'mine': 0, 'total': 0}}))
            await page.route('**/api/projects?*', lambda route: route.fulfill(json={'items': []}))
            await page.goto(base_url)
            await asyncio.wait_for(waiting.wait(), timeout=10)
            assert await page.locator('#entryStatus').is_visible()
            assert await page.locator('#canvas').count() == 0
            assert not any('/editor/' in url for url in scripts)
            release.set()
            if authenticated:
                await page.wait_for_url('**/index.html?view=overview')
                await page.locator('#workspaceView').wait_for(state='visible')
                assert not await page.locator('section.work').is_visible()
            else:
                await page.wait_for_url('**/login.html?next=*')
                await page.locator('#loginStep').wait_for(state='visible')
                assert not any('/editor/' in url for url in scripts)
            assert not errors, errors
            await page.close()

        page = await browser.new_page()
        await page.goto(base_url)
        await page.locator('#canvas').wait_for(state='visible')
        assert await page.locator('section.work').is_visible()
        await browser.close()


with running_app() as base_url:
    asyncio.run(check(base_url))
print('OK: root waits for session, opens dashboard or login, and preserves explicit local mode')
