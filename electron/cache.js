"use strict";

const store = new Map();
const loading = new Map();

/**
 * Keeps what a loader returned for `ttlMs`. Failed loads are not kept, and calls for a
 * key that is already being loaded share that one load.
 */
async function withCache(key, ttlMs, loader) {
  const now = Date.now();
  for (const [name, { expires }] of store) if (expires <= now) store.delete(name);
  if (store.has(key)) return store.get(key).value;

  if (!loading.has(key)) {
    const load = async () => {
      const value = await loader();
      store.set(key, { value, expires: Date.now() + ttlMs });
      return value;
    };
    loading.set(
      key,
      load().finally(() => loading.delete(key))
    );
  }
  return loading.get(key);
}

module.exports = { withCache };
