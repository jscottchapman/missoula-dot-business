import { services, studies } from './content.mjs';

export const root = 'https://www.missoula.business/';
export const pages = new Map();
for (const [folder, entries] of [['services', services], ['work', studies]]) {
  for (const [slug, content] of Object.entries(entries)) {
    pages.set(slug, { ...content, path: `/${folder}/${slug}`, url: `${root}${folder}/${slug}` });
  }
}

const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const json = data => JSON.stringify(data, null, 2).replaceAll('<', '\\u003c').replaceAll('\n', '\n  ');
const arrow = '<svg class="icon" aria-hidden="true"><use href="#arrow"/></svg>';
const link = page => `<a class="text-link" href="${page.path}">${escape(page.name)} ${arrow}</a>`;
export const serviceList = Object.keys(services).map(key => {
  const service = pages.get(key);
  return `          <div>
            <dt>${link(service)}</dt>
            <dd>${escape(service.summary)}</dd>
          </div>`;
}).join('\n');

export function faqSchema(url, pairs) {
  return `<script type="application/ld+json" id="faq-schema">
  ${json({
    '@context': 'https://schema.org', '@type': 'FAQPage', '@id': url + '#faq',
    mainEntity: pairs.map(([name, text]) => ({
      '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text }
    }))
  })}
  </script>`;
}

