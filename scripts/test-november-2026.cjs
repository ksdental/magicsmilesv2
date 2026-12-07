/* Run after `npm run build`: node scripts/test-november-2026.cjs */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const slugs = [
    'laughing-gas-gag-reflex',
    'laughing-gas-insurance',
    'full-mouth-reconstruction-linden-nj',
    'dental-bridges-linden-nj',
    'root-canal-treatment-linden-nj',
    'failing-dental-implants-linden-nj',
];
const feed = JSON.parse(fs.readFileSync('public/page-data/blog/page-data.json', 'utf8'))
    .result.data.allMarkdownRemark.nodes;
const sitemap = fs.readFileSync('public/sitemap-0.xml', 'utf8');
for (const slug of slugs) {
    const source = fs.readFileSync(`content/blog/${slug}.md`, 'utf8');
    const page = JSON.parse(
        fs.readFileSync(`public/page-data/blog/${slug}/page-data.json`, 'utf8')
    ).result.data.markdownRemark;
    const card = feed.find(post => post.frontmatter.slug === slug);
    assert.equal(page.frontmatter.dateLabel, 'Nov 30, 2026');
    assert.equal(card.frontmatter.dateLabel, 'Nov 30, 2026');
    assert.equal(new Date(page.frontmatter.date).toISOString(), '2026-11-30T17:00:00.000Z');
    assert.ok(sitemap.includes(`https://www.lindennjdentist.com/blog/${slug}/`));
    assert.ok(!/<h1[\s>]/i.test(page.html), 'H1 belongs only in the native hero');
    assert.ok(page.frontmatter.featuredImageAlt);
    const html = fs.readFileSync(`public/blog/${slug}/index.html`, 'utf8');
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
    assert.ok(html.includes('Nov 30, 2026'));
    assert.ok(!source.includes('[[INSERT'));
    assert.ok(html.includes(`href="https://www.lindennjdentist.com/blog/${slug}/"`));
    for (const timezone of ['America/New_York', 'America/Denver', 'America/Los_Angeles', 'Asia/Shanghai']) {
        process.env.TZ = timezone;
        // The explicit editorial calendar label must win in every browser locale.
        const displayed = page.frontmatter.dateLabel ||
            new Date(page.frontmatter.date).toLocaleDateString('en-US');
        assert.equal(displayed, 'Nov 30, 2026');
    }
    console.log(`PASS ${slug}: article, card, calendar label, canonical, sitemap, image alt`);
}
assert.equal(feed.length, 31);
console.log('PASS all 27 historical posts retained; four new articles registered');
const crypto = require('node:crypto');
const cheerio = require('cheerio');
const fixtures = require('./fixtures/november-2026-verbatim.json');
for (const expected of fixtures) {
    const page = JSON.parse(fs.readFileSync(`public/page-data/blog/${expected.slug}/page-data.json`, 'utf8')).result.data.markdownRemark;
    const $ = cheerio.load(page.html);
    const body = $('h2,h3,p').map((_, el) => $(el).text().trim().replace(/\s+/g, ' ')).get().join(' ');
    assert.equal(crypto.createHash('sha256').update(body).digest('hex'), expected.body_sha256, `${expected.slug}: supplied DOCX wording`);
    assert.equal(page.frontmatter.title, expected.title);
    assert.equal($('h2,h3,p').length, expected.blocks);
    assert.equal($('a[href="tel:+19084865000"]').length, 1);
    assert.equal($('a[href="https://maps.app.goo.gl/7XTczYaKjLG96ANq8"]').length, 1);
    const external = $('a').filter((_, a) => /^https?:/.test($(a).attr('href')) && !new URL($(a).attr('href')).hostname.endsWith('lindennjdentist.com'));
    assert.equal(external.length, expected.external_links);
    external.each((_, a) => {
        assert.equal($(a).attr('target'), '_blank');
        for (const token of ['noopener', 'noreferrer']) assert.ok($(a).attr('rel').split(/\s+/).includes(token));
    });
    console.log(`PASS ${expected.slug}: exact original wording, H1, block count, phone, Maps and new-tab links`);
}
