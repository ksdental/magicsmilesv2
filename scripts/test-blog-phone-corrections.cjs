/* eslint-disable @typescript-eslint/no-var-requires */
/* Run with node scripts/test-blog-phone-corrections.cjs; --built checks Gatsby output too. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const cheerio = require('cheerio');
const slugs = [
    'dental-implants-vs-dentures-a-comprehensive-comparison',
    'from-consultation-to-completion-a-journey-through-all-on-4-implants',
    'how-to-care-for-your-dental-implants-like-a-pro',
    'laughing-gas-gag-reflex',
    'laughing-gas-insurance',
    'the-future-of-smiles-how-dental-implants-are-revolutionizing-oral-health',
    'the-science-behind-porcelain-veneers-how-they-work-to-enhance-your-smile',
    'top-5-questions-to-ask-your-dentist-before-getting-implants',
    'top-5-questions-to-ask-your-dentist-before-getting-porcelain-veneers',
    'understanding-the-long-term-maintenance-of-all-on-4-implants',
    'another-name-for-conscious-sedation',
    'parenteral-conscious-sedation-dentistry',
    'what-does-a-general-dentist-do-linden-nj',
    'what-to-expect-during-a-comprehensive-dental-exam-in-linden-nj',
    'lost-broken-invisalign-aligner-what-to-do',
    'veneers-whitening-bonding-how-to-choose',
];
const old = /743[- .)]*8041|7438041|641[- .)]*3622|6413622|263[- .)]*8241|2638241/;
let links = 0;
for (const slug of slugs) {
    const source = fs.readFileSync(`content/blog/${slug}.md`, 'utf8');
    assert.ok(!old.test(source), `${slug}: obsolete phone in source`);
    assert.ok(source.includes('(908) 486-5000'));
    const expected =
        slug === 'lost-broken-invisalign-aligner-what-to-do'
            ? 2
            : [
                    'what-does-a-general-dentist-do-linden-nj',
                    'what-to-expect-during-a-comprehensive-dental-exam-in-linden-nj',
                ].includes(slug)
              ? 0
              : 1;
    assert.equal((source.match(/tel:\+19084865000/g) || []).length, expected, slug);
    links += expected;
    if (process.argv.includes('--built')) {
        const html = fs.readFileSync(`public/blog/${slug}/index.html`, 'utf8');
        const data = JSON.parse(
            fs.readFileSync(`public/page-data/blog/${slug}/page-data.json`, 'utf8')
        ).result.data.markdownRemark;
        for (const value of [html, data.html])
            assert.ok(!old.test(value), `${slug}: obsolete phone in generated output`);
        const $ = cheerio.load(data.html);
        assert.equal($('a[href^="tel:"]').length, expected, slug);
        $('a[href^="tel:"]').each((_, a) => {
            assert.equal($(a).attr('href'), 'tel:+19084865000');
            assert.ok($(a).text().includes('(908) 486-5000'));
        });
        const full = cheerio.load(html);
        assert.equal(full('h1').length, 1);
        assert.equal(
            full('link[rel="canonical"]').attr('href'),
            `https://www.lindennjdentist.com/blog/${slug}/`
        );
        assert.ok(
            html.includes('cdn.callrail.com/companies/713922579/889914bdab54806c02a4/12/swap.js')
        );
    }
    console.log(`PASS ${slug}: office text, ${expected} matching phone link(s)`);
}
assert.equal(slugs.length, 16);
assert.equal(links, 15);
console.log('PASS 16 blogs; 17 visible replacements; 15 phone links; text-only CTAs retained');
