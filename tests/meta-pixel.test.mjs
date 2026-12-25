import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { pages } from '../scripts/render-pages.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const source = read('site.js');
const pixel = '123456789123456'; // Isolated test ID. No network calls in the VM.
const key = 'missoula:meta-cookies';
const start = 'missoula:booking-start';
const calendar = 'https://timetuna.com/j-scott-chapman-2026';

function page(store, { hostname = 'www.missoula.business', privacy = {}, path = '/', referrer = '', id = pixel } = {}) {
  const loads = [];
  const elements = new Map();
  const handlers = {};
  function element(id) {
    if (!elements.has(id)) {
      elements.set(id, {
        hidden: true,
        addEventListener(name, fn) { this[name] = fn; },
        setAttribute() {}, after() {}, prepend() {}, focus() {},
        closest: () => element('footer')
      });
    }
    return elements.get(id);
  }
  const ctx = {
    document: {
      referrer,
      currentScript: { dataset: { metaPixel: id } },
      querySelector: element, getElementById: element,
      addEventListener() {},
      createElement: () => ({}),
      head: { appendChild: s => loads.push(s.src) }
    },
    navigator: privacy, matchMedia: () => element('compact'),
    location: { hostname, pathname: path },
    localStorage: {
      getItem: k => store.get(k), setItem: (k, v) => store.set(k, v),
      removeItem: k => store.delete(k)
    },
    addEventListener(name, handler) { handlers[name] = handler; }
  };
  ctx.window = ctx;
  runInNewContext(source, ctx);
  return {
    loads, element, handlers,
    events: () => Array.from(ctx.fbq?.queue || [], entry => Array.from(entry))
  };
}

test('all public pages and the booking return load the same Pixel configuration exactly once', () => {
  const configured = read('index.html').match(/data-meta-pixel="([^"]*)"/)?.[1];
  assert.match(configured, /^\d+$/);
  const files = ['index.html', 'booking-confirmed.html', ...Array.from(pages.values(), p => p.path.slice(1) + '.html')];
  for (const name of files) {
    const html = read(name);
    const tags = html.match(/<script defer src="\/?site\.js"[^>]*>/g);
    assert.equal(tags?.length, 1, name);
    assert.equal(tags[0].match(/data-meta-pixel="([^"]*)"/)?.[1], configured);
    assert.equal(html.match(/id="ad-choice"/g)?.length, 1);
    assert.doesNotMatch(html, /META_PIXEL_ID|facebook\.com\/tr\?|fbevents\.js/);
  }
});

test('Meta waits for consent, supports a change of mind and does not double-count', () => {
  const store = new Map();
  const tab = page(store);
  assert.equal(tab.element('ad-choice').hidden, false);
  assert.deepEqual(tab.loads, []);
  tab.element('decline-meta').click();
  assert.deepEqual(page(store).loads, []);
  tab.element('ad-settings').click();
  tab.element('allow-meta').click();
  assert.deepEqual(tab.loads, ['https://connect.facebook.net/en_US/fbevents.js']);
  assert.deepEqual(tab.events(), [
    ['set', 'autoConfig', false, pixel],
    ['init', pixel],
    ['trackSingle', pixel, 'PageView']
  ]);
  tab.element('decline-meta').click();
  assert.deepEqual(tab.events().at(-1), ['consent', 'revoke']);
  tab.element('allow-meta').click();
  assert.deepEqual(tab.events().at(-1), ['consent', 'grant']);
  assert.equal(tab.events().filter(e => e[2] === 'PageView').length, 1);
  tab.handlers.storage({key, newValue: 'decline'});
  assert.deepEqual(tab.events().at(-1), ['consent', 'revoke']);
});

test('local and preview domains, privacy signals and missing consent suppress Meta', () => {
  const store = new Map([[key, 'allow']]);
  for (const opts of [
    { hostname: 'localhost' }, { hostname: 'preview.vercel.app' }, { id: '' }, { id: 'invalid' },
    { privacy: { globalPrivacyControl: true } }, { privacy: { doNotTrack: '1' } }
  ]) assert.deepEqual(page(store, opts).loads, []);
  assert.deepEqual(page(null).loads, []);
});

test('one recent TimeTuna return sends a Lead without contact details or a monetary value', () => {
  const opts = { path: '/booking-confirmed', referrer: calendar };
  const store = new Map([[start, Date.now()], [key, 'allow']]);
  const leads = (s, o) => page(s, o).events().filter(e => e[2] === 'Lead');
  assert.deepEqual(leads(store, { ...opts, referrer: '' }), []);
  assert.deepEqual(leads(store, { ...opts, referrer: 'https://timetuna.com.example.org/' }), []);
  assert.deepEqual(leads(store, { ...opts, path: '/' }), []);
  assert.deepEqual(leads(store, opts), [['trackSingle', pixel, 'Lead']]);
  assert.deepEqual(leads(store, opts), []);
  store.set(start, Date.now() - 3601000);
  assert.deepEqual(leads(store, opts), []);
  store.set(start, Date.now());
  store.set(key, 'decline');
  assert.deepEqual(leads(store, opts), []);
});
