import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from './server.mjs';
import { sample } from './app.mjs';

test('HTTP API serves UI, executes sample, and rejects malformed requests', async () => {
  const server = createServer(); await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    assert.equal((await fetch(base)).status, 200);
    const ok = await fetch(`${base}/api/run`, {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(sample)});
    assert.equal(ok.status, 200); assert.equal(typeof await ok.json(), 'object');
    assert.equal((await fetch(`${base}/api/run`, {method:'POST',headers:{'content-type':'application/json'},body:'{'})).status,400);
    assert.equal((await fetch(`${base}/api/run`, {method:'POST',body:'test'})).status,415);
    assert.equal((await fetch(`${base}/api/run`, {method:'POST',headers:{'content-type':'application/json',origin:'http://example.invalid'},body:'{}'})).status,403);
    assert.equal((await fetch(`${base}/api/run`, {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({x:'a'.repeat(262145)})})).status,413);
    assert.equal((await fetch(`${base}/missing`)).status,404);
  } finally { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
});
