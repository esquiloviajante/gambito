const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
const scope = 'https://gambito.example/';

function createWorker(fetchImpl) {
  const listeners = {};
  const entries = new Map();
  const keyFor = request => typeof request === 'string'
    ? new URL(request, scope).href
    : request.url;
  const cache = {
    addAll: async () => {},
    match: async (request, options = {}) => {
      const key = keyFor(request);
      if (entries.has(key)) return entries.get(key);
      if (options.ignoreSearch) {
        const url = new URL(key);
        url.search = '';
        for (const [cachedUrl, response] of entries) {
          const cached = new URL(cachedUrl);
          cached.search = '';
          if (cached.href === url.href) return response;
        }
      }
      return undefined;
    },
    put: async (request, response) => entries.set(keyFor(request), response)
  };
  const context = {
    URL,
    Request,
    Response,
    AbortController,
    setTimeout,
    clearTimeout,
    caches: {
      open: async () => cache,
      keys: async () => [],
      delete: async () => true
    },
    fetch: fetchImpl,
    location: { origin: new URL(scope).origin },
    self: {
      registration: { scope },
      clients: { claim: async () => {} },
      addEventListener: (name, callback) => { listeners[name] = callback; },
      skipWaiting: async () => {}
    },
    console
  };
  vm.runInNewContext(source, context);

  return {
    cache,
    dispatch: async request => {
      let responsePromise;
      const pending = [];
      listeners.fetch({
        request,
        respondWith: promise => { responsePromise = Promise.resolve(promise); },
        waitUntil: promise => pending.push(Promise.resolve(promise))
      });
      const response = await responsePromise;
      await Promise.all(pending);
      return response;
    }
  };
}

test('shell requests prefer the network and refresh the cache', async () => {
  let requestCacheMode;
  const worker = createWorker(async (request, options) => {
    requestCacheMode = options.cache;
    return new Response('fresh app');
  });
  const request = new Request(new URL('app.js', scope));

  const response = await worker.dispatch(request);

  assert.equal(await response.text(), 'fresh app');
  assert.equal(requestCacheMode, 'no-cache');
  assert.equal(await (await worker.cache.match(request)).text(), 'fresh app');
});

test('shell requests fall back to the cached version while offline', async () => {
  const worker = createWorker(async () => { throw new TypeError('offline'); });
  const request = new Request(new URL('app.js', scope));
  await worker.cache.put(request, new Response('cached app'));

  const response = await worker.dispatch(request);

  assert.equal(await response.text(), 'cached app');
});
