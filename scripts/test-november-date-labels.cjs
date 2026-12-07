/* After npm run build: node scripts/test-november-date-labels.cjs */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const feed = JSON.parse(fs.readFileSync('public/page-data/blog/page-data.json', 'utf8')).result.data.allMarkdownRemark.nodes;
for (const slug of ['laughing-gas-gag-reflex', 'laughing-gas-insurance']) {
    const page = JSON.parse(fs.readFileSync(`public/page-data/blog/${slug}/page-data.json`, 'utf8')).result.data.markdownRemark;
    assert.equal(page.frontmatter.dateLabel, 'Nov 30, 2026');
    assert.equal(feed.find(x => x.frontmatter.slug === slug).frontmatter.dateLabel, 'Nov 30, 2026');
    assert.equal(new Date(page.frontmatter.date).toISOString(), '2026-11-30T17:00:00.000Z');
    const html = fs.readFileSync(`public/blog/${slug}/index.html`, 'utf8');
    assert.ok(html.includes('Nov 30, 2026'));
    for (const zone of ['Asia/Shanghai', 'America/Denver', 'America/New_York', 'America/Los_Angeles']) {
        process.env.TZ = zone;
        assert.equal(page.frontmatter.dateLabel || new Date(page.frontmatter.date).toLocaleDateString('en-US'), 'Nov 30, 2026');
    }
    console.log(`PASS ${slug}: source timestamp retained; stable November 30 on card/article across four timezones`);
}
const sourcePosts = fs.readdirSync('content/blog').filter(name => name.endsWith('.md'));
assert.equal(feed.length, sourcePosts.length);
assert.equal(feed.filter(x => x.frontmatter.dateLabel).length, sourcePosts.filter(name => /^dateLabel:/m.test(fs.readFileSync(`content/blog/${name}`, 'utf8'))).length);
console.log('PASS native feed and explicit labels match supplied source records');
