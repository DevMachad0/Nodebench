const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

let server, base;
before(async () => {
  const { createAppServer } = await import('../server.js');
  server = createAppServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => new Promise((resolve) => server.close(resolve)));

test('serves the editor and every local script, stylesheet and image referenced by its HTML', async () => {
  const response = await fetch(`${base}/index.html`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /^text\/html/);
  const html = await response.text();
  const paths = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map((match) => match[1]);
  await Promise.all([...new Set(paths)].filter((path) => !path.includes(':')).map(async (path) => {
    const resource = await fetch(`${base}/${path}`);
    assert.equal(resource.status, 200, path);
    assert.equal(resource.headers.get('x-content-type-options'), 'nosniff');
    if (path.endsWith('.js')) assert.match(resource.headers.get('content-type'), /^text\/javascript/);
    if (path.endsWith('.css')) assert.match(resource.headers.get('content-type'), /^text\/css/);
  }));
});

test('the root serves the session entry page without loading the workbench', async () => {
  const response = await fetch(base);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /pages\/entry\.js/);
  assert.doesNotMatch(html, /editor\/main\.js|id="canvas"/);
});
test('serves examples and supports query strings and HEAD without a response body', async () => {
  const example = await fetch(`${base}/examples/organized-panel.json`);
  assert.equal(example.status, 200);
  assert(Array.isArray((await example.json()).nodes));
  const head = await fetch(`${base}/index.html?v=1`, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert(Number(head.headers.get('content-length')) > 0);
  assert.equal(await head.text(), '');
});
test('does not expose repository files or accept unsupported methods', async () => {
  for (const path of ['/package.json','/server.js','/.git/config','/.env','/tests/server.test.cjs','/styles/missing.css'])
    assert.equal((await fetch(base + path)).status, 404, path);
  const response = await fetch(base, { method: 'POST' });
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('allow'), 'GET, HEAD');
});
test('rejects encoded traversal, Windows separators and malformed escapes', async () => {
  for (const path of ['/assets/%2e%2e/package.json','/assets/%5c..%5cpackage.json','/%00','/%ZZ']) {
    const status = await new Promise((resolve, reject) => {
      http.get(base, { path }, (response) => { response.resume(); resolve(response.statusCode); }).on('error', reject);
    });
    assert.equal(status, 400, path);
  }
});
