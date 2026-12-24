import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { pages, root } from '../scripts/render-pages.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const script = read('site.js');
const calendar = 'https://timetuna.com/j-scott-chapman-2026';
const returned = '/booking-confirmed';

function visit(state, pathname = '/', referrer = '') {
  const clicks = [];
  const events = [];
  const menu = { addEventListener() {}, contains() { return true; } };
  const browser = {
    document: {
      referrer,
      querySelector: () => menu,
      getElementById: () => menu,
      addEventListener(name, fn) { if (name === 'click') clicks.push(fn); }
    },
    location: { pathname },
    matchMedia: () => menu,
    localStorage: {
      setItem(k, v) { state.set(k, v); },
      getItem(k) { return state.get(k); },
      removeItem(k) { state.delete(k); }
    },
    gtag(type, action, params) { events.push([type, action, params]); }
  };
  browser.window = browser;
  runInNewContext(script, browser);
  return {
    events,
    click(href) {
      const link = new URL(href);
      link.closest = () => ({ id: 'how' });
      const target = { closest: () => link };
      clicks.forEach(fn => fn({ target }));
    }
  };
}

test('contact intent events have separate names and no contact data', () => {
  const state = new Map();
  const { click, events } = visit(state);
  click('tel:+14060000000');
  click('mailto:example@example.com');
  click('https://example.com');
  click(calendar);
  assert.deepEqual(events.map(e => e[1]), ['click_to_call', 'email_click', 'booking_start']);
  assert.doesNotMatch(JSON.stringify(events), /406|example|@|scott|timetuna/);
});

test('a fresh cross-tab confirmation return counts once', () => {
  const state = new Map();
  visit(state).click(calendar);
  for (const source of ['', 'https://timetuna.com.example.com/', 'https://example.com/']) {
    assert.equal(visit(state, returned, source).events.length, 0);
  }
  assert.equal(visit(state, '/', calendar).events.length, 0);
  assert.deepEqual(visit(state, returned, calendar).events.map(e => e[1]), ['generate_lead']);
  assert.equal(visit(state, returned, calendar).events.length, 0);
});

test('missing or expired state and disabled storage do not turn into leads', () => {
  const state = new Map();
  assert.equal(visit(state, returned, calendar).events.length, 0);
  visit(state).click(calendar);
  for (const key of state.keys()) state.set(key, String(Date.now() - 3601000));
  assert.equal(visit(state, returned, calendar).events.length, 0);
  const noStorage = visit(null);
  noStorage.click(calendar);
  assert.equal(noStorage.events[0][1], 'booking_start');
  assert.equal(visit(null, returned, calendar).events.length, 0);
});

test('only the apex domain redirects to www and all public page files are present', () => {
  const config = JSON.parse(read('vercel.json'));
  assert.equal(config.cleanUrls, true);
  assert.equal(config.trailingSlash, false);
  const redirect = config.redirects.find(r => r.source === '/:path*');
  assert.equal(redirect.permanent, true);
  const host = new RegExp(redirect.has.find(h => h.type === 'host').value);
  assert(host.test('missoula.business'));
  assert(!host.test('www.missoula.business'));
  assert(!host.test('preview.vercel.app'));
  assert.equal(redirect.destination, root + ':path*');
  for (const page of pages.values()) {
    assert.match(read(page.path.slice(1) + '.html'), /Book a free 15-minute call/);
    if (page.photo) assert(read('assets/images/' + page.photo + '.webp').length);
  }
});
