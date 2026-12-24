// Static preview only. Limit requests to public files and keep remote analytics off.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { pages } from './render-pages.mjs';

const types = { '.html': 'text/html', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.css': 'text/css', '.js': 'text/javascript', '.txt': 'text/plain', '.xml': 'application/xml' };
const routes = new Map([...pages.values()].map(p => [p.path, p.path.slice(1) + '.html']));
routes.set('/', 'index.html');
routes.set('/booking-confirmed', 'booking-confirmed.html');
for (const f of ['styles.css', 'site.js', 'robots.txt', 'sitemap.xml', 'llms.txt', 'assets/mark.svg']) routes.set('/' + f, f);
const port = Number(process.env.PORT || 4391);
const host = '127.0.0.1';
createServer(async (req, res) => {
  try {
    const { pathname, search } = new URL(req.url, 'http://' + host);
    const clean = pathname.replace(/(?:\.html|\/)$/, '') || '/';
    if (pathname !== clean && routes.has(clean)) {
      res.writeHead(308, { Location: clean + search });
      return res.end();
    }
    const file = routes.get(pathname) || (/^\/assets\/(images|fonts)\/[\w-]+\.(webp|woff2|jpg)$/.test(pathname) && pathname.slice(1));
    if (!file || !['GET', 'HEAD'].includes(req.method)) return res.writeHead(404).end();
    const data = await readFile(new URL('../' + file, import.meta.url));
    res.writeHead(200, {
      'Content-Type': types[extname(file)] + (types[extname(file)].startsWith('text/') ? '; charset=utf-8' : ''),
      'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'"
    });
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port, host, () => console.log('Preview at http://' + host + ':' + port + '/'));
