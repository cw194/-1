import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { access, constants, mkdir, realpath, rename, rm, stat, writeFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import { extname, isAbsolute, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pipeline } from 'node:stream/promises';

const root = await realpath(fileURLToPath(new URL('./public/', import.meta.url)));
const insideRoot = file => file === root || file.startsWith(root + sep);
const pages = new Map([['/', 'index.html'], ['/konzept', 'konzept.html']]);
const types = new Map(Object.entries({
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml'
}));

async function initWaitlist() {
  if (process.env.WAITLIST_ENABLED !== 'true') return null;
  if (!isAbsolute(process.env.DATA_DIR || '')) throw new Error('WAITLIST_ENABLED requires absolute DATA_DIR');
  // Require an existing directory so an absent mount isn't automatically created.
  const base = await realpath(process.env.DATA_DIR);
  const target = join(base, 'waitlist');
  if (insideRoot(target)) throw new Error('DATA_DIR must be outside public');
  await mkdir(target, { recursive: true, mode: 0o700 });
  if (await realpath(target) !== target) throw new Error('Waitlist directory cannot be a symlink');
  await access(target, constants.W_OK | constants.X_OK);
  return target;
}
const store = await initWaitlist();

const match = { cheek: ['poplin', 'suede', 'velvet'], lip: ['poplin', 'suede', 'satin', 'velvet'] };
const bronze = { shade: ['light', 'medium', 'tan', 'deep'] };
const pen = { liner: ['rosewood', 'cocoa', 'plum'] };
const sleeve = { finish: ['ice', 'bordeaux', 'ink'] };
const productOptions = {
  match, bronze, wake: {}, pen,
  fold: sleeve, compact: { finish: [...sleeve.finish, 'butter'] },
  wakesleeve: sleeve, pensleeve: sleeve,
  cuff: { finish: ['silver', 'gold'] },
  tint: { finish: ['rose', 'smoke', 'havana'] },
  claw: { finish: ['havana', 'ice', 'bordeaux'] },
  clip: {}, brush: {}, loop: {},
  foldset: { ...match, ...sleeve },
  bronzeset: bronze,
  lipset: { ...match, ...pen },
  fullset: { ...match, ...pen, ...bronze },
  wardrobe: { ...match, ...pen, ...bronze, ...sleeve }
};
function normalize(input) {
  if (!input || input.consent !== true || typeof input.email !== 'string') return;
  const email = input.email.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@\x00-\x1f\x7f]{1,64}@[^\s@.]+(?:\.[^\s@.]+)+$/u.test(email)
      || /[\x00-\x1f\x7f]/.test(email)) return;
  const { items = [] } = input;
  if (!Array.isArray(items) || items.length > 48) return;
  const selected = [];
  for (const item of items) {
    if (!item || typeof item !== 'object') return;
    const id = optionName(item.id);
    if (!Object.hasOwn(productOptions, id)) return;
    const { quantity = 1 } = item;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return;
    const row = { id, quantity };
    for (const [field, allowed] of Object.entries(productOptions[id])) {
      const value = optionName(item[field]);
      if (!allowed.includes(value)) return;
      row[field] = value;
    }
    selected.push(row);
  }
  return { email, consent: true, createdAt: new Date().toISOString(), items: selected };
}
function optionName(name) {
  return typeof name === 'string' ? name.trim().toLowerCase() : '';
}

// One Render instance and one writer. Repeated signups never overwrite the first selection.
let tail = Promise.resolve();
async function save(lead) {
  const name = createHash('sha256').update(lead.email).digest('hex') + '.json';
  const file = join(store, name);
  try { await access(file); return; }
  catch (err) { if (err.code !== 'ENOENT') throw err; }
  const temp = join(store, '.' + randomUUID() + '.tmp');
  try {
    await writeFile(temp, JSON.stringify(lead) + '\n', { flag: 'wx', mode: 0o600, flush: true });
    await rename(temp, file);
  } finally { await rm(temp, { force: true }); }
}

