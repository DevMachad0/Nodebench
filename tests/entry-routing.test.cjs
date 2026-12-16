const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

async function enter({ user, error, search = '', hash = '' } = {}) {
  let destination;
  const status = {}, retry = { hidden: true };
  await vm.runInNewContext(readFileSync(join(__dirname, '../src/pages/entry.js'), 'utf8'), {
    URLSearchParams, encodeURIComponent,
    location: { search, hash, replace(value) { destination = value; } },
    document: { getElementById(id) { return id === 'entryStatus' ? status : retry; } },
    async api(path) {
      assert.equal(path, '/api/auth/me');
      if (error) throw error;
      return { user };
    },
  });
  return { destination, status, retry };
}

test('root opens the dashboard for an active session', async () => {
  assert.equal((await enter({ user: {} })).destination, '/index.html?view=overview');
});

test('root opens login for an absent or expired session', async () => {
  assert.equal((await enter({ error: { status: 401 } })).destination,
    '/login.html?next=%2Findex.html%3Fview%3Doverview');
});

test('root preserves project links and requested workspace views', async () => {
  for (const search of ['?project=abc', '?novo=1', '?view=projects']) {
    assert.equal((await enter({ user: {}, search })).destination, '/index.html' + search);
  }
});

test('root directs pending passwords to the password flow', async () => {
  assert.match((await enter({ user: { mustChangePassword: true } })).destination, /^\/login\.html\?next=/);
});

test('root supports local installations and offers retry for server failures', async () => {
  assert.equal((await enter({ error: { code: 'DB_DISABLED' } })).destination, '/index.html?view=overview');
  const result = await enter({ error: { status: 503, message: 'Indisponível' } });
  assert.equal(result.destination, undefined);
  assert.equal(result.status.textContent, 'Indisponível');
  assert.equal(result.retry.hidden, false);
});
