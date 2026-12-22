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
  return { send, post, root, dir: join(path, 'waitlist') };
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

test('campaign films support partial playback and seeking', async t => {
  const { send, root } = await fixture(t, false);
  const data = Buffer.from([0, 0, 0, 24, 102, 116, 121, 112, 255, 0]);
  await mkdir(join(root, 'assets'));
  const url = '/assets/match-point.mp4';
  await writeFile(join(root, url), data);
  await writeFile(join(root, 'clip.webm'), data);
  const head = await send(url, { method: 'HEAD', headers: { Range: 'bytes=0-1' } });
  assert.equal(head.status, 200);
  assert.equal(head.headers.get('accept-ranges'), 'bytes');
  assert.equal(head.headers.get('content-length'), '10');
  assert.equal(head.headers.get('content-type'), 'video/mp4');
  assert.equal(await head.text(), '');
  const etag = head.headers.get('etag');
  assert.ok(etag);
  for (const [range, start, end] of [
    ['bytes=0-1', 0, 1], ['bytes=3-5', 3, 5], ['bytes=7-', 7, 9],
    ['bytes=-4', 6, 9], ['bytes=-99', 0, 9], ['bytes=9-99', 9, 9]
  ]) {
    const res = await send(url, { headers: { Range: range } });
    assert.equal(res.status, 206, range);
    assert.equal(res.headers.get('content-type'), 'video/mp4');
    assert.equal(res.headers.get('accept-ranges'), 'bytes');
    assert.equal(res.headers.get('etag'), etag);
    assert.equal(res.headers.get('content-range'), `bytes ${start}-${end}/10`);
    assert.equal(res.headers.get('content-length'), String(end - start + 1));
    assert.deepEqual(Buffer.from(await res.arrayBuffer()), data.subarray(start, end + 1));
  }
  for (const range of ['bytes=10-', 'bytes=8-5', 'bytes=-0']) {
    const res = await send(url, { headers: { Range: range } });
    assert.equal(res.status, 416, range);
    assert.equal(res.headers.get('content-range'), 'bytes */10');
    assert.equal(await res.text(), '');
  }
  for (const headers of [{}, { Range: 'bytes=0-1,4-5' }, { Range: 'items=1-2' },
    { Range: 'bytes=1-2', 'If-Range': etag }]) {
    const res = await send(url, { headers });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('content-range'), null);
    assert.deepEqual(Buffer.from(await res.arrayBuffer()), data);
  }
  const cached = await send(url, { headers: { Range: 'bytes=0-1', 'If-None-Match': etag } });
  assert.equal(cached.status, 304);
  const webm = await send('/clip.webm', { headers: { Range: 'bytes=0-1' } });
  assert.equal(webm.status, 206);
  assert.equal(webm.headers.get('content-type'), 'video/webm');
  assert.equal((await webm.arrayBuffer()).byteLength, 2);
  const page = await send('/', { headers: { Range: 'bytes=0-1' } });
  assert.equal(page.status, 200);
  assert.equal(await page.text(), 'home');
});

test('each launch product and every valid combination can be saved', async t => {
  const { post, dir } = await fixture(t, true);
  const variants = (id, fields = {}) => Object.entries(fields).reduce(
    (rows, [key, values]) => rows.flatMap(row => values.map(value => ({ ...row, [key]: value }))),
    [{ id, quantity: 1 }]
  );
  const duo = { cheek: ['Poplin', 'Suede', 'Velvet'], lip: ['Poplin', 'Suede', 'Satin', 'Velvet'] };
  const sleeve = { finish: ['Ice', 'Bordeaux', 'Ink'] };
  const pen = { liner: ['Rosewood', 'Cocoa', 'Plum'] };
  const bronze = { shade: ['Light', 'Medium', 'Tan', 'Deep'] };
  const items = [
    ...variants('match', duo), ...variants('bronze', bronze), ...variants('wake'), ...variants('pen', pen),
    ...variants('fold', sleeve), ...variants('compact', { finish: [...sleeve.finish, 'Butter'] }),
    ...variants('wakesleeve', sleeve), ...variants('pensleeve', sleeve),
    ...variants('cuff', { finish: ['Silver', 'Gold'] }),
    ...variants('tint', { finish: ['Rose', 'Smoke', 'Havana'] }),
    ...variants('claw', { finish: ['Havana', 'Ice', 'Bordeaux'] }),
    ...variants('clip'), ...variants('brush'), ...variants('loop'),
    ...variants('foldset', { ...duo, ...sleeve }), ...variants('bronzeset', bronze),
    ...variants('lipset', { ...duo, ...pen }), ...variants('fullset', { ...duo, ...pen, ...bronze }),
    ...variants('wardrobe', { ...duo, ...pen, ...bronze, ...sleeve })
  ];
  // Keep each request within the public limit of 48 lines.
  for (let i = 0; i < items.length; i += 48) {
    const email = 'selection' + i + '@example.com';
    const batch = items.slice(i, i + 48);
    assert.equal((await post({ email, consent: true, items: batch })).status, 200);
  }
  const saved = new Map();
  for (const file of await readdir(dir)) {
    const lead = JSON.parse(await readFile(join(dir, file), 'utf8'));
    saved.set(lead.email, lead.items);
  }
  for (let i = 0; i < items.length; i += 48) {
    const expected = items.slice(i, i + 48).map(item =>
      Object.fromEntries(Object.entries(item).map(([field, value]) =>
        [field, typeof value === 'string' ? value.toLowerCase() : value])));
    assert.deepEqual(saved.get('selection' + i + '@example.com'), expected);
  }
});

