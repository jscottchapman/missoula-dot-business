// HTML is generated before deployment. No client script is required to read it.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { root, pages, renderPages, faqSchema, serviceList } from './render-pages.mjs';

const file = name => new URL('../' + name, import.meta.url);
const read = name => readFileSync(file(name), 'utf8');
const html = read('index.html');
const text = read('llms.txt');
const faq = html.match(/<section[^>]* id="faq">([\s\S]*?)<\/section>/)?.[1];
assert(faq, 'Missing FAQ section');

function plain(value) {
  assert(!/<|&(?!(?:amp|quot|lt|gt|#39);)/.test(value), 'Use plain text in FAQ entries');
  return value.trim().replace(/\s+/g, ' ').replaceAll('&quot;', '"').replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
}

const questions = Array.from(faq.matchAll(/<details>\s*<summary>(.*?)<\/summary>\s*<p>(.*?)<\/p>\s*<\/details>/gs),
  ([, question, answer]) => [plain(question), plain(answer)]);
assert(questions.length && questions.length === faq.match(/<details\b/g)?.length, 'Unrecognized FAQ markup');

const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
const business = graph.find(entity => entity['@type'] === 'LocalBusiness');
assert.equal(business.url, root);
const prices = [...html.matchAll(/<p class="price">([^<]+)<\/p>/g)].map(match => match[1]);
const offers = business.hasOfferCatalog.itemListElement;
const pricingAnswer = questions.find(([q]) => q === 'How much does business automation cost?')?.[1];
assert(pricingAnswer, 'Missing pricing answer');
const usd = value => '$' + value.toLocaleString('en-US');
assert.equal(offers.length, prices.length);
offers.forEach(({ itemOffered, priceSpecification }, i) => {
  const { minPrice, maxPrice, priceCurrency } = priceSpecification;
  const range = usd(minPrice) + (maxPrice ? '–' + usd(maxPrice) : '+');
  assert.equal(priceCurrency, 'USD');
  assert.equal(prices[i], range);
  assert(pricingAnswer.includes(maxPrice ? range : 'start at ' + usd(minPrice)), 'Check FAQ pricing for ' + itemOffered.name);
  assert(text.includes(itemOffered.name + ' (' + range + ')'), 'Check llms.txt pricing for ' + itemOffered.name);
});

function fill(source, pattern, value) {
  assert(pattern.test(source), 'Missing content slot ' + pattern);
  return source.replace(pattern, () => value);
}
const withFAQ = fill(html, /<script type="application\/ld\+json" id="faq-schema">[\s\S]*?<\/script>/, faqSchema(root, questions));
const home = fill(withFAQ, /<dl class="services">[\s\S]*?<\/dl>/, `<dl class="services">
${serviceList}
        </dl>`);
const answers = questions.map(([q, a]) => 'Q: ' + q + '\nA: ' + a).join('\n\n');
const entries = [...pages.values()];
const list = prefix => entries.filter(p => p.path.startsWith(prefix)).map(p => `- [${p.name}](${p.url}) — ${p.summary}`).join('\n');
let summary = fill(text, /## FAQ\n[\s\S]*?(?=\n## |$)/, '## FAQ\n\n' + answers + '\n');
summary = fill(summary, /## Services and local examples\n[\s\S]*?(?=- \[Examples by industry\])/, '## Services and local examples\n\n' + list('/services/') + '\n');
summary = fill(summary, /## Project results\n[\s\S]*?(?=\n## Contact)/, '## Project results\n\n' + list('/work/') + '\n');

const output = renderPages(home, graph, prices);
output.set('index.html', home);
output.set('llms.txt', summary);
const urls = [root, ...entries.map(p => p.url)];
output.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => '  <url><loc>' + url + '</loc></url>').join('\n')}
</urlset>
`);
assert(read('robots.txt').includes('Sitemap: ' + root + 'sitemap.xml'));
for (const {path, url} of entries) {
  assert(home.includes('href="' + path + '"'), 'Missing home link ' + path);
  assert(summary.includes(url), 'Missing llms link ' + url);
}
const titles = new Set();
for (const [name, content] of output) {
  assert.doesNotMatch(content, /https:\/\/missoula\.business|\/api\/audit|free SEO audit/i);
  if (name === 'booking-confirmed.html') {
    assert(content.includes('content="noindex, follow"'));
    assert(!summary.includes('booking-confirmed') && !output.get('sitemap.xml').includes('booking-confirmed'));
  } else if (name.endsWith('.html')) {
    const url = name === 'index.html' ? root : root + name.slice(0, -5);
    assert(content.includes(`rel="canonical" href="${url}"`));
    assert(content.includes(`property="og:url" content="${url}"`));
    assert.equal(content.match(/<h1\b/g)?.length, 1);
    const title = content.match(/<title>(.*?)<\/title>/)[1];
    assert(!titles.has(title), 'Duplicate title ' + title);
    titles.add(title);
    for (const [, src] of content.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) JSON.parse(src);
    for (const [, href] of content.matchAll(/<a [^>]*href="([/#][^"]*)"/g)) {
      const target = new URL(href, url);
      assert(urls.includes(target.origin + target.pathname), 'Unknown page ' + href);
      if (target.hash) assert((target.pathname === '/' ? home : content).includes(`id="${target.hash.slice(1)}"`), 'Unknown anchor ' + href);
    }
  }
  if (existsSync(file(name)) && read(name) === content) continue;
  assert(!process.argv.includes('--check'), name + ' is stale. Run npm run sync:search');
  mkdirSync(new URL('.', file(name)), { recursive: true });
  writeFileSync(file(name), content);
}
console.log(`${urls.length} pages, ${questions.length} homepage questions, ${offers.length} prices and search links checked.`);
