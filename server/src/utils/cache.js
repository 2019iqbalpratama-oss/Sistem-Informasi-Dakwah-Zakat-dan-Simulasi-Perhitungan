const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 menit

class MemoryCache {
  constructor(defaultTtlMs = DEFAULT_TTL_MS) {
    this.defaultTtlMs = defaultTtlMs;
    this.store = new Map();
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) {
      return null;
    }

    if (Date.now() >= entry.expiresAt) {
      this.store.delete(key);
      return null;
    }

    return entry.value;
  }

  set(key, value, ttlMs = this.defaultTtlMs) {
    const effectiveTtl =
      Number.isFinite(ttlMs) && ttlMs > 0 ? ttlMs : this.defaultTtlMs;

    this.store.set(key, {
      value,
      expiresAt: Date.now() + effectiveTtl,
    });

    return value;
  }

  del(key) {
    return this.store.delete(key);
  }

  clear() {
    this.store.clear();
  }

  size() {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (now >= entry.expiresAt) {
        this.store.delete(key);
      }
    }
    return this.store.size;
  }
}

export const memoryCache = new MemoryCache(DEFAULT_TTL_MS);
export { MemoryCache, DEFAULT_TTL_MS };
export default memoryCache;
