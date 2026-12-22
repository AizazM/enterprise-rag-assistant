import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { run, sample, title } from './app.mjs';

export function createServer() {
  return http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    const json = (status, data) => { res.writeHead(status, {'Content-Type':'application/json; charset=utf-8'}); res.end(JSON.stringify(data)); };
    try {
      if (req.method === 'GET' && req.url === '/api/sample') return json(200, {title, input:sample});
      if (req.method === 'GET' && req.url === '/health') return json(200, {status:'ok'});
      if (req.method === 'POST' && req.url === '/api/run') {
        // Browser requests must originate from this local application.
        if (req.headers.origin && req.headers.origin !== `http://${req.headers.host}`) return json(403, {error:'Cross-origin requests are not supported.'});
        if (!(req.headers['content-type'] || '').startsWith('application/json')) return json(415, {error:'Use application/json.'});
        let size = 0; const chunks = [];
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 262144) { json(413, {error:'Input exceeds 256 KiB.'}); req.resume(); return; }
          chunks.push(chunk);
        }
        let input;
        try { input = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
        catch { return json(400, {error:'Invalid JSON.'}); }
        try { return json(200, run(input)); }
        catch (error) { return json(400, {error:error.message}); }
      }
      const assets = {'/':['index.html','text/html; charset=utf-8'], '/ui.mjs':['ui.mjs','text/javascript; charset=utf-8'], '/style.css':['style.css','text/css; charset=utf-8']};
      if (req.method === 'GET' && Object.hasOwn(assets, req.url)) {
        const [file, type] = assets[req.url];
        const content = await readFile(new URL(`./public/${file}`, import.meta.url));
        res.writeHead(200, {'Content-Type':type}); res.end(content); return;
      }
      json(404, {error:'Not found.'});
    } catch { if (!res.headersSent) json(500, {error:'Request failed.'}); else res.end(); }
  });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '127.0.0.1';
  const server = createServer();
  server.requestTimeout = 15000;
  server.headersTimeout = 10000;
  server.listen(port, host, () => console.log(`${title}: http://${host}:${port}`));
}
