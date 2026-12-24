// 瀏覽器層門禁共用：把已建置的 _site/ 掛在根路徑與 GitHub Pages 子路徑。
// 環境變數 SITE_DIR 可改指另一份產物，用來證明新檢查抓得到舊版的錯誤。
import { existsSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const SITE_DIR = process.env.SITE_DIR ? path.resolve(process.env.SITE_DIR) : path.join(ROOT, '_site');
const SUBPATH_PREFIX = '/semiconductor-knowledge-hub/';

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

export async function startStaticServer() {
  if (!existsSync(SITE_DIR) || !existsSync(path.join(SITE_DIR, 'index.html'))) {
    throw new Error(`找不到已建置的 _site/ 產物（${SITE_DIR}）。請先執行 node scripts/build-site.mjs`);
  }

  const server = http.createServer(async (req, res) => {
    try {
      const urlObj = new URL(req.url, 'http://127.0.0.1');
      let pathname = decodeURIComponent(urlObj.pathname);

      if (pathname === '/semiconductor-knowledge-hub') {
        res.writeHead(302, { Location: SUBPATH_PREFIX });
        res.end();
        return;
      }
      if (pathname.startsWith(SUBPATH_PREFIX)) {
        pathname = '/' + pathname.slice(SUBPATH_PREFIX.length);
      }

      const rel = pathname.replace(/^\/+/, '');
      let target = path.resolve(SITE_DIR, rel || 'index.html');
      const siteRoot = path.resolve(SITE_DIR);
      if (target !== siteRoot && !target.startsWith(siteRoot + path.sep)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }

      let found = false;
      try {
        const info = await stat(target);
        if (info.isDirectory()) {
          target = path.join(target, 'index.html');
          const indexInfo = await stat(target);
          found = indexInfo.isFile();
        } else if (info.isFile()) {
          found = true;
        }
      } catch {
        found = false;
      }

      if (!found) {
        const notFoundPage = path.join(SITE_DIR, '404.html');
        if (existsSync(notFoundPage) && (!path.extname(target) || path.extname(target) === '.html')) {
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(await readFile(notFoundPage));
          return;
        }
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }

      const ext = path.extname(target).toLowerCase();
      const mime = MIME_TYPES[ext] || 'application/octet-stream';
      const isText = mime.startsWith('text/') || mime.includes('javascript') || mime.includes('json') || mime.includes('xml') || mime.includes('svg');
      res.writeHead(200, { 'Content-Type': isText ? `${mime}; charset=utf-8` : mime });
      res.end(await readFile(target));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(String(err?.message || err));
    }
  });

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  // Chrome 不連 10080 以下的部分連接埠（例如 6669），抽到就換一個
  while (server.address().port <= 10080) {
    await new Promise(resolve => server.close(resolve));
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  }
  const { port } = server.address();
  return {
    server,
    rootUrl: `http://127.0.0.1:${port}/`,
    subpathUrl: `http://127.0.0.1:${port}${SUBPATH_PREFIX}`
  };
}
