const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtemp, readFile, readdir, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

const { memoryDb } = require('./helpers/memory-db.cjs');

test('contents: actual multipart files, recipient authorization, streaming, editing and cleanup', async t => {
  const { ObjectId } = await import('mongodb');
  const { hashToken } = await import('../server/security.js');
  const { createAppServer } = await import('../server.js');
  const root = await mkdtemp(join(tmpdir(), 'nodebench-contents-'));
  const users = ['admin', 'aluno', 'aluno', 'aluno'].map((role, i) => ({ _id: new ObjectId(), role, active: i !== 3, name: 'User ' + i, email: i + '@test.local' }));
  const sessions = users.map((u, i) => ({ tokenHash: hashToken('token' + i), userId: u._id, expiresAt: new Date(Date.now() + 3600000) }));
  const db = memoryDb({ users, sessions });
  const server = createAppServer({ db, attachmentsRoot: root });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => { await new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }); await rm(root, { recursive: true, force: true }); });
  const base = 'http://127.0.0.1:' + server.address().port;
  const request = (path, role = 0, options = {}) => fetch(base + path, { ...options, headers: { ...(role === null ? {} : { Cookie: 'nb_session=token' + role }), ...options.headers } });
  const form = ({ audience = 'selected', ids = [String(users[1]._id)], title = 'Aula de eletrônica', files = [['Aula prática.pdf', '%PDF-1.4\nexemplo de aula'], ['Aula prática.pdf', '%PDF-1.4\nsegundo arquivo'], ['Video.mp4', '0123456789abcdef']] } = {}) => {
    const body = new FormData();
    body.set('title', title); body.set('description', 'Material de apoio\npara os alunos.'); body.set('audience', audience); body.set('recipientIds', JSON.stringify(ids));
    for (const [name, data] of files) body.append('files', new Blob([data]), name);
    return body;
  };
  assert.equal((await request('/api/contents', null)).status, 401);
  assert.equal((await request('/api/contents/recipients', 1)).status, 403);
  assert.equal((await request('/api/contents', 1, { method: 'POST', body: form() })).status, 403);
  const students = await (await request('/api/contents/recipients')).json();
  assert.equal(students.items.length, 2);
  const created = await request('/api/contents', 0, { method: 'POST', body: form() });
  assert.equal(created.status, 201, await created.clone().text());
  const { content } = await created.json();
  assert.equal(content.attachments.length, 3);
  assert.deepEqual(new Set(content.attachments.map(f => f.name)), new Set(['Aula prática.pdf', 'Aula prática (2).pdf', 'Video.mp4']));
  for (const file of content.attachments) {
    assert.match(file.url, /^\/attachments\//);
    assert.equal((await readFile(join(root, content.id, file.name))).length, file.size);
  }
  assert.equal(db.collections.get('contents')[0].attachments[0].url, content.attachments[0].url);
  assert.equal((await (await request('/api/contents', 1)).json()).total, 1);
  assert.equal((await (await request('/api/contents', 2)).json()).total, 0);
  assert.equal((await request('/api/contents/' + content.id, 2)).status, 404);
  const video = content.attachments.find(f => f.name === 'Video.mp4');
  assert.equal((await request(video.url, null)).status, 401);
  assert.equal((await request(video.url, 2)).status, 404);
  assert.equal((await request(video.url, 3)).status, 401);
  const full = await request(video.url, 1);
  assert.equal(full.headers.get('content-type'), 'video/mp4'); assert.equal(await full.text(), '0123456789abcdef');
  const range = await request(video.url, 1, { headers: { Range: 'bytes=3-6' } });
  assert.equal(range.status, 206); assert.equal(range.headers.get('content-range'), 'bytes 3-6/16'); assert.equal(await range.text(), '3456');
  const suffix = await request(video.url, 1, { headers: { Range: 'bytes=-4' } }); assert.equal(await suffix.text(), 'cdef');
  assert.equal((await request(video.url, 1, { headers: { Range: 'bytes=999-' } })).status, 416);
  const head = await request(video.url, 1, { method: 'HEAD' }); assert.equal(head.headers.get('content-length'), '16'); assert.equal(await head.text(), '');
  const download = await request(video.url + '?download=1', 1); assert.match(download.headers.get('content-disposition'), /^attachment;/); await download.arrayBuffer();
  assert.equal((await request('/api/contents/' + content.id, 2, { method: 'DELETE' })).status, 403);
  // Invalid recipients must not leave uploaded files on disk.
  const before = await readdir(root, { recursive: true });
  assert.equal((await request('/api/contents', 0, { method: 'POST', body: form({ ids: [String(users[3]._id)] }) })).status, 400);
  const after = await readdir(root, { recursive: true });
  assert.equal(after.filter(f => f.includes('.pdf') || f.includes('.mp4')).length, before.filter(f => f.includes('.pdf') || f.includes('.mp4')).length);
  assert.equal((await request('/api/contents', 0, { method: 'POST', body: form({ files: [['script.html', '<script>bad</script>']] }) })).status, 415);
  assert.equal((await request('/api/contents', 0, { method: 'POST', body: form({ files: [['empty.pdf', '']] }) })).status, 400);
  assert.equal((await request('/api/contents', 0, { method: 'POST', body: form({ ids: [] }) })).status, 400);
  assert.equal((await request('/api/contents', 0, { method: 'POST', body: form({ files: Array.from({ length: 11 }, (_, i) => ['file' + i + '.pdf', '%PDF-data']) }) })).status, 413);
  assert.equal((await request('/api/contents', 0, { method: 'POST', headers: { 'Content-Type': 'multipart/form-data; boundary=broken' }, body: '--broken\r\nContent-Disposition: form-data; name="title"\r\n\r\ntruncated' })).status, 400);
  assert.equal((await request('/api/contents/' + content.id, 0, { method: 'PUT', body: form({ files: [], ids: [String(users[2]._id)] }) })).status, 200);
  assert.equal((await request(video.url, 1)).status, 404);
  assert.equal((await request(video.url, 2)).status, 200);
  assert.equal((await request('/api/contents/' + content.id, 0, { method: 'PUT', body: form({ files: [['apostila.docx', 'office data']], audience: 'all' }) })).status, 200);
  assert.equal((await (await request('/api/contents', 1)).json()).items[0].attachments.length, 4);
  assert.equal((await request('/api/contents/' + content.id, 0, { method: 'DELETE' })).status, 200);
  assert.equal((await request(video.url, 1)).status, 404);
  await assert.rejects(readdir(join(root, content.id)), { code: 'ENOENT' });
});