function json(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

const attempts = new Map();
setInterval(() => attempts.clear(), 60_000).unref();
async function signup(req, res) {
  if (!store) return json(res, 503, { error: 'waitlist_disabled' });
  if (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')
    return json(res, 403, { error: 'same_origin_required' });
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || ''))
    return json(res, 415, { error: 'json_required' });
  const peer = (process.env.RENDER === 'true' && req.headers['x-forwarded-for']?.split(',').at(-1).trim())
    || req.socket.remoteAddress;
  const count = (attempts.get(peer) || 0) + 1;
  if (count > 20 || attempts.size > 10_000) return json(res, 429, { error: 'try_again_later' });
  attempts.set(peer, count);

  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > 8192) {
      req.resume();
      return json(res, 413, { error: 'body_too_large' });
    }
    chunks.push(chunk);
  }
  let body;
  try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { return json(res, 400, { error: 'invalid_json' }); }
  const lead = normalize(body);
  if (!lead) return json(res, 400, { error: 'invalid_submission' });
  const write = tail.then(() => save(lead));
  tail = write.catch(() => {});
  await write;
  json(res, 200, { ok: true });
}

// Ignore unknown units and multi-range requests. The browser only needs one
// inclusive byte interval at a time for initial playback and seeking.
function videoRange(header, size) {
  const parts = /^bytes=(\d*)-(\d*)$/i.exec(header);
  if (!parts || !(parts[1] || parts[2])) return null;
  const start = parts[1] ? Number(parts[1]) : Math.max(0, size - Number(parts[2]));
  const end = parts[1] && parts[2] ? Math.min(Number(parts[2]), size - 1) : size - 1;
  return { start, end };
}

async function serve(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' blob: data:",
    "font-src 'self' data:", "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'self'"
  ].join('; '));

  let path;
  try { path = decodeURIComponent(req.url.split('?')[0]); }
  catch { return json(res, 400, { error: 'invalid_url' }); }
  if (!path.startsWith('/') || path.includes('\\') || path.includes('\0') || path.split('/').some(s => s.startsWith('.')))
    return json(res, 404, { error: 'not_found' });
  const waitlist = path === '/api/waitlist';
  if (waitlist && req.method === 'POST') return signup(req, res);
  if (waitlist || !['HEAD', 'GET'].includes(req.method)) {
    res.setHeader('Allow', waitlist ? 'POST' : 'GET, HEAD');
    return json(res, 405, { error: 'method_not_allowed' });
  }
  if (path === '/healthz') return json(res, 200, { ok: true });
  if (path === '/api/config') return json(res, 200, { waitlistEnabled: Boolean(store) });
  if (path === '/konzept/') return res.writeHead(308, { Location: '/konzept' }).end();

  const page = pages.get(path);
  const type = page ? 'text/html; charset=utf-8' : types.get(extname(path).toLowerCase());
  if (!type) return json(res, 404, { error: 'not_found' });
  const source = join(root, page || path);
  const file = await realpath(source);
  if (file !== source || !insideRoot(file)) return json(res, 404, { error: 'not_found' });
  const info = await stat(file);
  if (!info.isFile()) return json(res, 404, { error: 'not_found' });
  const etag = 'W/"' + info.size + '-' + Math.trunc(info.mtimeMs) + '"';
  res.setHeader('Cache-Control', 'public, no-cache');
  res.setHeader('ETag', etag);
  const video = type.startsWith('video/');
  if (video) res.setHeader('Accept-Ranges', 'bytes');
  if (req.headers['if-none-match'] === etag) return res.writeHead(304).end();
  // Our weak ETag cannot validate If-Range. Send the full file in that case.
  if (video && req.method === 'GET' && req.headers.range && !req.headers['if-range']) {
    const range = videoRange(req.headers.range, info.size);
    if (range) {
      const { start, end } = range;
      if (start > end) {
        return res.writeHead(416, {
          'Content-Range': `bytes */${info.size}`, 'Content-Length': 0
        }).end();
      }
      res.writeHead(206, {
        'Content-Type': type, 'Content-Length': end - start + 1,
        'Content-Range': `bytes ${start}-${end}/${info.size}`
      });
      return pipeline(createReadStream(file, range), res);
    }
  }
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': info.size });
  if (req.method === 'HEAD') return res.end();
  await pipeline(createReadStream(file), res);
}

const app = createServer({ requestTimeout: 20_000, headersTimeout: 10_000 }, (req, res) => {
  serve(req, res).catch(err => {
    if (res.destroyed || res.headersSent) return res.destroy();
    if (['ENOENT', 'ENOTDIR', 'ENAMETOOLONG'].includes(err.code) && req.method !== 'POST')
      return json(res, 404, { error: 'not_found' });
    console.error('Request failed:', err.code || 'INTERNAL_ERROR');
    json(res, 500, { error: 'request_failed' });
  });
});
app.listen(Number(process.env.PORT ?? 10000), '0.0.0.0', () => {
  console.log('Listening on port ' + app.address().port);
});
process.once('SIGTERM', () => app.close());
