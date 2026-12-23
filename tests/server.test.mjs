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

test('MP4 links trigger a named download only when explicitly requested', async t => {
  const { send, root } = await fixture(t, false);
  const url = '/assets/run-to-club.mp4';
  const data = Buffer.from('mock film');
  await mkdir(join(root, 'assets'));
  await writeFile(join(root, url), data);
  for (const path of [url, url + '?download=0', '/app.js?download=1']) {
    const head = await send(path, { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(head.headers.get('content-disposition'), null);
  }
  const download = await send(url + '?download=1');
  assert.equal(download.status, 200);
  assert.equal(download.headers.get('content-disposition'), 'attachment; filename="run-to-club.mp4"');
  assert.equal(download.headers.get('content-type'), 'video/mp4');
  assert.deepEqual(Buffer.from(await download.arrayBuffer()), data);
  const resume = await send(url + '?download=1', { headers: { Range: 'bytes=3-' } });
  assert.equal(resume.status, 206);
  assert.equal(resume.headers.get('content-disposition'), download.headers.get('content-disposition'));
  assert.deepEqual(Buffer.from(await resume.arrayBuffer()), data.subarray(3));
});

const match = { id: 'match', finish: 'Liquid Silver', quantity: 1 };
const sport = { id: 'sport', finish: 'Club', quantity: 2 };

test('both trios support all six finishes and preserve edition names', async t => {
  const { post, dir } = await fixture(t, true);
  const items = [
    ...['Bordeaux', 'Ice', 'Safari', 'Liquid Silver', 'Noir', 'After Hours']
      .map(finish => ({ ...match, finish })),
    ...['Aero', 'Rally', 'Glide', 'Club', 'Sorbet', 'Chrome']
      .map(finish => ({ ...sport, finish }))
  ];
  const res = await post({ email: 'selection@example.com', consent: true, items });
  assert.equal(res.status, 200);
  const files = await readdir(dir);
  assert.equal(files.length, 1);
  const lead = JSON.parse(await readFile(join(dir, files[0]), 'utf8'));
  assert.deepEqual(lead.items, items);
});

const invalidCases = {
  'singles, duos, previous sets and unsupported IDs': [
    ...['cheek', 'lip', 'pen', 'wake', 'bronze', 'fold', 'brush', 'clip', 'claw',
      'foldset', 'lipset', 'wardrobe', 'fullset', 'duo', '__proto__', 'constructor']
      .map(id => ({ id, finish: 'Ice', quantity: 1 })),
    { id: 'match', cheek: 'Velvet', lip: 'Satin', quantity: 1 },
    { ...match, id: ['match'] }
  ],
  'missing, misspelled or incompatible sleeves and extra options': [
    { id: 'match', quantity: 1 }, { id: 'sport', quantity: 1 },
    ...[null, '', 'ice', ' Ice ', 'Ink', 'Chrome', 'Club', ['Bordeaux']]
      .map(finish => ({ ...match, finish })),
    ...['Noir', 'After Hours', 'Ice', 'Glider'].map(finish => ({ ...sport, finish })),
    ...['cheek', 'lip', 'liner', 'shade', 'clip'].map(field => ({ ...match, [field]: 'Satin' }))
  ],
  'missing and out-of-range quantities and malformed rows': [
    { id: 'sport', finish: 'Aero' }, { quantity: 1, finish: 'Ice' },
    ...[null, true, '1', 0, -1, 1.5, 100].map(quantity => ({ ...match, quantity })),
    null, 2, 'sport', ['match', 'Ice', 1]
  ]
};
for (const [description, cases] of Object.entries(invalidCases)) {
  test('rejects ' + description, async t => {
    const { post, dir } = await fixture(t, true);
    for (const item of cases) {
      const items = [sport, item];
      const res = await post({ email: 'selection@example.com', consent: true, items });
      assert.equal(res.status, 400, JSON.stringify(item));
    }
    assert.deepEqual(await readdir(dir), []);
  });
}

test('opt-in waitlist validates and atomically deduplicates all submissions', async t => {
  const { send, post, dir } = await fixture(t, true);
  assert.deepEqual(await (await send('/api/config')).json(), { waitlistEnabled: true });
  const valid = { email: ' Test@Example.COM ', consent: true, items: [match, sport] };
  assert.equal((await post({ ...valid, consent: false })).status, 400);
  assert.equal((await post({ ...valid, email: 'not-an-email' })).status, 400);
  assert.equal((await post({ ...valid, items: Array(49).fill(match) })).status, 400);
  assert.equal((await post(valid, { 'Sec-Fetch-Site': 'cross-site' })).status, 403);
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
  assert.deepEqual(lead.items, valid.items);
  assert.equal((await send('/waitlist/' + files[0])).status, 404);
});

test('campaign player, fallback and brand book point to the same web film', async () => {
  const fromSite = file => readFile(new URL('../public/' + file, import.meta.url));
  const [app, home, book] = await Promise.all(['app.js', 'index.html', 'konzept.html'].map(async name => String(await fromSite(name))));
  assert.match(app, /id:'campaign', title:'Beauty On the Run', seconds:34/);
  assert.match(app, /film:'run-to-club', poster:'run-to-club'/);
  assert.equal(app.split('href="/?film=campaign"').length - 1, 2);
  assert.ok(book.includes('href="/?film=campaign"'));
  assert.ok(home.includes('/assets/run-to-club.mp4?download=1'));
  const mp4 = await fromSite('assets/run-to-club.mp4');
  assert.equal(mp4.toString('ascii', 4, 8), 'ftyp');
  assert.ok(mp4.indexOf('moov') > 0 && mp4.indexOf('moov') < mp4.indexOf('mdat'));
  for (const name of ['run-to-club','run-portrait','run-club-sleeve','run-bordeaux','run-night']) {
    assert.ok(app.includes("'" + name + "'"));
    assert.ok((name === 'run-to-club' ? home : book).includes('/assets/' + name + '.webp'));
    assert.equal((await fromSite('assets/' + name + '.webp')).toString('ascii',8,12), 'WEBP');
  }
});
