const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

async function enterRoot({ user, status = 200, code, network = false, search = '' } = {}) {
  const elements = new Map();
  const requests = [];
  let workspaceUser, local = false;
  const location = { href: '/', pathname: '/', search };
  const context = vm.createContext({
    location, URL, encodeURIComponent,
    document: {
      body: { classList: { remove() {}, add() {} } },
      getElementById(id) {
        if (!elements.has(id)) elements.set(id, {
          hidden: true, removeAttribute() {}, replaceChildren() {},
        });
        return elements.get(id);
      },
      createElement() { return {}; },
      addEventListener() {},
    },
    window: { addEventListener() {} },
    save() {}, hint() {},
    enableLocalPersistence() { local = true; },
    async initWorkspace(value) { workspaceUser = value; },
    async fetch(path, options) {
      requests.push({ path, options });
      if (network) throw new Error('offline');
      return { ok: status === 200, status, async json() { return { user, code }; } };
    },
  });
  vm.runInContext('const $ = (id) => document.getElementById(id);', context);
  for (const file of ['services/api-client.js', 'editor/cloud-projects.js']) {
    await vm.runInContext(readFileSync(join(__dirname, '..', 'src', file), 'utf8'), context);
  }
  return { location, workspaceUser, local, elements, requests };
}

test('an active session opens the workspace without visiting login', async () => {
  const user = { name: 'Aluno', role: 'aluno', mustChangePassword: false };
  const result = await enterRoot({ user });
  assert.equal(result.location.href, '/');
  assert.equal(result.workspaceUser, user);
  assert.equal(result.local, false);
  assert.equal(result.requests.length, 1);
  assert.equal(result.requests[0].path, '/api/auth/me');
  assert.equal(result.requests[0].options.credentials, 'same-origin');
});

test('an absent or expired session redirects to login preserving the destination', async () => {
  const result = await enterRoot({ status: 401, code: 'UNAUTHENTICATED', search: '?view=projects' });
  assert.equal(result.location.href, 'login.html?next=%2F%3Fview%3Dprojects');
  assert.equal(result.workspaceUser, undefined);
});

test('a session requiring a password change still opens the password flow', async () => {
  const result = await enterRoot({ user: { mustChangePassword: true } });
  assert.equal(result.location.href, 'login.html?next=%2F');
  assert.equal(result.workspaceUser, undefined);
});

test('an explicitly disabled database preserves local mode', async () => {
  const result = await enterRoot({ status: 503, code: 'DB_DISABLED' });
  assert.equal(result.location.href, '/');
  assert.equal(result.local, true);
});

test('session verification failures neither redirect to login nor enable local persistence', async () => {
  for (const scenario of [
    { network: true },
    { status: 503, code: 'DB_UNAVAILABLE' },
    { status: 500 },
    { status: 403, code: 'FORBIDDEN' },
  ]) {
    const result = await enterRoot(scenario);
    assert.equal(result.location.href, '/');
    assert.equal(result.workspaceUser, undefined);
    assert.equal(result.local, false);
    assert.equal(result.elements.get('saved').className, 'failed');
    assert.equal(result.elements.get('canvasLoader').hidden, true);
  }
});