const pair = { cheek: 'Velvet', lip: 'Satin' };
const face = { ...pair, liner: 'Plum', shade: 'Deep' };
const invalidCases = {
  'singles, incomplete duos and invalid makeup shades': [
    { id: 'cheek', cheek: 'Poplin' }, { id: 'lip', lip: 'Satin' },
    { id: 'match', cheek: 'Suede' }, { id: 'match', lip: 'Satin' },
    { id: 'match', cheek: 'Satin', lip: 'Poplin' },
    { id: 'match', cheek: 'Suede', lip: 'Medium' },
    { id: 'bronze' }, { id: 'bronze', shade: 'Velvet' },
    { id: 'pen' }, { id: 'pen', liner: 'Poplin' }, { id: 'pen', liner: ['Plum'] },
    { id: 'carryset', ...pair }, { id: '__proto__' }, { id: 'constructor' }
  ],
  'missing or incompatible accessory finishes': [
    ...['fold', 'compact', 'wakesleeve', 'pensleeve', 'cuff', 'tint', 'claw'].map(id => ({ id })),
    ...['fold', 'wakesleeve', 'pensleeve'].map(id => ({ id, finish: 'Butter' })),
    { id: 'compact', finish: 'Gold' }, { id: 'cuff', finish: 'Ice' },
    { id: 'tint', finish: 'Bordeaux' }, { id: 'claw', finish: 'Ink' }
  ],
  'incomplete sets or unsupported options': [
    { id: 'foldset', ...pair }, { id: 'foldset', ...pair, finish: 'Butter' },
    { id: 'foldset', cheek: 'Velvet', finish: 'Ink' },
    { id: 'bronzeset', shade: null }, { id: 'bronzeset', shade: 'Fair' },
    { id: 'lipset', ...pair }, { id: 'lipset', ...pair, liner: 'Ink' },
    { id: 'lipset', lip: 'Poplin', liner: 'Plum' },
    { id: 'fullset', ...pair, shade: 'Tan' }, { id: 'fullset', ...pair, liner: 'Cocoa' },
    { id: 'wardrobe', ...face }, { id: 'wardrobe', ...face, finish: 'Butter' },
    ...Object.keys(face).map(field => ({ id: 'wardrobe', ...face, [field]: '', finish: 'Bordeaux' }))
  ]
};
for (const [description, cases] of Object.entries(invalidCases)) {
  test('rejects ' + description, async t => {
    const { post, dir } = await fixture(t, true);
    for (const item of cases) {
      const items = [{ id: 'brush' }, item];
      const res = await post({ email: 'selection@example.com', consent: true, items });
      assert.equal(res.status, 400, JSON.stringify(item));
    }
    assert.deepEqual(await readdir(dir), []);
  });
}

test('opt-in waitlist validates and atomically deduplicates all submissions', async t => {
  const { send, post, dir } = await fixture(t, true);
  assert.deepEqual(await (await send('/api/config')).json(), { waitlistEnabled: true });
  const valid = { email: ' Test@Example.COM ', consent: true, items: [
    { id: 'match', cheek: 'Velvet', lip: 'Satin', quantity: 1, ignored: 'unused' },
    { id: 'bronze', shade: ' Medium ', quantity: 2 },
    { id: 'fold', finish: ' ICE ', quantity: 1, clip: true },
    { id: ' WAKE ', shade: 'Tan', liner: 'Cocoa', finish: 'Gold', ...pair },
    { id: 'wardrobe', ...face, finish: 'Ink', clip: true },
  ] };
  assert.equal((await post({ ...valid, consent: false })).status, 400);
  assert.equal((await post({ ...valid, email: 'not-an-email' })).status, 400);
  assert.equal((await post({ ...valid, items: [{ id: 'fold', finish: 'Ice', quantity: -1 }] })).status, 400);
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
  assert.deepEqual(lead.items[1], { id: 'bronze', quantity: 2, shade: 'medium' });
  assert.deepEqual(lead.items[2], { id: 'fold', quantity: 1, finish: 'ice' });
  assert.deepEqual(lead.items[3], { id: 'wake', quantity: 1 });
  assert.deepEqual(lead.items[4], {
    id: 'wardrobe', quantity: 1, cheek: 'velvet', lip: 'satin', liner: 'plum', shade: 'deep', finish: 'ink'
  });
  assert.equal(lead.items.length, 5);
  assert.equal((await send('/waitlist/' + files[0])).status, 404);
});
