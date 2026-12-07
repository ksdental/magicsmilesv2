/* Build and serve public/ first. BROWSER_MODULE may point to a Playwright install. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require(process.env.BROWSER_MODULE || 'playwright');
const fixtures = require('./fixtures/november-2026-verbatim.json');
const origin = process.env.QA_ORIGIN || 'http://localhost:8000';
(async () => {
    const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] });
    const page = await browser.newPage();
    fs.mkdirSync('/workspace/heading-evidence', { recursive: true });
    for (const {slug} of fixtures) {
        for (const width of [1440, 834, 390, 320]) {
            await page.setViewportSize({ width, height: 1000 });
            await page.goto(`${origin}/blog/${slug}/`, {waitUntil: 'domcontentloaded'});
            await page.locator('article h2').first().waitFor();
            await page.evaluate(() => document.fonts.ready);
            const headings = await page.locator('h1,article h2,article h3').evaluateAll(els => els.map(el => ({tag:el.tagName, text:el.textContent, weight:getComputedStyle(el).fontWeight})));
            assert.ok(headings.length > 2);
            for (const h of headings) assert.ok(Number(h.weight) < 600, JSON.stringify(h));
            assert.equal(await page.locator('h1 strong').count(), 0);
            assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
            if (width === 1440 || width === 390) {
                await page.screenshot({path:`/workspace/heading-evidence/${slug}-${width}-hero.png`});
                await page.locator('article h2').first().scrollIntoViewIfNeeded();
                await page.screenshot({path:`/workspace/heading-evidence/${slug}-${width}-body.png`});
            }
            console.log(`PASS ${slug} ${width}px: normal hero/body headings; no horizontal overflow`);
        }
    }
    // The opt-in must not restyle historical posts.
    await page.goto(`${origin}/blog/laughing-gas-gag-reflex/`, {waitUntil:'domcontentloaded'});
    assert.equal(await page.locator('h1 strong').count(), 1);
    assert.equal(await page.locator('article h2').first().evaluate(el=>getComputedStyle(el).fontWeight), '700');
    console.log('PASS historical post retains bold headings');
    await page.locator('article a').filter({hasText: 'Back to Blog'}).first().click();
    await page.locator(`a[href="/blog/${fixtures[0].slug}/"]`).first().click();
    await page.locator('article h2').first().waitFor();
    assert.equal(await page.locator('h1 strong').count(),0);
    console.log('PASS native blog navigation reaches unbolded article');
    await browser.close();
})().catch(err => {console.error(err);process.exit(1)});
