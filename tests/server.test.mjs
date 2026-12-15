import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { copyFile, mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

async function fixture(t, enabled) {
  // Everything, including the mock registration, stays inside a disposable directory.
  const path = await mkdtemp(join(tmpdir(), 'plus-one-test-'));
  const root = join(path, 'public');
  await mkdir(root);
  await copyFile(new URL('../server.mjs', import.meta.url), join(path, 'server.mjs'));
  await writeFile(join(root, 'index.html'), 'home');
  await writeFile(join(root, 'konzept.html'), 'concept');
  await writeFile(join(root, 'app.js'), 'export default true;');
  if (process.platform !== 'win32') await symlink('../server.mjs', join(root, 'alias.js'));
  const child = spawn(process.execPath, ['server.mjs'], {
    cwd: path, stdio: ['ignore', 'pipe', 'inherit'],
    env: { ...process.env, WAITLIST_ENABLED: String(enabled), DATA_DIR: path, PORT: '0' }
  });
  const ready = once(child.stdout, 'data');
  const stopped = once(child, 'exit');
  t.after(async () => {
    child.kill();
    await stopped;
    await rm(path, { recursive: true, force: true });
  });
  const [line] = await Promise.race([ready, stopped]);
  const port = String(line).match(/Listening on port (\d+)/)?.[1];
  assert.ok(port, 'Test server must have started');
  const send = (url, opts) => fetch('http://127.0.0.1:' + port + url, opts);
  const post = (body, extraHeaders) => send('/api/waitlist', {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...extraHeaders },
    body: typeof body === 'string' ? body : JSON.stringify(body)
  });
  return { send, post, dir: join(path, 'waitlist') };
}

test('demo mode, page routing and asset caching', async t => {
  const { send, post, dir } = await fixture(t, false);
  assert.deepEqual(await (await send('/healthz')).json(), { ok: true });
  assert.deepEqual(await (await send('/api/config')).json(), { waitlistEnabled: false });
  assert.equal(await (await send('/')).text(), 'home');
  assert.equal(await (await send('/konzept?mode=test')).text(), 'concept');
  assert.equal(await (await send('/konzept/')).text(), 'concept');
  const js = await send('/app.js', { method: 'HEAD' });
  assert.equal(js.status, 200);
  assert.match(js.headers.get('Content-Type'), /javascript/);
  assert.match(js.headers.get('Content-Security-Policy'), /default-src 'self'/);
  assert.equal(await js.text(), '');
  assert.equal((await send('/app.js', { headers: { 'If-None-Match': js.headers.get('etag') } })).status, 304);
  for (const url of ['/server.mjs', '/alias.js', '/other', '/index.html', '/.env', '/%2E%2E%2Fserver.mjs'])
    assert.equal((await send(url)).status, 404);
  assert.equal((await send('/api/waitlist')).status, 405);
  const disabled = await post({ consent: true, email: 'demo@example.com' });
  assert.equal(disabled.status, 503);
  assert.deepEqual(await disabled.json(), { error: 'waitlist_disabled' });
  await assert.rejects(readdir(dir), { code: 'ENOENT' });
});

test('opt-in waitlist validates and atomically deduplicates all submissions', async t => {
  const { send, post, dir } = await fixture(t, true);
  assert.deepEqual(await (await send('/api/config')).json(), { waitlistEnabled: true });
  const valid = { email: ' Test@Example.COM ', consent: true, items: [
    { id: 'match', cheek: 'Velvet', lip: 'Satin', quantity: 1, ignored: 'unused' },
    { id: 'lip', lip: 'Poplin', quantity: 2 },
    { id: 'fold', quantity: 1 },
  ] };
  assert.equal((await post({ ...valid, consent: false })).status, 400);
  assert.equal((await post({ ...valid, email: 'not-an-email' })).status, 400);
  assert.equal((await post({ ...valid, items: [{ id: 'cheek', cheek: 'Satin' }] })).status, 400);
  assert.equal((await post({ ...valid, items: [{ id: 'fold', quantity: -1 }] })).status, 400);
  assert.equal((await post({ ...valid, items: [{ id: 'unknown' }] })).status, 400);
  assert.equal((await post('{')).status, 400);
  assert.equal((await post(valid, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await post('x'.repeat(9000))).status, 413);
  assert.deepEqual(await readdir(dir), []);
  const results = await Promise.all([post(valid), post(valid), post(valid)]);
  for (const res of results) assert.deepEqual(await res.json(), { ok: true });
  const repeat = await post({ email: 'test@example.com', consent: true });
  assert.equal(repeat.status, 200);
  const files = await readdir(dir);
  assert.equal(files.length, 1);
  assert.match(files[0], /^[a-f0-9]{64}\.json$/);
  const lead = JSON.parse(await readFile(join(dir, files[0]), 'utf8'));
  assert.equal(lead.email, 'test@example.com');
  assert.equal(lead.consent, true);
  assert.ok(Date.parse(lead.createdAt));
  assert.deepEqual(lead.items[0], { id: 'match', cheek: 'velvet', lip: 'satin', quantity: 1 });
  assert.equal(lead.items[1].quantity, 2);
  assert.equal(lead.items[2].id, 'fold');
  assert.equal((await send('/waitlist/' + files[0])).status, 404);
});