// Use the homepage's actual header, business details and call link on every route.
export function renderPages(home, graph, prices) {
  const slice = (start, end) => {
    const from = home.indexOf(start);
    const to = home.indexOf(end, from + start.length);
    if (from < 0 || to < 0) throw new Error('Missing homepage template ' + start);
    return home.slice(from, to);
  };
  const header = slice('<script defer src="site.js"', '<main id="main">')
    .replace('src="site.js"', 'src="/site.js"')
    .replace('src="assets/', 'src="/assets/')
    .replace('href="#top"', 'href="/"')
    .replace(/href="#(services|results|pricing|about|faq)"/g, 'href="/#$1"');
  const footer = home.slice(home.indexOf('<footer>')).replace('src="assets/', 'src="/assets/');
  const booking = slice('<a class="button"', '</a>') + '</a>';
  const chart = slice('<figure class="comparison">', '</figure>') + '</figure>';
  const quote = slice('<figure class="quote">', '</figure>') + '</figure>';
  const business = graph.find(node => node['@type'] === 'LocalBusiness');
  const author = graph.find(node => node['@type'] === 'Person');
  const { hasOfferCatalog, ...identity } = business;
  const offers = hasOfferCatalog.itemListElement;
  const photos = {
    cafe: 'A barista at a café counter',
    construction: 'A construction worker looking over a job site',
    'workshop-small': 'A mechanic working at a bench'
  };
  const output = new Map();
  for (const [slug, p] of pages) {
    const service = !!p.tiers;
    const techfix = slug === 'techfix';
    const type = service ? 'Service' : 'Article';
    const title = p.title + (service ? ' | Missoula.business' : '');
    const entityId = p.url + (service ? '#service' : '#article');
    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        graph.find(node => node['@type'] === 'WebSite'), identity, author,
        { '@type': 'WebPage', '@id': p.url, url: p.url, name: p.title, description: p.summary,
          isPartOf: { '@id': root + '#website' }, mainEntity: { '@id': entityId },
          breadcrumb: { '@id': p.url + '#breadcrumb' }, inLanguage: 'en-US' },
        { '@type': type, '@id': entityId, url: p.url, name: p.name, description: p.summary,
          ...(service ? {
            serviceType: p.name, provider: { '@id': business['@id'] }, areaServed: business.areaServed,
            offers: p.tiers.map(tier => ({
              '@type': 'Offer', name: offers[tier].itemOffered.name, priceSpecification: offers[tier].priceSpecification,
              url: root + '#pricing'
            }))
          } : {
            headline: p.name, author: { '@id': author['@id'] }, publisher: { '@id': business['@id'] },
            mainEntityOfPage: { '@id': p.url }, image: identity.image
          })
        },
        { '@type': 'BreadcrumbList', '@id': p.url + '#breadcrumb', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Missoula.business', item: root },
          { '@type': 'ListItem', position: 2, name: p.name, item: p.url }
        ] }
      ]
    };
    const priceLine = service ? p.tiers.map(tier =>
      `<div><dt>${offers[tier].itemOffered.name}</dt><dd>${prices[tier]}</dd></div>`).join('\n              ') : '';
    const questions = service ? [
      ['How much does this cost?', p.scope + ' ' + p.tiers.map(tier =>
        `${offers[tier].itemOffered.name} projects cost ${prices[tier]}.`).join(' ')],
      ...p.questions
    ] : [];
    const visual = service
      ? `<img class="service-photo" fetchpriority="high" src="/assets/images/${p.photo}.webp" alt="${photos[p.photo]}">`
      : techfix ? chart : `<figure class="sequence">
          <figcaption>From request to staff notification in <strong>under 30 seconds</strong></figcaption>
          <ol><li>Restaurant search</li><li>Budget calculation</li><li>Personal note</li><li>Stripe virtual card</li><li>Staff notification</li></ol>
        </figure>`;

    const html = `<!doctype html>
<!-- Generated by npm run sync:search. Edit scripts/content.mjs and scripts/render-pages.mjs. -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(p.summary)}">
  <meta name="author" content="${author.name}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#101518">
  <link rel="canonical" href="${p.url}">
  <link rel="icon" type="image/svg+xml" href="/assets/mark.svg">
  <link rel="preload" href="/assets/fonts/archivo-narrow-700.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/styles.css">
  <meta property="og:title" content="${escape(p.title)}">
  <meta property="og:description" content="${escape(p.summary)}">
  <meta property="og:site_name" content="Missoula.business">
  <meta property="og:type" content="${service ? 'website' : 'article'}">
  <meta property="og:url" content="${p.url}">
  <meta property="og:image" content="${identity.image}">
  <meta property="og:image:alt" content="Missoula.business, AI automation and custom software in Missoula, Montana.">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escape(p.title)}">
  <meta name="twitter:description" content="${escape(p.summary)}">
  <meta name="twitter:image" content="${identity.image}">
  <script type="application/ld+json">
  ${json(schema)}
  </script>
  ${service ? faqSchema(p.url, questions) : ''}
  ${header}<main id="main" class="detail">
    <article>
      <div class="wrap lead split">
        <div>
          <h1>${escape(p.name)}</h1>
          <p class="intro">${escape(p.intro)}</p>
          <p>${service ? 'Work directly with' : 'By'} <a href="/#about">J Scott Chapman</a>${service ? ', a veteran and software developer' : ''} in Missoula, Montana.</p>
          ${service ? `<div class="actions">
            ${booking}
            <a class="text-link" href="#cost">See pricing ${arrow}</a>
          </div>` : `<p><strong>${escape(p.highlight)}</strong></p>`}
        </div>
        ${visual}
      </div>
      <section class="section light">
        <div class="wrap split">
          <h2>${escape(p.example)}</h2>
          <div class="workflow">
            ${p.steps.map(([h, body]) => `<h3>${escape(h)}</h3>
            <p>${escape(body)}</p>`).join('\n            ')}
          </div>
        </div>
      </section>
      ${service ? `<section class="section" id="cost">
        <div class="wrap split">
          <div>
            <h2>Project pricing</h2>
            <p>${escape(p.scope)}</p>
            <a class="text-link" href="/#pricing">Compare project options ${arrow}</a>
          </div>
          <div>
            <dl class="rates">
              ${priceLine}
            </dl>
            <p>Growth Engine includes 30 days of tuning.</p>
          </div>
        </div>
      </section>
      <section class="section light" id="faq">
        <div class="wrap split">
          <h2>Frequently asked questions</h2>
          <div class="disclosures">
            ${questions.map(([q, a]) => `<details><summary>${escape(q)}</summary><p>${escape(a)}</p></details>`).join('\n            ')}
          </div>
        </div>
      </section>` : `<section class="wrap section findings">
        <div class="split">
          <h2>What we measured</h2>
          <p class="intro">${escape(p.takeaway)}</p>
        </div>
        ${techfix ? quote : ''}
      </section>`}
    </article>
    <section class="section process">
      <div class="wrap split">
        <div>
          <h2>Talk it through</h2>
          <p>${escape(p.prompt)}</p>
          <div class="actions">${booking}</div>
        </div>
        <div class="related">
          <h3>Related work</h3>
          ${p.related.map(key => link(pages.get(key))).join('\n          ')}
          <a class="text-link" href="/#services">All services ${arrow}</a>
        </div>
      </div>
    </section>
  </main>
  ${footer}`;
    output.set(p.path.slice(1) + '.html', html.replace(/[ \t]+$/gm, ''));
  }
  // A private-to-the-booking-flow return page. Never include it in discovery files.
  output.set('booking-confirmed.html', `<!doctype html>
<!-- Generated by npm run sync:search. Edit scripts/render-pages.mjs. -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, follow">
  <title>Thanks for booking a call | Missoula.business</title>
  <link rel="icon" type="image/svg+xml" href="/assets/mark.svg">
  <link rel="stylesheet" href="/styles.css">
  ${header}<main id="main" class="detail">
    <div class="wrap lead split">
      <div>
        <h1>Thanks for booking <span class="accent">a call.</span></h1>
        <p class="intro">Check your email for the meeting details. If you don’t see them, call or email me below.</p>
        <p>Bring one example of a task that takes too much time. We’ll use our 15 minutes to decide what could help.</p>
        <a class="text-link" href="/#results">See project results ${arrow}</a>
      </div>
      <img class="confirmation-portrait" src="/assets/images/scott-chapman.webp" width="1122" height="1402" alt="J Scott Chapman">
    </div>
  </main>
  ${footer}`);
  return output;
}
