import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { root } from './render-pages.mjs';

const sitemap = readFileSync('sitemap.xml', 'utf8');
const key = '21d004a6608b77811b0c8ad48fb92aa6';
const keyLocation = root + key + '.txt';
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
assert(urlList.length && urlList.every(url => url.startsWith(root)));
assert.equal(readFileSync(key + '.txt', 'utf8').trim(), key);
const body = JSON.stringify({ host: new URL(root).hostname, key, keyLocation, urlList });

if (process.argv.includes('--dry-run')) {
  console.log(body);
} else {
  const get = async url => {
    const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`${url} returned ${response.status}`);
    return response.text();
  };
  assert.equal((await get(keyLocation)).trim(), key, 'Live IndexNow key differs');
  assert.equal((await get(root + 'sitemap.xml')).trim(), sitemap.trim(), 'New sitemap is not live yet');
  // Skip a stale deployment even when only the content changed.
  for (const url of urlList) {
    const path = new URL(url).pathname;
    const local = readFileSync(path === '/' ? 'index.html' : path.slice(1) + '.html', 'utf8');
    const main = html => html.match(/<main\b[\s\S]*?<\/main>/)?.[0];
    assert(main(local) && main(await get(url)) === main(local), 'Content not live yet at ' + url);
  }
  const result = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body, signal: AbortSignal.timeout(15000)
  });
  if (!result.ok) throw new Error('IndexNow response ' + result.status);
  console.log(`IndexNow accepted ${urlList.length} URLs (HTTP ${result.status}).`);
}
